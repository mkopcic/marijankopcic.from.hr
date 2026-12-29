# SEO pregled portfolija i bloga — saznanja i prijedlozi

**Datum:** 18.12.2026. (pregled napravljen u noći 17./18.12.2026.)
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranice:** `https://marijankopcic.from.hr` (portfolio), `https://blog.marijankopcic.from.hr` (blog)
**Status:** samo pregled i prijedlozi. **U kodu ništa nije mijenjano.** Prijedlozi čekaju odluku.

---

## 0. Kako je pregled napravljen i što nije pokriveno

- **Alat:** skill `marketing:seo-audit` iz marketing plugina (struktura
  pregleda: ključne riječi, on-page, praznine u sadržaju, tehnički SEO,
  konkurencija, plan po prioritetu).
- **Izvori:** živa stranica preko `curl` (HTML, zaglavlja, JSON-LD),
  `robots.txt` i `sitemap.xml` obje domene, baza (`posts`, `tags`) preko
  `php artisan tinker`, datoteke u `public/` i `storage/`.
- **SEO paketi u projektu** (`composer.json`) i gdje se koriste:

  | Paket / postavka | Čemu služi | Gdje |
  |---|---|---|
  | `artesaos/seotools` ^1.4 | `<title>`, meta opis, canonical, robots, Open Graph, Twitter Card, webmaster verifikacija | `WelcomeController`, `BlogController`; ispis u `resources/views/app.blade.php` (`SEOMeta::generate()`); postavke `config/seotools.php` |
  | `spatie/schema-org` ^4.0 | JSON-LD: `WebSite`, `ProfilePage`/`Person`, `Blog`, `BlogPosting`, `CollectionPage`, `BreadcrumbList`, `SearchAction` | `WelcomeController`, `BlogController` |
  | `spatie/laravel-sitemap` ^8.1 | `sitemap.xml` obje domene | `SitemapController` (portfolio, `routes/web.php`), `BlogController@sitemap` (blog, `routes/blog.php`); `config/sitemap.php` |
  | `config/seo.php` | Google Analytics ID (`VITE_GA_MEASUREMENT_ID`) i `sameAs` društvene mreže u `Person` schemi | `app.blade.php`, oba kontrolera |
  | Google Search Console verifikacija | `GOOGLE_SITE_VERIFICATION` je popunjen; meta oznaka je na portfoliju i blogu | `config/seotools.php` → `webmaster_tags` |
  | Bing Webmaster verifikacija | **`BING_SITE_VERIFICATION` je prazan**, pa se oznaka ne ispisuje | isto |
  | Google Analytics 4 | `gtag.js` učitan na portfoliju i blogu | `app.blade.php` |

- **Podaci iz Search Consolea i GA4** (pozicije, upiti, klikovi, posjeti)
  postoje na tvojim Google računima, ali **ovaj pregled ih nije koristio**;
  pregled je rađen nad živom stranicom, sitemapovima i bazom. Tablica
  ključnih riječi u točki 5 zato je procjena, ne izmjereni podaci; s izvozom
  iz Search Consolea (Performance → upiti i stranice) može se zamijeniti
  stvarnim brojkama.
- **Konkurencija nije uspoređivana** (rangiranja i backlinkovi drugih
  stranica).
- **Brzina stranice (Lighthouse / Core Web Vitals) nije mjerena**; procjena
  se oslanja na veličine datoteka i zaglavlja keširanja.

---

## 0.1 Prethodni SEO zahvati (na njih se ovaj pregled nastavlja)

