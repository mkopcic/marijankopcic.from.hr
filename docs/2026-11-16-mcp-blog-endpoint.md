# MCP endpoint za objavu blog postova — što je napravljeno, gdje i zašto

**Datum:** 16.11.2026.
**Server:** `server.mellon-dev.eu` (Rocky Linux 9), user `marijan`
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Endpoint:** `POST https://marijankopcic.from.hr/mcp/blog`

Cilj: da Claude (Desktop, Code ili bilo koji MCP klijent) može jednim pozivom
objaviti novi post na `blog.marijankopcic.from.hr`, bez ulaska u admin.

Zahvat je rađen u dva dijela, oba 16.11.2026.:

1. **Dio 1** (poglavlja 1–9): MCP server s alatom `create-post`.
2. **Dio 2** (poglavlje 10): generirani coveri (`cover_label`), alat
   `update-post` i prijevod pet postova s hrvatskog na engleski.

---

## 1. Zatečeno stanje

Provjereno prije zahvata:

| Što | Stanje |
|---|---|
| `routes/api.php` | ne postoji |
| Sanctum / Passport | nisu instalirani, nema token autentikacije |
| `routes/ai.php`, `app/Mcp/` | ne postoje |
| `laravel/mcp` | instaliran **samo** kao ovisnost `laravel/boost`, koji je u `require-dev` |
| CRUD za postove | postoji: `{current_team}/posts` → `PostController` |

Postojeći CRUD **nije upotrebljiv za automatizaciju**: ide kroz `web` grupu
(session login + CSRF), traži `verified` email i članstvo u timu
(`EnsureTeamMembership`) i nakon spremanja vraća redirect na Inertia stranicu,
a ne JSON.

Zaključak: endpoint za automatsku objavu nije postojao.

---

## 2. Odluke i zašto

### 2.1 MCP server umjesto REST endpointa

Dvije opcije su bile na stolu:

1. `POST /api/posts` s Bearer tokenom
2. MCP server s alatom `create-post`

Izabran je **MCP**: Claude ga spoji kao alat i onda je dovoljno reći
"objavi ovaj post"; Claude sam zna koja polja postoje (iz input sheme) i što
alat vraća. REST endpoint bi za isti rezultat tražio da se Claudeu svaki put
objašnjava API.

### 2.2 Statički Bearer token umjesto OAuth-a (Passport)

| | Bearer token | OAuth (Passport) |
|---|---|---|
| Novi paketi | nijedan | `laravel/passport`, migracije, ključevi |
| Claude Code | ✅ (`--header`) | ✅ |
| Claude Desktop | ✅ preko `mcp-remote` u `claude_desktop_config.json` | ✅ kao custom connector |
| claude.ai web / mobitel | ❌ (connector UI ne prima custom headere) | ✅ |

Izabran je **Bearer token** — jednostavnije, bez novih ovisnosti. Ako jednom
zatreba objava s mobitela ili s claude.ai weba, prelazi se na Passport
(vidi poglavlje 9).

### 2.3 `laravel/mcp` premješten u `require`

Bio je u lock datoteci samo zato što ga vuče Boost (dev ovisnost). Na
produkciji s `composer install --no-dev` ga ne bi bilo i server ne bi radio.
Dodan je eksplicitno u `require` kao `"laravel/mcp": "^0.6"`.

---

## 3. Kako radi — tok jednog poziva

```
Claude ──POST /mcp/blog──▶ nginx ─▶ Laravel
   Authorization: Bearer <BLOG_MCP_TOKEN>
   body: JSON-RPC {"method":"tools/call","params":{"name":"create-post",...}}

  routes/ai.php
    └─ throttle:60,1                       max 60 zahtjeva u minuti
    └─ AuthenticateMcpToken                token OK? → Auth::setUser(autor)
         └─ BlogServer                     JSON-RPC, MCP protokol
              └─ CreatePostTool::handle()
                   ├─ validacija (ista pravila kao admin forma, bez covera)
                   ├─ Post::uniqueSlug()   slug iz naslova, -2, -3... ako je zauzet
                   ├─ Post::create()       body (Markdown) → body_html automatski
                   ├─ Tag::idsForNames()   postojeći tagovi ili novi
                   └─ "Post #12 is published: https://blog.../slug"
```

Bitno:

- `routes/ai.php` Laravel MCP učitava **sam** — ne registrira se u
  `bootstrap/app.php`.
