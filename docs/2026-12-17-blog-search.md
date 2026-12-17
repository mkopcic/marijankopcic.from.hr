# Pretraga bloga (FTS5): što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Commit:** `86f1e0c` (feat(blog): full-text search (FTS5), /search stranica i Cmd+K paleta)
**Stranice:** `https://blog.marijankopcic.from.hr/search` i paleta u headeru (Cmd/Ctrl+K ili `/`)

Cilj: posjetitelj bloga može pretraživati sve postove po naslovu, sadržaju i
tagovima, brzo iz bilo koje stranice (paleta) i na zasebnoj stranici s
rezultatima.

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Baza | SQLite (`database/database.sqlite`), 47 postova, prosječno oko 3 KB markdowna |
| Pretraga | nije postojala, samo filtriranje po tagu (`/tags/{slug}`) |
| Scout / Meilisearch / Typesense | nisu instalirani |
| Postovi | dolaze iz admin CRUD-a i iz MCP alata (`create-post`, `update-post`) |
| Tagovi | vežu se preko `post_tag` i `sync()`, koji **ne** okida Eloquent evente |
| SQLite FTS5 | dostupan u PHP-ovom `pdo_sqlite` (provjereno) |

---

## 2. Odluke i zašto

### 2.1 SQLite FTS5 umjesto Scouta ili `LIKE`

| | FTS5 | Scout (database driver) | Meilisearch / Typesense |
|---|---|---|---|
| Novi paketi | nijedan | `laravel/scout` | paket + servis na serveru |
| Rangiranje po relevantnosti | ✅ `bm25()` s težinama stupaca | ❌ | ✅ |
| Isječak s istaknutim pojmom | ✅ `snippet()` | ❌ | ✅ |
| Prefiks (traži dok tipkaš) | ✅ | ✅ (`LIKE`) | ✅ |
| Tolerancija na tipfelere | ❌ | ❌ | ✅ |

Izabran je **FTS5**: daje rangiranje i isječke bez ijedne nove ovisnosti i
bez dodatnog procesa na serveru. Za pedesetak (pa i par tisuća) postova je
dovoljno brz. Tipfelere ne prašta, ali za tehnički blog (pojmovi poput
`nginx`, `opcache`) to nije problem.

### 2.2 Triggeri u bazi umjesto Eloquent observera

Indeks održavaju **SQLite triggeri**, a ne PHP kod, jer postovi i tagovi
dolaze iz više mjesta (admin CRUD, MCP alati, tinker), a `tags()->sync()` ne
okida model evente. Triggeri pokrivaju sve putove pisanja bez ikakve izmjene
u `PostController`-u ili MCP alatima.

### 2.3 Isječak kao tekstualni dijelovi, ne HTML

`snippet()` označava pogotke kontrolnim znakovima `\x02` i `\x03`, a PHP ga
pretvara u niz `{text, highlight}`. React ga renderira kao `<span>` i `<mark>`,
bez `dangerouslySetInnerHTML`, pa sadržaj posta ne može ubaciti HTML u
rezultate.

### 2.4 `/search` je `noindex, follow`

Svaki upit bi bio još jedan tanki duplikat popisa postova. Linkovi s te
stranice se i dalje prate. Googleu se pretraga najavljuje kroz `SearchAction`
u `WebSite` schemi bloga.

### 2.5 Paleta s Cmd+K plus zasebna stranica

Paleta je za brzi skok na post s bilo koje stranice, a `/search` je za
pregled svih rezultata, za dijeljenje linka i za `SearchAction` cilj.

---

## 3. Kako radi

```
tipkanje u paleti ──(200 ms debounce)──▶ GET /search/suggest?q=…  ─▶ JSON, 8 rezultata
Enter / "All results"                  ─▶ GET /search?q=…          ─▶ Inertia, do 30 rezultata
                                                │
                                   SearchPosts::handle($term, $limit)
                                                │
         posts ⋈ posts_fts  WHERE posts_fts MATCH '"php"* "fpm"*'
                            ORDER BY bm25(posts_fts, 10, 4, 1, 6)
```

### 3.1 Indeks `posts_fts`

Migracija `database/migrations/2026_12_17_185452_create_posts_fts_table.php`:

- virtualna tablica `fts5(title, excerpt, body, tags)` s tokenizerom
  `unicode61 remove_diacritics 2` (`čšž` = `csz`),
- `rowid` indeksa = `posts.id`,
- `body` je **markdown** (ne `body_html`), jer triggeri ne mogu skidati HTML,
- `tags` su imena tagova odvojena razmakom,
- migracija na kraju napuni indeks postojećim postovima.

| Trigger | Okida se na | Radi |
|---|---|---|
| `posts_fts_after_insert` | `INSERT` u `posts` | dodaje red (tagovi prazni, dolaze kroz `post_tag`) |
| `posts_fts_after_update` | `UPDATE OF title, excerpt, body` | osvježava tekst |
| `posts_fts_after_delete` | `DELETE` iz `posts` | briše red |
| `posts_fts_after_tag_attach` | `INSERT` u `post_tag` | preračuna `tags` za post |
| `posts_fts_after_tag_detach` | `DELETE` iz `post_tag` | preračuna `tags` za post |
| `posts_fts_after_tag_rename` | `UPDATE OF name` na `tags` | preračuna `tags` za sve postove s tim tagom |

### 3.2 Upit (`app/Actions/Posts/SearchPosts.php`)

