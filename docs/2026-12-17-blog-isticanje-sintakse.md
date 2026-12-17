# Isticanje sintakse i kopiranje koda na blogu: što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Commit:** `f4f3019` (feat(blog): isticanje sintakse (Phiki) i Copy na blokovima koda)
**Prethodni zahvat istog dana:** [2026-12-17-blog-search.md](2026-12-17-blog-search.md)

Cilj: blokovi koda u postovima imaju boje po jeziku, oznaku jezika i gumb
za kopiranje.

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Blokovi koda | oko 100 u 30 od 47 postova, svi jednobojni |
| Jezici u postovima | php 36, powershell 19, rust 14, bash 9, env 6, ini 4, nginx 3, apache 2, blade 2, go 2, cron 1, bez jezika oko 6 |
| Pretvorba markdowna | `Str::markdown()` u mutatoru `Post::body()`, HTML se sprema u `body_html` kod zapisa |
| Stil teksta | ručno pisan `.blog-prose` u `resources/css/app.css` (nema typography plugina) |
| Highlighter | nijedan, ni na serveru ni u pregledniku |

---

## 2. Odluke i zašto

### 2.1 Isticanje na serveru, kod spremanja posta

| | Na serveru (Phiki) | U pregledniku (Shiki, Prism, highlight.js) |
|---|---|---|
| JavaScript u pregledniku | ništa | gramatike i tema, desetci do stotine KB |
| SSR i crawleri | vide gotov HTML s bojama | vide jednobojni kod dok se JS ne učita |
| Trošak | jednom, kod zapisa posta | pri svakom otvaranju posta |

HTML se ionako generira kod zapisa i sprema u `body_html`, pa se isticanje
samo dodaje u tu pretvorbu.

### 2.2 Phiki umjesto Torchlighta ili Shikija preko Nodea

- **Phiki** (`phiki/phiki`) je čisti PHP port Shikija (iste TextMate
  gramatike i VS Code teme) i ima gotovu CommonMark ekstenziju. Ne treba
  servis ni API ključ.
- **Torchlight** je vanjski API: dodatna ovisnost o mreži i ključu.
- **spatie/commonmark-shiki-highlighter** zove Node iz PHP-a, što je
  krhko na ovom serveru (PHP 8.3 u PATH-u, Node za SSR).

### 2.3 Tema Night Owl, a pozadina bloga

Night Owl je tamna plava tema čije boje pašu uz paletu bloga. Phiki upisuje
pozadinu teme inline (`#011627`), pa je CSS pregazi s `!important` na
`#05183c`, istu boju kao kartice i inline kod. Boje tokena ostaju iz teme.

### 2.4 Traka s jezikom i gumbom Copy dodaje se u pregledniku

Tijelo posta se renderira kroz `dangerouslySetInnerHTML`, pa gumb s
`onClick` ne može biti dio spremljenog HTML-a. Hook nakon renderiranja omota
svaki `<pre>` trakom. Spremljeni HTML ostaje čist, a mijenja se samo u
pregledniku.

### 2.5 Regeneracija bez promjene `updated_at`

Postojeći postovi su ponovno generirani naredbom koja ne dira datume, jer
bi novi `updated_at` u sitemapu i u Open Graph `modified_time` lažno javljao
Googleu da je 30 postova izmijenjeno.

---

## 3. Kako radi

```
spremanje posta (admin CRUD, MCP create-post / update-post)
   └─ Post::body() mutator
        └─ Post::renderMarkdown($markdown)
             └─ Str::markdown(..., [new PhikiExtension(Theme::NightOwl, $phiki)])
                  └─ <pre class="phiki language-php night-owl" data-language="php" style="…">
                       spremljeno u posts.body_html

otvaranje posta
   └─ blog/show.tsx → useCodeBlockToolbars(bodyRef, post.slug)
        └─ div.code-block > [div.code-block-toolbar (jezik + Copy), pre]
```

### 3.1 Backend

| Datoteka | Izmjena |
|---|---|
| `composer.json` / `composer.lock` | `phiki/phiki: ^2.2` |
| `app/Models/Post.php` | `renderMarkdown()`; mutator `body()` zove nju umjesto `Str::markdown()` |
| `app/Console/Commands/RenderPostsHtml.php` | naredba `posts:render-html` |

`renderMarkdown()`:

