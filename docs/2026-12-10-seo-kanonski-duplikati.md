# SEO: „Druga stranica s odgovarajućom kanonskom oznakom” — uzrok i popravak

**Datum:** 10.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Domene:** `marijankopcic.from.hr` (portfolio), `blog.marijankopcic.from.hr` (blog, ista aplikacija)
**Povod:** Search Console mail od 10.12.2026. — novi razlog neindeksiranja na
`blog.marijankopcic.from.hr`: *Druga stranica s odgovarajućom kanonskom oznakom*
(*Alternate page with proper canonical tag*).

Status: promjene su na serveru i rade uživo; **nisu commitane**.

---

## 1. Zatečeno stanje

Provjereno prije zahvata, uživo s Googlebot user-agentom:

| Što | Stanje |
|---|---|
| Sitemap bloga (59 URL-ova) | svi `200`, canonical = vlastiti URL |
| Sitemap portfolija | samo `/`, `200`, canonical ispravan |
| `robots.txt` (oba hosta) | ispravan, svaki pokazuje na svoj sitemap |
| `http` → `https`, `www` → apex | `301`, ispravno |
| Stari hrvatski slugovi bloga | `301` na engleske, ispravno |

Kanonske oznake u kodu (`BlogController`, `WelcomeController`) su ispravne.
Problem su bili URL-ovi **izvan sitemapa** koje Google pronalazi, a čiji
canonical pokazuje na drugi URL.

## 2. Uzroci

### 2.1 Redirect kose crte vodio na `/public/...` (obje domene)

```
blog…/apache2-or-nginx-for-laravel/ → 301 → blog…/public/apache2-or-nginx-for-laravel (200)
marijankopcic.from.hr/login/        → 301 → marijankopcic.from.hr/public/login        (200)
```

DocumentRoot je korijen projekta; korijenski `.htaccess` interno prepisuje
svaki zahtjev u `public/`. Laravelovo pravilo za kosu crtu u
`public/.htaccess` čitalo je `REQUEST_URI`, koji tada već sadrži `/public`,
pa je redirect slao na `/public/...`. Ta stranica vraća `200` s canonicalom na
čisti URL — točno ono što Search Console prijavljuje. Iz istog razloga cijeli
prefiks `/public/...` bio je dostupan kao duplikat.

### 2.2 Paginacija je linkala na `?page=1` (blog)

Gumbi „1” / „Previous” i `<link rel="prev">` na 2. stranici vodili su na
`blog…/?page=1` i `/tags/{tag}?page=1`, čiji je canonical osnovni URL bez
`?page=1`. Uz to je `withQueryString()` prenosio svaki parametar (npr.
`utm_*`) u sve linkove paginacije.

### 2.3 `www.blog.marijankopcic.from.hr` servirao portfolio

Host ima DNS zapis i važeći certifikat, a vraćao je `200` s naslovnicom
portfolija (canonical na apex).

## 3. Promjene

| Datoteka | Promjena |
|---|---|
| `public/.htaccess` | Novo pravilo: `/public/...` → `301` na čisti URL. Pravilo za kosu crtu sada čita putanju iz `THE_REQUEST` (originalni zahtjev) umjesto iz `REQUEST_URI`. |
| `.htaccess` | `www.blog.marijankopcic.from.hr` → `301` na `blog.marijankopcic.from.hr`. |
| `app/Http/Controllers/BlogController.php` | Paginacija se gradi na canonical URL-u (`withPath()`), bez `withQueryString()`. Stranica 1 linka se osnovnim URL-om (`pageUrl()`, `paginationProps()`), isto za `rel="prev"`. `?page=1` na indexu i tagovima → `301` na osnovni URL (`isExplicitFirstPage()`). |

Pravila za `/public` u `public/.htaccess` moraju ostati u tom fileu: za
zahtjeve na `/public/...` Apache primjenjuje samo `public/.htaccess`
(rewrite pravila roditeljskog direktorija se ne nasljeđuju).

Pint: prolazi. Testovi nisu pisani.

## 4. Provjera nakon zahvata (uživo)

| Zahtjev | Rezultat |
|---|---|
| `blog…/apache2-or-nginx-for-laravel/` | `301` → `/apache2-or-nginx-for-laravel` |
| `blog…/tags/laravel/?page=2` | `301` → `/tags/laravel?page=2` |
| `marijankopcic.from.hr/login/` | `301` → `/login` |
| `blog…/public/apache2-or-nginx-for-laravel` | `301` → `/apache2-or-nginx-for-laravel` |
| `marijankopcic.from.hr/public/login/` | `301` → `/login` |
| `www.blog.marijankopcic.from.hr/tags/php` | `301` → `blog…/tags/php` |
| `blog…/?page=1`, `blog…/tags/laravel?page=1` | `301` → osnovni URL |
| `blog…/?page=2` | `200`, canonical `?page=2`, `rel="prev"` = osnovni URL |
| Obične stranice, `/build/*`, `favicon.svg` | `200` |
| Nepostojeće stranice | `404` |

U HTML-u stranica bloga više nema nijednog linka na `?page=1`.

## 5. Glavna domena `marijankopcic.from.hr`

Bug iz 2.1 pogađao je i glavnu domenu i popravljen je istim zahvatom. Ostalo
je uredno: `lang="en"`, canonical i `og:url` = `https://marijankopcic.from.hr`,
`robots` = `all`, sitemap i `robots.txt` ispravni, nepostojeće stranice `404`,
varijante s parametrima (`?ref=…`) i `/index.php` imaju canonical na
naslovnicu.

Uočeno, nije mijenjano:

- `docs/laravel-najbolje-prakse.pdf` i `.md` serviraju se na **oba** hosta,
  bez canonicala (HTTP `Link` header). Blog linka svoju verziju; apex verzija
  nije linkana sa stranica, ali ako je Google nađe, može je prijaviti kao
  duplikat bez kanonske oznake.
- `/login` i `/forgot-password` vraćaju `200` s `robots: all`; zaštićeni su
  samo s `Disallow` u `robots.txt`.
- `/register`, `/sitemap`, `/contact` (GET) preusmjeravaju s `302`, ne `301`.
  Ne utječe na indeksiranje.

> **18.12.2026.:** zadnje dvije stavke su riješene. Auth stranice imaju
> `noindex, nofollow` i više nisu u `Disallow` (crawler mora moći dohvatiti
> stranicu da bi vidio `noindex`); `/register`, `/sitemap` i `/contact` (GET)
> vraćaju `301`. Detalji u
> [2026-12-18-seo-pregled-portfolija-i-bloga.md](2026-12-18-seo-pregled-portfolija-i-bloga.md), točka 0.1.

## 6. Sljedeći korak

U Search Consoleu (blog property) u izvješću *Druga stranica s odgovarajućom
kanonskom oznakom* kliknuti **Potvrdi ispravak**. URL-ovi s parametrima za
praćenje (`utm_*`, `fbclid`) mogu i dalje stajati u tom izvješću — to je
očekivano i ne traži akciju.