| Dokument | Što je riješeno |
|---|---|
| [seo-tools.md](seo-tools.md) (04/2026) | Uvođenje paketa: `spatie/laravel-sitemap`, `spatie/schema-org`, `artesaos/seotools`, `spatie/laravel-honeypot`, GA4 (`G-TJEYNEHL3P`), Search Console i Bing verifikacija preko `.env`. **Dijelom zastario:** opisuje meta oznake u React `<Head>` i stanje bez SSR-a; od 31.08. meta ispisuje `SEOMeta` u `app.blade.php`, a SSR radi. |
| [2026-08-31-seo-audit-refactor.md](2026-08-31-seo-audit-refactor.md) | Inertia SSR (crawler prije nije vidio sadržaj), sesijski kolačić u shared cacheu, `robots.txt` i sitemap po hostu (`RobotsController`), `og:type` po stranici, canonical paginacije nosi broj stranice (**namjerno bez `noindex`**), `env()` → `config/seo.php`, uklonjeni duplirani meta tagovi |
| [fixes/2026-10-26-seo-schema-www.md](fixes/2026-10-26-seo-schema-www.md) | `www` → apex 301 u root `.htaccess`, `og:site_name`, blog `WebSite` schema, `BreadcrumbList`, `CollectionPage` na tagovima, `Person.image`, dupli `<title>`. Bitno: **statičke datoteke nginx servira izravno**, mimo Apachea i `.htaccess`. Namjerno bez `Organization` schema. |
| [2026-12-10-seo-kanonski-duplikati.md](2026-12-10-seo-kanonski-duplikati.md) | Povod: Search Console mail („Druga stranica s odgovarajućom kanonskom oznakom”). Redirect kose crte na `/public/...`, `?page=1` → 301, paginacija bez `withQueryString()`, `www.blog` → 301 |

Ovaj pregled **ne ponavlja** te zahvate; tehnička tablica u točki 3 samo
potvrđuje da su i danas ispravni.

### Otvoreno iz prijašnjih dokumenata (još nije riješeno)

| Izvor | Stavka |
|---|---|
| 31.08., 7.1 | `Post` nema `published_at` ni status: svaki spremljeni post je odmah javan i u sitemapu (nema draftova) |
| 31.08., 7.3 | CV PDF-ovi na `/docs/*` mogu biti indeksirani (od 17.12. linkani su sa stranice, pa će ih Google sigurno naći) |
| 10.12., točka 5 | `docs/laravel-najbolje-prakse.pdf` i `.md` serviraju se na oba hosta bez canonicala |
| 10.12., točka 5 | ~~`/login` i `/forgot-password` vraćaju `200` s `robots: all`~~ **Riješeno 18.12.:** sve Fortify stranice (`login`, `forgot-password`, `reset-password`, `verify-email`, `two-factor-challenge`, `confirm-password`) imaju `noindex, nofollow` (`FortifyServiceProvider::renderAuthPage()`); iz `robots.txt` maknuti `Disallow` za te putanje da crawler može vidjeti `noindex`, ostao je samo `/dashboard` |
| 10.12., točka 5 | ~~`/register`, `/sitemap`, `/contact` (GET) preusmjeravaju s `302`~~ **Riješeno 18.12.:** sva tri vraćaju `301` (`routes/web.php`: `Route::permanentRedirect`, `redirect(..., 301)`) |
| 10.12., točka 6 | U Search Consoleu kliknuti **Potvrdi ispravak** za izvješće kanonskih duplikata (ako još nije) |

---

## 1. Sažetak

Tehnička osnova je dobra: HTTPS i preusmjeravanja, canonical na svim
stranicama, sitemapi, `robots.txt`, jedan `h1` po stranici, `alt` na svim
slikama i bogata schema (`Person`, `ProfilePage`, `BlogPosting` s autorom
povezanim na portfolio, `BreadcrumbList`, `CollectionPage`, `SearchAction`).

Najveći učinak imale bi tri stvari:

1. **Keširanje** slika i build datoteka (trenutno ga nema).
2. **Hub stranice za serije postova** (pet tematskih cjelina, „topic
   clusters”).
3. **Sređivanje tagova i naslova postova.**

**Ocjena:** dobra osnova; posla ima u strukturi sadržaja, ne u temeljima.

---

## 2. Zatečeno stanje (brojke)

| Što | Vrijednost |
|---|---|
| Postova na blogu | 47 (08/2026: 1, 10/2026: 17, 11/2026: 10, 12/2026: 19) |
| Tagova | 53, od toga **24 s jednim postom**, 0 praznih |
| Blog sitemap | 101 URL: početna, 47 postova, 53 taga |
| Portfolio sitemap | 1 URL (samo početna) |
| Postovi bez covera | 0 |
| Prosječna duljina posta | oko 500 riječi (`str_word_count` nad tekstom bez HTML-a; kod u blokovima djelomično se ne broji) |
| Najkraći postovi | 168–255 riječi (interview serija, OPcache, Reverb, IPv6) |
| `meta_title` upisan | 29 od 47 postova |
| `meta_description` upisan | 34 od 47 postova |
| Efektivni `<title>` > 60 znakova | **26 od 47** (najdulji 93) |
| Efektivni opis > 160 znakova | 1 od 47 |
| Slike projekata | 47–130 KB (JPG) |
| Cover slike | prosjek 53 KB (PNG) |