- tema `Theme::NightOwl`, bez gutera (brojeva linija),
- alias `env` → `dotenv` (postovi koriste ```` ```env ````, a Phiki tu
  gramatiku zove `dotenv`),
- jezik koji Phiki ne poznaje (npr. `cron`) ili blok bez jezika renderira
  se kao `txt`, bez boja i bez `data-language`.

`posts:render-html` za svaki post usporedi novi HTML sa spremljenim i
spremi samo razlike, preko `saveQuietly()` s `timestamps = false`. FTS
indeks pretrage se ne dira: trigger `posts_fts_after_update` reagira samo
na `title`, `excerpt` i `body`.

### 3.2 Frontend

| Datoteka | Izmjena |
|---|---|
| `resources/js/hooks/use-code-block-toolbars.ts` | omata `<pre>` trakom, oznaka jezika i Copy |
| `resources/js/pages/blog/show.tsx` | `ref` na `.blog-prose` i poziv hooka |
| `resources/css/app.css` | `.blog-prose pre.phiki`, `.code-block`, `.code-block-toolbar`, `.code-block-language`, `.code-block-copy` |

Hook:

- izvršava se ponovno pri promjeni `post.slug`, pa radi i kad se na
  drugi post dođe Inertia navigacijom (iz pretrage, „Keep reading”),
- preskače `<pre>` koji je već omotan,
- oznaku jezika uzima iz `data-language` i prevodi `shellscript` → `bash`
  i `dotenv` → `.env` (`LANGUAGE_LABELS`); za `txt` oznake nema,
- Copy kopira `textContent` od `<code>` (bez završnog `\n`), a nakon
  klika na 2 sekunde pokazuje „Copied” u zelenoj boji.

---

## 4. Provedba na produkciji (17.12.2026.)

1. `php84 /usr/local/bin/composer require phiki/phiki`, zatim
   `php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts`
   (inače `platform_check.php` traži PHP 8.4 i ruši artisan i SSR na 8.3).
   Provjereno: `php artisan --version` i blog vraća 200.
2. Kopija baze napravljena prije regeneracije.
3. `php artisan posts:render-html`: promijenjeno je 30 od 47 postova
   (ostali nemaju blokova koda) za oko 1,6 s. `max(updated_at)` je isti
   prije i poslije.
4. `vite build` i `vite build --ssr`. SSR se restarta sam preko crona
   (md5 bundla, vidi [2026-08-31-inertia-ssr.md](2026-08-31-inertia-ssr.md)).
5. Provjereno u pregledniku na postovima „Memory and OPcache…” (bash, ini)
   i „Use Eloquent Relationships…” (php, otvoren iz Cmd+K pretrage): boje,
   oznake, Copy → „Copied”, bez grešaka u konzoli.

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje i česti problemi

**Promjena teme, novog aliasa ili druge markdown ekstenzije:** izmijeni
`Post::renderMarkdown()` pa pokreni:

```bash
php artisan posts:render-html
```

**Novi post nema boja:** provjeri da blok ima jezik (```` ```php ````) i
da ga Phiki poznaje:

```bash
php -r 'require "vendor/autoload.php"; var_dump((new Phiki\Phiki)->environment->grammars->has("cron"));'
```

Za jezik koji fali dodaj alias u `renderMarkdown()` (kao `env` → `dotenv`).

**Oznaka jezika ima čudno ime:** dodaj ga u `LANGUAGE_LABELS` u
`use-code-block-toolbars.ts`.

**Composer na produkciji:** uvijek preko `php84` i s `dump-autoload`
bez platform checka (vidi README, „Composer na produkciji”).

---

## 6. Rollback

```bash
git revert f4f3019
php84 /usr/local/bin/composer install --no-dev --optimize-autoloader
php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts
php artisan posts:render-html   # ako je naredba ostala; inače vrati kopiju baze
npm run build:ssr
```

Bez naredbe se `body_html` vraća na staro i kroz tinker:

```bash
php artisan tinker --execute 'App\Models\Post::each(function ($p) { $p->timestamps = false; $p->forceFill(["body_html" => Illuminate\Support\Str::markdown($p->body)])->saveQuietly(); });'
```

---

## 7. Mogući nastavci

- Isticanje pojedinih linija i diff oznake (Phiki to podržava preko
  `AnnotationsTransformer`, npr. `// [code! highlight]`).
- Brojevi linija (`withGutter`) za duže blokove.
- Sadržaj posta (TOC) i prethodni/sljedeći post, sljedeći paket iz prijedloga.
