# Sadržaj posta (TOC) i prethodni/sljedeći post: što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Commit:** `41ca1d6` (feat(blog): sadržaj posta (TOC) sa scroll-spyjem i prethodni/sljedeći post)
**Prethodni zahvati istog dana:** [2026-12-17-blog-search.md](2026-12-17-blog-search.md),
[2026-12-17-blog-isticanje-sintakse.md](2026-12-17-blog-isticanje-sintakse.md)

Cilj: dugi postovi imaju popis sekcija s oznakom trenutne sekcije, na
sekciju se može linkati, a na kraju posta su linkovi na prethodni i
sljedeći post (posebno korisno za serije: intervju, server, Laravel Go,
Laravel Rust).

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Naslovi u HTML-u | bez `id`, na sekciju se nije moglo linkati |
| Navigacija u postu | samo „All posts” gore i „Keep reading” (do 3 posta s istim tagom) dolje |
| Serije postova | nisu povezane; dio serije se tražio preko taga ili pretrage |
| Naslovi u postovima | većina koristi `##` (h2), neki samo `###` (h3); najviše 10 h2 u jednom postu |

---

## 2. Odluke i zašto

### 2.1 ID-jevi naslova generiraju se kod spremanja posta

CommonMark `HeadingPermalinkExtension` dodaje `id` i `#` link u
`Post::renderMarkdown()`, uz Phiki. HTML se ionako generira kod spremanja,
pa sidra postoje u SSR HTML-u: linkovi `…/post#sekcija` rade i bez
JavaScripta, a crawleri vide sidra.

Konfiguracija:

| Opcija | Vrijednost | Zašto |
|---|---|---|
| `min_heading_level` / `max_heading_level` | 2 / 3 | h1 je naslov posta, h4+ su predetaljni za TOC |
| `apply_id_to_heading` | `true` | `id` je na samom `<h2>`, pa radi `scroll-margin-top` |
| `id_prefix` / `fragment_prefix` | `''` | kraći i čitljiviji linkovi (`#views-and-blade`, ne `#content-views-and-blade`) |
| `insert` | `after` | `#` stoji iza teksta naslova |
| `symbol` / `title` | `#` / „Link to this section” | |

Isti naslov dvaput u postu dobiva sufiks (`#intro`, `#intro-1`).

### 2.2 Popis naslova se izvlači na serveru iz `body_html`

`Post::tableOfContents()` regexom čita `<h2>` i `<h3>` s `id`-jem iz
spremljenog HTML-a, miče `#` link i HTML oznake i šalje niz
`{id, text, level}` kao prop `toc`. Ne treba drugi prolaz kroz markdown, a
ID-jevi su sigurno isti kao u HTML-u.

### 2.3 Trenutna sekcija: scroll listener, ne IntersectionObserver

Na scroll (kroz `requestAnimationFrame`) aktivna je zadnja sekcija čiji je
naslov prešao liniju na otprilike 35 % visine ekrana (najmanje 120 px, ispod
headera). Prva verzija je imala fiksnih 120 px, pa se pri dnu posta nikad
nisu označile kratke zadnje sekcije jer njihov naslov nije mogao doći do
vrha ekrana.

### 2.4 Prethodni/sljedeći po datumu objave, ne po seriji

Serije nisu pojam u bazi (nema `series` stupca). Postovi serije objavljuju
se jedan za drugim, pa redoslijed po `created_at` u praksi povezuje dijelove
serije. Prave serije („Part 3 of 8”) traže izmjenu modela i MCP alata i
ostaju kao mogući nastavak.

---

## 3. Kako radi

```
spremanje posta
   └─ Post::renderMarkdown()
        ├─ HeadingPermalinkExtension → <h2 id="queries">Queries<a class="heading-permalink" href="#queries">#</a></h2>
        └─ PhikiExtension            → istaknuti blokovi koda

BlogController@show
   ├─ 'toc'      => $post->tableOfContents()          [{id, text, level}, …]
   ├─ 'previous' => neighbourPost($post, older: true)  {title, slug} | null
   └─ 'next'     => neighbourPost($post, older: false) {title, slug} | null

blog/show.tsx
   ├─ TOC ako ima ≥ 3 stavke (MIN_TOC_ITEMS)
   │    ├─ lg+: sidebar desno, sticky top-24
   │    └─ < lg: sklopiva kartica iznad teksta
   └─ kartice Previous post / Next post između tagova i „Written by”
```