Najčešći tagovi: Laravel 34, PHP 15, laravel-rust 13, laravel-go 11,
Interview 8, Eloquent 7, Clean Code 7, Architecture 7, rust 7,
Performance 6, Networking 5, go 5.

Tagovi s jednim postom: SOLID, OOP, SQL, REST, API, Security, Career, HTTP,
IPv4, IPv6, TCP/IP, Monitoring, FCGI, octane, websockets, queues,
authentication, fortify, spatie, permissions, systemd, virtualmin, apache,
symfony.

---

## 3. Tehnički SEO

| Provjera | Status | Detalji |
|---|---|---|
| HTTPS i preusmjeravanja | ✅ | `http://` i `https://www.` → 301 na `https://marijankopcic.from.hr/`; `http://blog…` → 301 na `https://blog…` |
| `robots.txt` | ✅ | Obje domene: zabranjeni login, register, reset, dashboard; navedena putanja sitemapa |
| Sitemap | ✅ | Postoji na obje domene, ispravan XML; prijavljen u Search Consoleu |
| Canonical | ✅ | Na svim stranicama; `?page=2` ima vlastiti canonical |
| `robots` meta | ✅ | `all` na javnim stranicama; `/search` ima `noindex, follow` (zahvat od 17.12.) |
| Schema (JSON-LD) | ✅ | Portfolio: `WebSite`, `ProfilePage` s `Person` (`knowsAbout`, `image`). Blog: `WebSite` + `Blog`; post: `BlogPosting` (`headline`, `description`, `image`, `datePublished`, `dateModified`, `author` → `#person` na portfoliju) + `BreadcrumbList`; tag: `CollectionPage` + `BreadcrumbList` |
| Open Graph / Twitter | ✅ | `og:image` po postu (cover), `summary_large_image` |
| `lang` | ✅ | `en` na svim stranicama |
| 404 | ✅ | Nepostojeće stranice vraćaju pravi 404 |
| Kompresija | ⚠️ | HTML je gzip (dobro), ali i JPG/PNG se gzipaju, što ne donosi ništa i troši CPU; i to je nginx postavka |
| **Keširanje** | ❌ | `/build/assets/*` (imena s hashom), `/images/*` i `/storage/posts/covers/*` **nemaju `Cache-Control` ni `Expires`**, samo `ETag`/`Last-Modified`. Svaki ponovni posjet ponovno provjerava svaku datoteku. Te datoteke servira **nginx izravno** (vidi 26.10.), pa se ovo rješava u nginx vhostu (`/etc/nginx/conf.d/vhosts/…`, root / CWP), **ne** u `.htaccess`. |
| RSS / Atom feed | ❌ | `/feed`, `/rss`, `/feed.xml` vraćaju 404 |
| Sitemap `lastmod` | ⚠️ | Početna bloga dobiva trenutno vrijeme pri svakom zahtjevu (lažni signal promjene); tag URL-ovi nemaju `lastmod` |
| Bing Webmaster verifikacija | ⚠️ | `BING_SITE_VERIFICATION` u `.env` je prazan; paket je spreman, samo treba upisati kod iz Bing Webmaster Toolsa |
| og-image portfolija | ⚠️ | Prema [planu poboljšanja](portfolio-ispravke-i-poboljsanja.md) (faza 3) na `og-image.jpg` i dalje piše „Lead Full-Stack Developer, 10+ years”, a stranica kaže „Senior …, 15+ years in IT” |
| Formati slika | ⚠️ | JPG/PNG; WebP (ili AVIF) bi uštedio otprilike 30 % |
| Mobilni prikaz | ✅ | Responzivno, provjereno u pregledniku 17.12. (UX paketi 2–4) |
| Brzina (LCP, INP, CLS) | — | Nije mjereno; slike imaju `width`/`height` ili omjer i `loading="lazy"` ispod prvog ekrana |

---

## 4. On-page problemi