- Ruta **nije** u `web` grupi, pa nema CSRF-a ni sesije. Jedina zaštita je
  token + throttle.
- Post se objavljuje **odmah** — model nema status/skicu. Zato instrukcije
  servera kažu Claudeu da alat pozove tek kad korisnik odobri konačni tekst.
- `GET` i `DELETE` na istoj ruti vraćaju `405` (to registrira sam paket).

---

## 4. Izmjene u kodu

### 4.1 Nove datoteke

| Datoteka | Što radi |
|---|---|
| `routes/ai.php` | registrira `Mcp::web('/mcp/blog', BlogServer::class)` s `throttle:60,1` i `AuthenticateMcpToken` |
| `app/Mcp/Servers/BlogServer.php` | MCP server: ime, verzija, instrukcije za AI, popis alata |
| `app/Mcp/Tools/CreatePostTool.php` | alat `create-post`: input shema, validacija, kreiranje posta i tagova |
| `app/Http/Middleware/AuthenticateMcpToken.php` | provjerava Bearer token i postavlja autora kao prijavljenog korisnika |
| `.claude/skills/mcp-development/`, `.github/skills/mcp-development/` | skill za AI agente — dodao ga `boost:update` automatski nakon instalacije paketa |

Datoteke su generirane artisanom pa ručno napisane:

```bash
php artisan vendor:publish --tag=ai-routes
php artisan make:mcp-server BlogServer
php artisan make:mcp-tool CreatePostTool
php artisan make:middleware AuthenticateMcpToken
```

### 4.2 `AuthenticateMcpToken` — detalji

```php
$token = (string) config('blog.mcp.token');

if ($token === '' || ! hash_equals($token, (string) $request->bearerToken())) {
    return response()->json(['message' => 'Unauthenticated.'], 401);
}

$author = User::where('email', config('blog.mcp.author_email'))->first();
// ... 500 ako autor ne postoji
Auth::setUser($author);
```

- **Prazan token = server zaključan.** Ako `BLOG_MCP_TOKEN` nije postavljen,
  svaki zahtjev dobije 401. Nema slučajnog otvaranja.
- `hash_equals` umjesto `===` — usporedba u konstantnom vremenu, ne otkriva
  token kroz timing.
- `Auth::setUser()` postavlja autora samo za taj zahtjev (ništa se ne sprema
  u sesiju). Zato alat može koristiti `$request->user()` kao i controller.

### 4.3 `CreatePostTool` — ulaz i izlaz

Ime alata je eksplicitno `#[Name('create-post')]` (bez toga bi paket
generirao `create-post-tool` iz imena klase).

| Parametar | Obavezan | Pravilo |
|---|---|---|
| `title` | ✅ | string, max 255 |
| `body` | ✅ | Markdown |
| `slug` | | `alpha_dash`, jedinstven; ako izostane, generira se iz naslova |
| `excerpt` | | max 500 |
| `tags` | | niz, max 10, svaki max 50; nepostojeći se kreiraju |
| `meta_title` | | max 255 |
| `meta_description` | | max 255 |

Validacija **nije prepisana** — uzima pravila iz `StorePostRequest` i miče
samo `cover`:

```php
$request->validate(Arr::except((new StorePostRequest)->rules(), 'cover'));
```

Ako se pravila u admin formi promijene, MCP ih automatski prati.

**Cover slika** u prvom dijelu nije bila podržana. Od drugog dijela alat prima
`cover_label` i server sam generira cover — vidi poglavlje 10.