- Ispod 2 znaka (`MIN_TERM_LENGTH`) vraća prazno.
- Iz upita se uzimaju samo riječi (`[\p{L}\p{N}]+`), najviše 8. Svaka se
  stavlja u navodnike sa `*` (prefiks), pa FTS5 operatori i interpunkcija koje
  posjetitelj upiše ne mogu srušiti upit. Riječi se spajaju kao AND.
- Težine u `bm25`: naslov 10, excerpt 4, tijelo 1, tagovi 6.
- `snippet(posts_fts, -1, …, 24)`: FTS5 sam bira najbolji stupac, do 24
  tokena. Iz isječka se skidaju markdown znakovi (`#*_`>|`, ```` ``` ````,
  linkovi postaju samo tekst).

### 3.3 Rute (`routes/blog.php`)

| Ruta | Ime | Kontroler | Napomena |
|---|---|---|---|
| `GET /search` | `blog.search` | `BlogController@search` | Inertia `blog/search`, `noindex, follow` |
| `GET /search/suggest` | `blog.search.suggest` | `BlogController@suggest` | JSON za paletu, `throttle:60,1` |

Obje su registrirane **prije** catch-all rute `/{post:slug}`.
**Posljedica: post sa slugom `search` više ne bi bio dostupan.**

Upit je u `BlogController::searchTerm()` ograničen na 100 znakova.

### 3.4 Frontend

| Datoteka | Uloga |
|---|---|
| `resources/js/components/blog/search-palette.tsx` | gumb u headeru i paleta (Radix `Dialog`), `useHttp` za suggest |
| `resources/js/components/blog/search-result.tsx` | tip `SearchResult`, `SearchSnippet` i kartica rezultata |
| `resources/js/pages/blog/search.tsx` | stranica s poljem, rezultatima i tagovima kad nema rezultata |
| `resources/js/layouts/blog-layout.tsx` | `<SearchPalette />` u headeru (desktop i mobitel) |

Paleta:

- otvara se s **Cmd/Ctrl+K** ili **`/`** (osim dok je fokus u polju za unos),
- strelice gore/dolje biraju rezultat, Enter otvara post,
- Enter bez rezultata, ili gumb „All results”, vodi na `/search?q=…`,
- nativni „x” iz `type="search"` je skriven, jer Dialog ima svoj gumb za zatvaranje.

Stranica `/search` šalje upit dok se tipka (300 ms debounce, `router.get` s
`preserveState` i `replace`), pa povijest preglednika ne raste sa svakim slovom.

### 3.5 SEO (`BlogController`)

- `search()` zove `SEOMeta::setRobots('noindex, follow')`.
- `blogWebsiteSchema()` sad ima `potentialAction` → `SearchAction` s
  `target: https://blog.marijankopcic.from.hr/search?q={search_term_string}`.

---

## 4. Provedba na produkciji (17.12.2026.)

1. Kopija baze: `database.sqlite` je kopiran prije migracije.
2. Migracija je prvo pokrenuta na kopiji baze, uz provjeru triggera
   (izmjena naslova, skidanje taga, preimenovanje taga, brisanje posta).
3. `php artisan migrate --force` na pravoj bazi.
4. `php artisan wayfinder:generate`, `vite build` i `vite build --ssr`.
5. SSR se sam restarta: cron uspoređuje md5 `bootstrap/ssr/ssr.js` sa
   `storage/app/ssr-bundle.md5` (vidi [2026-08-31-inertia-ssr.md](2026-08-31-inertia-ssr.md)).
6. Provjereno u pregledniku: Ctrl+K i `/` otvaraju paletu, rezultati dolaze,
   strelice i Enter otvaraju post, nema grešaka u konzoli. `/search` vraća
   200 s `noindex`, a index bloga ima `SearchAction`.

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje i česti problemi

**Indeks izgleda neusklađen** (npr. nakon ručnog uvoza mimo SQL-a ili
`sqlite3 .import`): ponovno ga napuni.

```bash
sqlite3 database/database.sqlite "DELETE FROM posts_fts; INSERT INTO posts_fts (rowid, title, excerpt, body, tags) SELECT p.id, p.title, COALESCE(p.excerpt, ''), p.body, COALESCE((SELECT group_concat(t.name, ' ') FROM tags t JOIN post_tag pt ON pt.tag_id = t.id WHERE pt.post_id = p.id), '') FROM posts p;"
```

**Provjera upita iz konzole:**

```bash
sqlite3 database/database.sqlite "SELECT p.title FROM posts_fts f JOIN posts p ON p.id = f.rowid WHERE posts_fts MATCH '\"nginx\"*' ORDER BY bm25(posts_fts, 10, 4, 1, 6) LIMIT 5;"
```

**Prelazak na MySQL/PostgreSQL:** migracija i `SearchPosts` su vezani za
SQLite FTS5. Na drugoj bazi treba `FULLTEXT` indeks (MySQL) ili `tsvector`
(PostgreSQL), ili Scout.

**Nova ruta na blogu:** mora ići iznad `/{post:slug}`, isto kao search.

---

## 6. Rollback

```bash
php artisan migrate:rollback --step=1 --force   # briše posts_fts i svih 6 triggera
git revert 86f1e0c
npm run build:ssr
```

Bez rollbacka migracije indeks i triggeri ostaju u bazi, ali ništa ne smeta:
samo pune tablicu koju više nitko ne čita.

---

## 7. Mogući nastavci

- Tolerancija na tipfelere (trigram tokenizer ili Meilisearch) ako blog jako naraste.
- Indeksirati `body_html` bez HTML-a umjesto markdowna, za čišće isječke
  (traži održavanje iz PHP-a umjesto triggera).
- Rezervirati slug `search` u `Post::uniqueSlug()`.