| Stranica | Problem | Ozbiljnost | Prijedlog |
|---|---|---|---|
| 26 od 47 postova | `<title>` dulji od 60 znakova (do 93); Google ga reže. Primjer: „Senior Backend Interview: Laravel — the Container, Middleware, Eloquent and the Service Layer” | Visoka | Upisati `meta_title` do ~60 znakova, ključna riječ na početku, bez „\| Blog \| …” sufiksa ako ne stane |
| Početna bloga | `<title>` „Blog \| Marijan Kopčić” (21 znak) nema ključnu riječ; opis 112 znakova | Visoka | Npr. „Laravel, PHP & DevOps Blog \| Marijan Kopčić”; opis do ~155 znakova s temama (Laravel, PHP-FPM, Nginx, Linux serveri, intervjui) |
| Straničenje bloga (`?page=2…`) | Isti `<title>` i opis kao prva stranica → duplikati | Srednja | Dodati „– Page N” u title i opis |
| 24 tag stranice | Tag s jednim postom je tanka stranica, gotovo kopija posta; opis je generički („Posts tagged X — Laravel, DevOps and cloud engineering notes.”, 67 znakova) | Srednja | `noindex, follow` za tagove s < 2 posta i izbaciti ih iz sitemapa; za velike tagove (Laravel, PHP, Interview…) kratak vlastiti uvod i opis |
| Tagovi općenito | Nedosljedni nazivi i duplikati po značenju: `Laravel` / `laravel-rust`, `go` / `laravel-go`, `rust`, `octane` (mala slova) uz `Eloquent` (velika); `API` i `REST` odvojeno | Srednja | Jedna shema naziva, spojiti duplikate; MCP alat da preferira postojeće tagove |
| 12 postova | `meta_description` prazan, a excerpt dulji od 160 znakova (do 229) | Niska | Nakon pada na excerpt samo 1 post stvarno prelazi 160; može ostati, ili upisati `meta_description` |
| Najkraći postovi | 168–255 riječi | Niska | Proširiti one koji ciljaju pretrage (OPcache, Reverb); interview serija je namjerno kratka |
| Interni linkovi u postu | Post ima ~4 linka na druge postove (prethodni/sljedeći, „Keep reading”) | Niska | Linkovi u samom tekstu prema srodnim postovima i budućim hub stranicama |

Portfolio: `<title>` 61 znak, opis 158 znakova, jedan `h1`, 7 `h2`, sve
slike s `alt` — bez problema.

---

## 5. Ključne riječi (procjena bez alata)

| Ključna riječ | Težina (procjena) | Prilika | Namjera | Sadržaj |
|---|---|---|---|---|
| php-fpm pm.max_children calculation | lagana–srednja | visoka | informativna | postoji („PHP-FPM Processes…”), pojačati naslov i interne linkove |
| laravel opcache settings production | lagana | visoka | informativna | postoji (216 riječi), proširiti |
| laravel reverb production supervisor / systemd | lagana | visoka | informativna | postoji (242 riječi), proširiti |
| mod_php vs php-fpm | lagana–srednja | srednja | informativna | postoji |
| apache vs nginx laravel | srednja | srednja | informativna / komercijalna | postoji |
| senior laravel / backend interview questions | srednja | visoka | informativna | 8 postova; nedostaje **hub stranica** serije |
| laravel vs symfony performance | srednja | srednja | komercijalna | postoji (novi post od 17.12.) |
| ipv4 subnetting explained / cheat sheet | srednja | srednja | informativna | postoji; hub „Network Fundamentals” |
| laravel n+1 eager loading | teška | srednja | informativna | postoji; jaka konkurencija (dokumentacija, Laracasts) |
| laravel service classes / fat models skinny controllers | srednja | srednja | informativna | postoji (best practices serija) |
| hire senior laravel developer remote / croatia | srednja | visoka za portfolio | transakcijska | **nedostaje** na portfoliju (samo početna) |

Za stvarne brojke (upiti, pozicije, klikovi) treba izvoz iz Google Search
Consolea, koji je za stranicu već verificiran; s njim se ova tablica ponavlja.

---

## 6. Praznine u sadržaju