### 3.1 Backend

| Datoteka | Izmjena |
|---|---|
| `app/Models/Post.php` | `HeadingPermalinkExtension` u `renderMarkdown()`, nova metoda `tableOfContents()` |
| `app/Http/Controllers/BlogController.php` | propovi `toc`, `previous`, `next`; metoda `neighbourPost()` |

`neighbourPost()`: starije = `created_at` manji od trenutnog (ili isti uz
manji `id`), najbliže prvo; novije obrnuto. Bez susjeda vraća `null`, pa
najnoviji post nema „Next”, a najstariji nema „Previous”.

### 3.2 Frontend

| Datoteka | Izmjena |
|---|---|
| `resources/js/components/blog/table-of-contents.tsx` | `TableOfContents` (`variant: 'sidebar' \| 'collapsible'`), hook `useActiveHeading` |
| `resources/js/pages/blog/show.tsx` | grid tekst + sidebar (`lg:grid-cols-[minmax(0,48rem)_minmax(0,1fr)]`), kartice prethodni/sljedeći |
| `resources/css/app.css` | `scroll-margin-top: 6rem` na h2/h3, stil `.heading-permalink` |

Detalji:

- klik u TOC-u glatko skroluje (`scrollIntoView`) i upisuje `#id` u URL
  preko `history.replaceState`, bez novog unosa u povijest,
- aktivna stavka ima `aria-current="location"` i zelenu boju,
- uvlačenje h3 računa se prema najvišem naslovu u postu, pa post koji
  ima samo h3 nije cijeli uvučen,
- mobilna kartica se zatvori nakon klika na stavku,
- `#` uz naslov je vidljiv samo dok je miš nad naslovom ili kad je link
  fokusiran tipkovnicom,
- kartice susjednih postova imaju `rel="prev"` i `rel="next"`.

---

## 4. Provedba na produkciji (17.12.2026.)

1. Kopija baze prije regeneracije.
2. `php artisan posts:render-html`: promijenjeno je svih 47 postova (svi
   imaju barem jedan naslov), `max(updated_at)` je ostao isti.
3. `vite build` i `vite build --ssr`; SSR se restarta sam preko crona.
4. Provjereno u pregledniku na „Laravel Go, Part 2” (10 sekcija):
   sidebar, klik i skrol na sekciju, oznaka trenutne sekcije, kartice
   Part 1 i Part 3, bez grešaka u konzoli.
5. **Nije provjereno uživo:** mobilna sklopiva varijanta, jer se prozor
   preglednika nije mogao suziti (u DOM-u postoji i skrivena je na `lg`),
   ni izgled TOC-a na postu sa samo h3 naslovima nakon ispravka uvlačenja.

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje i česti problemi

**Post nema TOC:** ima manje od 3 naslova `##` ili `###`. Prag je
`MIN_TOC_ITEMS` u `show.tsx`.

**Novi post nema sidra:** HTML se generira kod spremanja, pa je dovoljno
spremiti post. Nakon izmjene `renderMarkdown()` pokreni
`php artisan posts:render-html` za sve postove.

**Link na sekciju se promijenio:** `id` dolazi iz teksta naslova, pa
preimenovanje naslova mijenja i link. Stari `#link` samo otvori vrh posta.

**Linkanje sekcije iz drugog posta:** `[tekst](/slug-posta#id-naslova)`.

---

## 6. Rollback

```bash
git revert 41ca1d6
php artisan posts:render-html   # vrati body_html bez sidara
npm run build:ssr
```

---

## 7. Mogući nastavci

- Prave serije: stupac ili tablica `series` s redoslijedom, „Part 3 of 8”
  na kartici i u postu, prethodni/sljedeći unutar serije. Traži izmjenu
  `CreatePostTool` i `UpdatePostTool`.
- Traka napretka čitanja pri vrhu.
- Datum zadnje izmjene uz datum objave (`updatedAt` već stiže na stranicu).