Izlaz: `Post #<id> is published: https://blog.marijankopcic.from.hr/<slug>`.
Kod greške validacije Claude dobije poruku greške (npr. "The title field is
required.") i može ispraviti poziv.

### 4.4 Refaktor: slug i tagovi iz controllera u modele

`PostController` je imao dvije `protected` metode koje je trebao i MCP alat:
`uniqueSlug()` i `tagIds()`. Umjesto kopiranja, premještene su u modele:

| Prije (PostController) | Poslije | Koriste ih |
|---|---|---|
| `$this->uniqueSlug($source, $post)` | `Post::uniqueSlug($source, $ignore)` | controller (store, update), MCP alat |
| `$this->tagIds($names)` | `Tag::idsForNames($names)` | controller (store, update), MCP alat |
| `'https://'.config('blog.domain').'/'.$post->slug` | `$post->publicUrl()` | controller (edit), MCP alat |

Logika je prenesena **doslovno**, bez promjene ponašanja. Iz controllera je
maknut i `use Illuminate\Support\Str`, koji više nije trebao.

### 4.5 Konfiguracija

`config/blog.php` — nova sekcija:

```php
'mcp' => [
    'token' => env('BLOG_MCP_TOKEN'),
    'author_email' => env('BLOG_MCP_AUTHOR_EMAIL'),
],
```

`.env.example` — dodani prazni ključevi `BLOG_MCP_TOKEN=` i
`BLOG_MCP_AUTHOR_EMAIL=`.

`.env` (produkcija) — postavljeno:

```
BLOG_MCP_TOKEN=<64 hex znaka, generirano s bin2hex(random_bytes(32))>
BLOG_MCP_AUTHOR_EMAIL=mkopcic@gmail.com
```

Token nije zapisan nigdje osim u `.env`.

### 4.6 Automatske izmjene od paketa

`composer require` je na kraju pokrenuo `php artisan boost:update`, koji je sam
izmijenio:

| Datoteka | Izmjena |
|---|---|
| `CLAUDE.md`, `AGENTS.md` | dodan `laravel/mcp` i `mcp-development` skill; `php - 8.3` → `php - 8.4` (jer je composer pokrenut pod PHP 8.4) |
| `boost.json` | dodan `mcp-development` u skills |
| `composer.lock` | **jedina** promjena paketa: `laravel/mcp` v0.6.4 → v0.6.7 |

### 4.7 Dokumentacija

| Datoteka | Izmjena |
|---|---|
| `docs/2026-11-16-mcp-blog-endpoint.md` | ovaj dokument (novo) |
| `README.md` | MCP u stacku i rutama, sekcija "MCP: objava postova iz Claudea", pravilo za composer na produkciji, popis dokumenata zahvata |
| `current-stack.md` | `laravel/mcp` u paketima, sekcija "Blog MCP Server" |
| `docs/laravel-najbolje-prakse.md` | novo poglavlje **43. Izloži aplikaciju AI agentima kroz MCP**, redak "Ažurirano" u zaglavlju |
| `docs/laravel-najbolje-prakse.pdf` | regeneriran iz MD-a (27 → 28 stranica) |

Oba dokumenta najboljih praksi su **javna** — blog ih nudi za download na
`blog.marijankopcic.from.hr/docs/laravel-najbolje-prakse.{md,pdf}`.

**Kako je PDF regeneriran.** Izvorni HTML iz kojeg je PDF napravljen
31.08.2026. ne postoji, pa je izgled rekonstruiran prema renderu starog PDF-a
(crveni H2, siva pozadina koda s crvenim lijevim rubom, DejaVu fontovi):

1. MD → HTML: `League\CommonMark\GithubFlavoredMarkdownConverter` iz projektnog
   `vendor/` (isti parser koji koristi `Str::markdown()`), uz inline CSS.
2. HTML → PDF: Playwright headless Chromium
   (`~/.cache/ms-playwright/chromium_headless_shell-1234/`) s
   `--print-to-pdf --no-pdf-header-footer`.
3. Na serveru nema `DejaVu Sans Mono` ni emoji fonta, pa su za generiranje
   preuzeti u privremeni direktorij `DejaVuSansMono(-Bold).ttf`
   (npm `dejavu-fonts-ttf@2.37.3`) i Twemoji SVG za 👇 — bez toga bi kod bio u
   krivom fontu, a emoji prazan kvadrat. Ništa od toga nije instalirano na
   sustav ni dodano u projekt.

Skripta nije spremljena u projekt. Kod idućeg ažuriranja PDF-a postupak je
isti; najjednostavnije je zamoliti Claudea da ga ponovi prema ovom opisu.

### 4.8 Što NIJE dio ovog zahvata

`resources/css/app.css` i `database/seeders/NetworkingPostSeeder.php` su bili
izmijenjeni/novi **prije** ovog zahvata i nisu dirani.

---

## 5. Incident: blog je kratko vraćao 500

### Uzrok

`composer.lock` je generiran za **PHP 8.4** (npr. `symfony/console` v8.0.7
traži `php >= 8.4`), a `php` u PATH-u je **8.3.9**. Zato je prvi
`composer require` pao na resolveu.

Composer je zato pokrenut s `/usr/bin/php84`. Instalacija je prošla, ali je
composer pritom regenerirao `vendor/composer/platform_check.php` koji traži
`PHP >= 8.4`. Posljedica:

- `php artisan` (8.3) pada s *"Composer detected issues in your platform"*
- Inertia SSR proces (cron ga pokreće s `/usr/bin/php` = 8.3) pada
- `blog.marijankopcic.from.hr` vraća **500**

### Popravak

```bash
php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts
```

Autoload je regeneriran bez provjere PHP verzije — `platform_check.php` više
ne postoji, kao i prije zahvata. Provjereno: `php artisan --version` radi,
blog vraća 200, cron je u roku minute ponovno digao SSR.

### Pravilo za ubuduće

Svaka promjena composer paketa na ovom serveru:

```bash
php84 /usr/local/bin/composer require <paket>
php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts
php artisan --version                                                  # mora raditi
curl -s -o /dev/null -w "%{http_code}\n" "https://blog.marijankopcic.from.hr/?v=$RANDOM"  # mora biti 200
```

### Usputni incident tijekom testiranja

Prvi pokušaj testa alata pokrenut je kao `php artisan tinker <datoteka>`.
Tinker je nakon izvršavanja datoteke ostao čekati unos, **s otvorenom DB
transakcijom** na SQLite bazi. Proces je ugašen nakon ~2 minute (prekid
procesa poništava transakciju). Provjereno: nijedan testni post ni tag nije
ostao u bazi. Test je ponovljen s `tinker --execute` i `< /dev/null`.

---

## 6. Provjera da radi

Izvršeno 16.11.2026. na produkciji:

| Test | Rezultat |
|---|---|
| zahtjev bez tokena | `401 Unauthenticated.` |
| zahtjev s krivim tokenom | `401 Unauthenticated.` |
| `initialize` s ispravnim tokenom | `200`, `serverInfo.name = "Marijan Kopčić Blog"` |
| `tools/list` | jedan alat: `create-post` / "Create Post" |
| poziv alata (u transakciji, rollback) | post kreiran, `slug=mcp-test-post`, `author=1`, tagovi kreirani, `body_html` generiran |
| isti naslov drugi put | `slug=mcp-test-post-2` |
| poziv bez naslova | validacijska greška |
| nakon rollbacka | 0 testnih postova, 0 testnih tagova u bazi |

Stvarni post kroz endpoint **nije** objavljen tijekom testiranja.

### Komande za samostalnu provjeru

```bash
cd /home/marijan/public_html
TOKEN=$(grep "^BLOG_MCP_TOKEN=" .env | cut -d= -f2)
URL=https://marijankopcic.from.hr/mcp/blog
H=(-H "Content-Type: application/json" -H "Accept: application/json, text/event-stream")

# mora vratiti 401
curl -s -w " [%{http_code}]\n" "${H[@]}" -X POST $URL -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# mora izlistati create-post
curl -s "${H[@]}" -H "Authorization: Bearer $TOKEN" -X POST $URL \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# ruta postoji
php artisan route:list --path=mcp
```

---

## 7. Spajanje klijenata

Token se uzima iz `.env` (`BLOG_MCP_TOKEN`).

### Claude Desktop

`claude_desktop_config.json` (Settings → Developer → Edit Config):

```json
{
  "mcpServers": {
    "blog": {
      "command": "npx",
      "args": [
        "-y", "mcp-remote",
        "https://marijankopcic.from.hr/mcp/blog",
        "--header", "Authorization:${AUTH_HEADER}"
      ],
      "env": { "AUTH_HEADER": "Bearer <BLOG_MCP_TOKEN>" }
    }
  }
}
```

Treba Node.js na računalu. Header ide kroz `env` jer Claude Desktop na nekim
sustavima lomi argumente s razmakom. Nakon izmjene Claude Desktop treba
restartati.

### Claude Code

```bash
claude mcp add --transport http blog https://marijankopcic.from.hr/mcp/blog \
  --header "Authorization: Bearer <BLOG_MCP_TOKEN>"
```

### Korištenje

U razgovoru: *"Objavi ovaj post na blog, tagovi Laravel i MCP."* Claude pozove
`create-post` i vrati link.

Ispravak objavljenog posta: *"Na postu apache2-or-nginx-for-laravel promijeni
sažetak i stavi cover s natpisom Nginx."* Claude pozove `update-post`.

Nakon što se na serveru doda novi alat, Claude Desktop treba restartati da
ponovno učita popis alata.

---

## 8. Operativne napomene

**Promjena tokena** (npr. ako procuri):

```bash
php -r 'echo bin2hex(random_bytes(32)), PHP_EOL;'   # novi token
# upisati u .env kao BLOG_MCP_TOKEN=...
php artisan config:clear                            # samo ako je config cachiran
```

Stari token odmah prestaje vrijediti; klijente treba ažurirati.

**Gašenje endpointa** bez diranja koda: isprazniti `BLOG_MCP_TOKEN=` u `.env`
→ svi zahtjevi dobivaju 401.

**Promjena autora:** `BLOG_MCP_AUTHOR_EMAIL` u `.env`. Ako korisnik s tim
emailom ne postoji, endpoint vraća 500 s porukom *"MCP author is not
configured."*

**Logovi:** greške unutar alata idu u `storage/logs/laravel.log` (i
`/log-viewer`).

**Rollback cijelog zahvata:**

```bash
rm -r app/Mcp app/Http/Middleware/AuthenticateMcpToken.php routes/ai.php
rm -r app/Actions/Posts resources/fonts/covers      # dio 2: generator covera
# config/blog.php: maknuti 'mcp' sekciju; .env: maknuti BLOG_MCP_* ključeve
php84 /usr/local/bin/composer remove laravel/mcp   # ostaje kao dev ovisnost Boosta
php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts
```

Refaktor iz 4.4 (`Post::uniqueSlug`, `Tag::idsForNames`, `publicUrl`) može
ostati — ponaša se identično starom kodu.

---

## 9. Moguća proširenja (nije napravljeno)

- **OAuth / Passport** — za claude.ai web i mobitel (`Mcp::oauthRoutes()` +
  `auth:api` middleware).
- **Alati `list-posts`, `list-tags`** — da Claude prije pisanja vidi
  postojeće postove, slugove i tagove. (`update-post` je dodan u dijelu 2.)
- **Status skice** — kolona `published_at` na `posts`, pa da MCP objave idu
  prvo kao skica na pregled.
- **Brisanje posta kroz MCP** — namjerno nije dodano; brisanje ide kroz admin.
- **Generiranje covera u adminu** — isti `GeneratePostCover` mogao bi se
  ponuditi i u admin formi kao alternativa uploadu.
- **Testovi** — za ovaj zahvat nisu pisani; provjera je napravljena ručno
  (poglavlja 6 i 10.6).

---

## 10. Dio 2: coveri, `update-post` i prijevod postova

### 10.1 Polazište

Kroz Claude Desktop objavljeno je pet novih postova (id 24–28) preko
`create-post`. Dva problema:

- **Bez covera.** Na naslovnici bloga umjesto slike stoji samo `/`. Svi
  stariji postovi imaju cover — 1200×630 PNG s jednom velikom riječi
  ("NOC", "Laravel"...). Ti coveri su napravljeni **ručno, izvan repoa**
  (commit `3b318aa`: *"storage: generirani OG coveri 1200x630"*), i nigdje
  nije ostala skripta kojom su nastali.
- **Na hrvatskom.** Postovi 1–23 su na engleskom, a ovih pet na hrvatskom.

Uz to, MCP nije imao alat za izmjenu postojećeg posta, pa se ništa od ovoga
nije moglo popraviti iz Claudea.

### 10.2 Odluke

| Pitanje | Odluka | Zašto |
|---|---|---|
| Kako dati cover kroz MCP | Server ga **generira** iz kratke riječi (`cover_label`) | Svi coveri ostaju u istom stilu; Claude ne mora slati sliku. Upload slike s URL-a odbijen je kao nepotreban (i bio bi rizik: server bi dohvaćao proizvoljne URL-ove). |
| Izmjena postojećih postova | Alat `update-post` za **sva** polja | Pokriva i cover i ispravke teksta; mijenja samo poslana polja. |
| Hrvatski postovi | Prevedeni na engleski na mjestu + 301 redirect | Isti postupak kao kod intervju serije (commit `3b318aa`): id i datum ostaju, stari URL-ovi rade. |

### 10.3 Generator covera — `app/Actions/Posts/GeneratePostCover.php`

Crta cover u PHP-u preko **GD** ekstenzije (s FreeType podrškom; provjereno
da je uključena i u CLI PHP-u i u web PHP-FPM-u). Bez novih composer paketa.

Stil je **izmjeren s postojećih covera**, piksel po piksel:

| Element | Vrijednost |
|---|---|
| Veličina | 1200×630 PNG |
| Pozadina | tamnoplavi gradijent po kutovima (`#060e25` → `#0a1a3c`) |
| Zeleni sjaj | radijalni, centar (1050, 600), boja `#063a44` |
| Mreža | linije svakih 40 px, malo svjetlije od pozadine |
| Lijeva traka | 10 px, `#06b77f` |
| Ključna riječ | Inter Bold, 112 pt, razmak slova −0,027 em, boja `#dee5ff`, baseline y=351 |
| Potpis | "Marijan Kopčić" `#91aaeb` + "/blog" `#06b77f`, Manrope SemiBold 20 pt |

Rezultat je uspoređen s originalom: okvir riječi "Laravel" i "NOC" poklapa se
unutar 1–2 px, potpis do piksela. Debljina poteza (22 px) potvrdila je da je
original pisan Interom **Bold**, a ne ExtraBold.

Ponašanje:

- `cover_label` smije imati najviše **24 znaka**. Duža riječ se automatski
  smanjuje dok ne stane u 1000 px širine.
- Datoteka se sprema kao `storage/app/public/posts/covers/<slug>.png`
  (ista shema imena kao ručni coveri) i prepisuje postojeću istog imena.
- Generiranje traje oko 0,6 s.

Dva tehnička detalja koja nisu očita:

1. **Dijakritici.** GD u PHP 8.3 na ovom serveru ima uključenu *JIS-mapped
   Japanese font* podršku, koja tekst provlači kroz konverziju i ruši se na
   "č" i "ć" (`any2eucjp(): invalid code in input string`). Zato se sav
   ne-ASCII tekst šalje GD-u kao HTML numerički entiteti
   (`mb_encode_numericentity`), što GD izravno podržava.
2. **Razmak slova.** GD nema letter-spacing, pa se riječ crta slovo po slovo.
   Pozicija svakog slova računa se iz širine prethodnog dijela riječi (s
   kerningom) plus razmak.

**Fontovi** su dodani u repo, jer generator ne smije ovisiti o fontovima
sustava:

| Datoteka | Izvor | Licenca |
|---|---|---|
| `resources/fonts/covers/Inter_700Bold.ttf` | npm `@expo-google-fonts/inter@0.4.2` | SIL OFL 1.1 (`OFL-Inter.txt`) |
| `resources/fonts/covers/Manrope_600SemiBold.ttf` | npm `@expo-google-fonts/manrope@0.4.2` | SIL OFL 1.1 (`OFL-Manrope.txt`) |

Statični TTF-ovi su potrebni jer GD ne zna birati težinu iz variable fonta.
Manrope je isti font koji stranica koristi za logo.

### 10.4 Izmjene alata

**`create-post`** — novi opcionalni parametar `cover_label`. Ako je poslan,
nakon kreiranja posta generira se cover i upisuje u `cover_path`.

**`update-post`** — novi alat, `app/Mcp/Tools/UpdatePostTool.php`:

| Parametar | Značenje |
|---|---|
| `post` (obavezno) | **trenutni** slug posta koji se mijenja |
| `title`, `body`, `excerpt`, `meta_title`, `meta_description` | nova vrijednost; ne poslano = ne mijenja se |
| `slug` | novi slug; mora biti slobodan |
| `tags` | **cijeli** novi popis tagova (zamjenjuje postojeće) |
| `cover_label` | generira novi cover i zamjenjuje stari |
| `remove_cover` | `true` = makni cover |

Validacija se opet ne prepisuje: uzimaju se pravila iz `StorePostRequest`, a
svaki `required` pretvara se u `sometimes` (polje je opcionalno, ali ako je
poslano, mora biti ispravno). Slug ima vlastito pravilo s
`Rule::unique(...)->ignore($post)`.

Kad se cover zamijeni, a novi ima drugačije ime datoteke (jer se slug
promijenio), stari PNG se briše. Ako je ime isto, datoteka se samo prepiše —
redoslijed je namjerno takav da se ne obriše upravo generirana slika.

**`BlogServer`** — verzija `1.1.0`, registriran `UpdatePostTool`, a
instrukcije za AI sada kažu:

- svi postovi se pišu **na engleskom**, i kad korisnik piše na drugom jeziku
  (to je spriječilo da se ponovi ovaj problem);
- `create-post`/`update-post` zvati tek nakon što korisnik odobri tekst;
- svakom postu dati `cover_label`.

**Refaktor:** brisanje cover datoteke premješteno je iz
`PostController::deleteCover()` u `Post::deleteCoverFile()`, jer ga sad treba
i `update-post`. Controller ga zove na ista tri mjesta kao prije; ponašanje je
isto. Iz controllera je maknut `use ...\Facades\Storage`.

### 10.5 Prijevod postova 24–28

Prevedeni su naslov, sažetak, tekst, `meta_description` i slug; primjeri koda
su ostali isti. Izmjene su poslane **kroz živi MCP endpoint**
(`update-post`, pet poziva), pa je to ujedno bio test cijelog puta preko HTTP-a.

| id | Stari slug | Novi slug | Cover |
|---|---|---|---|
| 24 | `mod-php-fcgi-i-php-fpm-kako-php-uopce-dobije-zahtjev` | `mod-php-fcgi-and-php-fpm-how-php-gets-the-request` | FastCGI |
| 25 | `php-fpm-procesi-pm-modovi-i-koliko-postaviti-max-children` | `php-fpm-processes-pm-modes-and-max-children` | PHP-FPM |
| 26 | `apache2-ili-nginx-za-laravel` | `apache2-or-nginx-for-laravel` | Apache vs Nginx |
| 27 | `memorija-i-opcache-postavke-koje-vrijede-za-svaki-laravel-server` | `memory-and-opcache-settings-for-every-laravel-server` | OPcache |
| 28 | `laravel-reverb-u-produkciji-proces-koji-se-ne-gasi` | `laravel-reverb-in-production-a-process-that-never-stops` | Reverb |

Tagovi: `Procesi` → `Processes`, `Memorija` → `Memory`, `Optimizacija` →
`Optimization`. Stari hrvatski tagovi ostali su bez ijednog posta i obrisani
su (samo oni koji su zaista bili prazni).

**301 redirecti** dodani su u `config/blog.php` (`redirects`), za pet starih
slugova i tri stara taga — postovi su bili javni oko sat vremena, a ovako
nijedan link ne puca.

Hrvatske verzije su prije prijevoda izvezene u JSON (naslov, tekst, tagovi)
u privremeni direktorij sesije; nisu dio repoa.

### 10.6 Provjera

Testovi alata (u transakciji, s rollbackom i brisanjem testnih PNG-ova):

| Test | Rezultat |
|---|---|
| `create-post` s `cover_label` | cover kreiran, datoteka postoji |
| `update-post`: naslov + slug + tagovi + cover | promijenjeno samo poslano; tekst ostao isti; stari PNG obrisan |
| `update-post`: novi cover, isti slug | datoteka prepisana i postoji |
| `update-post`: `remove_cover` | `cover_path = NULL`, datoteka obrisana |
| nepostojeći slug | greška s uputom |
| zauzeti slug | validacijska greška |
| `cover_label` dulji od 24 znaka | validacijska greška |
| nakon rollbacka | nema testnih postova, tagova ni datoteka |

Na produkciji nakon prijevoda:

| Provjera | Rezultat |
|---|---|
| 5 novih URL-ova postova | 200 |
| `tags/processes`, `tags/memory`, `tags/optimization` | 200 |
| stari hrvatski URL-ovi postova i tagova | 301 na nove |
| `/storage/posts/covers/<slug>.png` | 200, `image/png` |
| `og:image` na stranici posta | pokazuje na novi cover |
| naslovnica bloga | engleski naslovi i novi coveri |

### 10.7 Izvan repozitorija

Ove izmjene **nisu u gitu** — žive u bazi i u `storage/` (koji je u
`.gitignore`):

- baza: postovi 24–28 prevedeni, slugovi promijenjeni, tagovi `Processes`,
  `Memory`, `Optimization` kreirani, `Procesi`, `Memorija`, `Optimizacija`
  obrisani;
- storage: pet generiranih covera u `storage/app/public/posts/covers/`.

---

## Dopuna 17.12.2026.: pretraga bloga

Postovi objavljeni ili izmijenjeni kroz `create-post` i `update-post` sami
ulaze u indeks pretrage `posts_fts`, uključujući tagove. To rade SQLite
triggeri, pa MCP alati nisu mijenjani. Detalji:
[2026-12-17-blog-search.md](2026-12-17-blog-search.md).