| Tema | Zašto | Format | Prioritet | Posao |
|---|---|---|---|---|
| **Hub stranice serija**: Laravel PHP / Go / Rust, Senior Backend Interview, Network Fundamentals, PHP-FPM / OPcache / Nginx, Laravel best practices | Serije su najjača imovina bloga, a sada ih povezuju samo tagovi i prethodni/sljedeći post. Hub s uvodom, svim dijelovima redom i schemom `ItemList` je pravi topic cluster i cilj za pretrage tipa „laravel interview questions” | Stranica po seriji, npr. `/series/senior-backend-interview` | Visok | Pola dana (uz model/oznaku serije u bazi i MCP alatu) |
| **Stranice projekata na portfoliju** | Portfolio ima jedan URL; zasebne stranice (npr. `/projects/wdr-cloud-platform`) mogu rangirati na „Laravel multi-tenant SaaS” i primati linkove s bloga | Studija slučaja po projektu | Srednji | Više dana |
| **RSS / Atom feed** | Tehnički blog bez feeda gubi čitatelje i agregatore (Laravel News, daily.dev) | `/feed` (Atom) + `<link rel="alternate">` | Srednji | 1–2 sata |
| Proširenje kratkih postova s potencijalom | OPcache, Reverb i IPv6 su pretraživane teme, a postovi imaju ~200–250 riječi | Dopuna postojećih | Nizak–srednji | Sat po postu |

---

## 7. Plan po prioritetu

### Brzi popravci (ovaj tjedan)

| # | Što | Učinak | Posao | Napomena |
|---|---|---|---|---|
| 1 | `Cache-Control` u **nginx vhostu** obje domene: `/build/assets/*` godinu dana + `immutable`; slike i coveri 30 dana | Visok | ~30 min | Traži root / CWP (nginx servira statiku izravno, `.htaccess` tu ne djeluje). Build datoteke imaju hash u imenu, pa je dugo keširanje sigurno |
| 2 | Isključiti gzip za JPG/PNG/WebP (nginx `gzip_types`) | Nizak | ~10 min | Ide uz točku 1, isto root / CWP |
| 3 | Naslov i opis početne stranice bloga; „Page N” na straničenju | Srednji | ~30 min | Nadovezuje se na canonical po stranici iz 31.08. (canonical je već ispravan, fali samo različit title/opis) |
| 4 | `noindex, follow` i izbacivanje iz sitemapa za tagove s jednim postom | Srednji | ~1 h | 24 taga. **Traži odluku:** 31.08. je za paginaciju namjerno izbjegnut `noindex`; ovo bi bio prvi `noindex` na javnim listama |
| 5 | `meta_title` do 60 znakova za 26 postova | Visok | 1–2 h | Tekst mora odobriti korisnik: postovi idu uživo odmah (MCP ili jedna naredba) |
| 6 | Novi `og-image.jpg` s „Senior … 15+ years” | Srednji | ovisno o slici | Sliku daje korisnik ili se generira |
| 7 | Sitemap: stvarni `lastmod` za početnu bloga (zadnji post) i za tagove | Nizak | ~30 min | |

### Strateška ulaganja (ovaj kvartal)

| # | Što | Učinak | Posao | Ovisi o |
|---|---|---|---|---|
| 1 | Hub stranice serija s `ItemList` schemom i linkovima iz svakog dijela | Visok | pola dana – dan | Oznaka serije na postu (model + MCP alat) |
| 2 | Sređivanje tagova (spajanje, preimenovanje, 301 sa starih tag URL-ova) + pravilo u MCP alatu | Srednji | pola dana | Odluka o shemi naziva |
| 3 | RSS/Atom feed + prijava na Laravel News i daily.dev | Srednji | 1–2 h + prijave | |
| 4 | Stranice projekata na portfoliju | Srednji | više dana | Sadržaj studija slučaja |
| 5 | WebP/AVIF za slike projekata i covere | Nizak–srednji | pola dana | |
| 6 | Izvoz iz Google Search Consolea (upiti i stranice), pa ponoviti dio s ključnim riječima sa stvarnim brojkama | — | izvoz | Korisnik |

---

## 8. Mogući nastavci

- Prijedlozi `meta_title` naslova za 26 postova (za odobrenje prije objave).
- Sažeci i struktura hub stranica serija.
- Kalendar sadržaja prema prazninama iz točke 6.
- Usporedba s konkurencijom (web pretragom ili nakon spajanja SEO alata).
