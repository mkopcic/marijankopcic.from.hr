# My Workshop

Laravel 13 + React 19 + Inertia.js SPA aplikacija.

**Live:** https://marijankopcic.from.hr

## Stack

| Sloj | Tech |
|---|---|
| Backend | Laravel 13, PHP 8.4 |
| Frontend | React 19, TypeScript, Inertia.js v3 |
| Stilovi | Tailwind CSS v4, shadcn/ui |
| Auth | Laravel Fortify (2FA podrška) |
| Routing | Laravel Wayfinder (type-safe routes) |
| Baza | SQLite (dev) |
| Permisije | spatie/laravel-permission |
| Activity log | spatie/laravel-activitylog |
| Backup | spatie/laravel-backup |
| Log Viewer | opcodesio/log-viewer (`/log-viewer`) |
| Debug | barryvdh/laravel-debugbar |
| SEO | artesaos/seotools (meta, OG, Twitter) |
| Schema.org | spatie/schema-org (JSON-LD) |
| Sitemap | spatie/laravel-sitemap |
| Analytics | Google Analytics 4 (`G-TJEYNEHL3P`) |
| MCP | laravel/mcp — objava blog postova iz Claudea (`/mcp/blog`) |
| Isticanje koda | phiki/phiki — na serveru, kod spremanja posta (tema Night Owl) |

## Struktura projekta

```
app/
  Actions/         # Business logika (Fortify, Teams)
  Http/            # Controllers, Middleware, Requests
  Models/          # User, Team, TeamInvitation, Membership
  Policies/        # Autorizacijska pravila
resources/
  js/
    pages/         # Inertia stranice (React)
      auth/        # Login, Register, 2FA...
      settings/    # Profile, Security, Teams
      users/       # CRUD korisnici
    components/    # Dijeljene UI komponente
    routes/        # Wayfinder type-safe route funkcije
database/
  migrations/      # 8 migracija (users, teams, permissions, activity_log...)
  factories/       # Model factories za testiranje
  seeders/
public/
  build/           # Vite build output
```

## Modeli

| Model | Opis |
|---|---|
| `User` | Korisnik, 2FA, team membership |
| `Team` | Tim, owner, članovi, pozivnice |
| `TeamInvitation` | Pozivnica za tim |
| `Membership` | Pivot: user ↔ team s rolom |

## Rute (24 ukupno)

| Prefix | Opis |
|---|---|
| `GET /` | Welcome stranica |
| `POST /login`, `/logout`, `/register` | Autentikacija |
| `GET|POST /settings/profile` | Profil korisnika |
| `GET|PUT /settings/security` | Lozinka, 2FA |
| `GET|POST /settings/teams` | CRUD timovi |
| `GET|POST /{team}/users` | CRUD korisnici unutar tima |
| `GET|POST /{team}/posts` | CRUD blog postova (admin) |
| `POST /mcp/blog` | MCP server za objavu postova, Bearer token — vidi dolje |
| `GET blog.…/search` | Pretraga bloga (FTS5), `noindex` — vidi dolje |
| `GET blog.…/search/suggest` | JSON rezultati za Cmd+K paletu, `throttle:60,1` |

## MCP: objava postova iz Claudea

`POST https://marijankopcic.from.hr/mcp/blog` je MCP server s dva alata:

- `create-post`: odmah objavljuje novi post,
- `update-post`: mijenja postojeći post (traži se po slugu, mijenja samo poslana polja).

Oba primaju `cover_label`, kratku riječ od koje server generira cover
1200×630 u istom stilu kao ručno rađeni coveri. Postovi se pišu na engleskom.
Server je zaštićen Bearer tokenom iz `.env`:

```
BLOG_MCP_TOKEN=          # prazno = endpoint zaključan (401)
BLOG_MCP_AUTHOR_EMAIL=   # korisnik koji se upisuje kao autor
```

| Datoteka | Uloga |
|---|---|
| `routes/ai.php` | registracija servera (učitava se automatski) |
| `app/Mcp/Servers/BlogServer.php` | MCP server |
| `app/Mcp/Tools/CreatePostTool.php` | alat `create-post` |
| `app/Mcp/Tools/UpdatePostTool.php` | alat `update-post` |
| `app/Actions/Posts/GeneratePostCover.php` | generator covera (GD) |
| `resources/fonts/covers/` | Inter Bold i Manrope SemiBold za cover (OFL) |
| `app/Http/Middleware/AuthenticateMcpToken.php` | provjera tokena + autor |

Spajanje Claude Desktopa / Claude Codea, testiranje i rollback:
[docs/2026-11-16-mcp-blog-endpoint.md](docs/2026-11-16-mcp-blog-endpoint.md).

## Pretraga bloga

`https://blog.marijankopcic.from.hr/search` i paleta u headeru bloga
(**Cmd/Ctrl+K** ili **`/`**). Pretražuje naslov, excerpt, tijelo i tagove
preko SQLite FTS5 indeksa `posts_fts`, rangirano s `bm25()`. Indeks drže
triggeri u bazi, pa su pokriveni i postovi iz MCP alata. Nema novih paketa.

| Datoteka | Uloga |
|---|---|
| `database/migrations/2026_12_17_185452_create_posts_fts_table.php` | FTS5 tablica, 6 triggera, početno punjenje |
| `app/Actions/Posts/SearchPosts.php` | upit, rangiranje, isječci |
| `BlogController@search` / `@suggest` | stranica `/search` i JSON za paletu |
| `resources/js/components/blog/search-palette.tsx` | Cmd+K paleta |
| `resources/js/pages/blog/search.tsx` | stranica s rezultatima |

Nove rute na blogu moraju ići iznad `/{post:slug}`, a slug `search` je zauzet.
Detalji, održavanje indeksa i rollback:
[docs/2026-12-17-blog-search.md](docs/2026-12-17-blog-search.md).

## Instalacija

```bash
git clone git@github.com:mkopcic/react-intertia-laravel.git .
cp .env.example .env
touch database/database.sqlite
composer install --ignore-platform-reqs
php artisan key:generate
npm install && npm run build
php artisan migrate
```

## Korisne naredbe

```bash
# Wayfinder - regeneriraj route tipove nakon promjene ruta
php artisan wayfinder:generate

# Ponovno generiraj HTML svih postova (nakon izmjene Post::renderMarkdown:
# Phiki, sidra naslova h2/h3)
php artisan posts:render-html

# Code style
vendor/bin/pint --dirty

# Testovi
php artisan test --compact

# Migracije fresh + seed
php artisan migrate:fresh --seed
```

## Korisni linkovi

| | URL |
|---|---|
| Aplikacija | https://marijankopcic.from.hr |
| Log Viewer | https://marijankopcic.from.hr/log-viewer |
| Sitemap | https://marijankopcic.from.hr/sitemap.xml |
| Google Search Console | https://search.google.com/search-console |
| Google Analytics | https://analytics.google.com |

## SEO & Analytics

| Komponenta | Status | Detalji |
|---|---|---|
| Meta tagovi (server-side) | ✅ | `artesaos/seotools` → `app.blade.php` |
| OpenGraph + Twitter Cards | ✅ | Generirani server-side |
| Google verificiacija | ✅ | DNS TXT + meta tag |
| XML Sitemap | ✅ | `/sitemap.xml`, dodan u Search Console |
| Schema.org JSON-LD | ✅ | Person + WebSite na hostu |
| Google Analytics 4 | ✅ | `G-TJEYNEHL3P`, Enhanced Measurement |
| robots.txt | ✅ | Sitemap naveden |
| Custom error stranice | ✅ | 403, 404, 429, 500, 503 — dark tema |

## Testovi

```bash
php artisan test --compact
# ili
./vendor/bin/pest
```

## Server (produkcija)

- **Server:** Rocky Linux 9, CWP Pro
- **Web:** Nginx + Apache (port 8181) + PHP-FPM 8.3
- **PHP pool:** `/opt/alt/php-fpm83/usr/etc/php-fpm.d/users/marijan.conf`
- **Branch:** `marijankopcic.from.hr`

> Nakon server restarta pokrenuti: `sudo kill -USR2 $(pgrep -f "php-fpm83.*master")`

### Composer na produkciji — obavezno ovim redom

`composer.lock` je za PHP 8.4, a `php` u PATH-u (artisan, SSR cron) je 8.3.
Composer se zato pokreće s `php84`, a autoload se nakon toga **mora**
regenerirati bez provjere PHP verzije. Inače `platform_check.php` sruši
artisan i SSR, a blog vraća 500 (dogodilo se 16.11.2026.).

```bash
php84 /usr/local/bin/composer require <paket>
php84 /usr/local/bin/composer dump-autoload --optimize --ignore-platform-req=php --no-scripts
php artisan --version   # mora raditi
```

## Dokumentacija zahvata

| Dokument | Tema |
|---|---|
| [docs/2026-08-31-inertia-ssr.md](docs/2026-08-31-inertia-ssr.md) | Inertia SSR, cron keepalive |
| [docs/2026-08-31-seo-audit-refactor.md](docs/2026-08-31-seo-audit-refactor.md) | SEO audit |
| [docs/fixes/2026-10-26-seo-schema-www.md](docs/fixes/2026-10-26-seo-schema-www.md) | SEO schema, www |
| [docs/2026-11-16-mcp-blog-endpoint.md](docs/2026-11-16-mcp-blog-endpoint.md) | MCP endpoint za objavu postova |
| [docs/2026-12-17-blog-search.md](docs/2026-12-17-blog-search.md) | Pretraga bloga (FTS5, Cmd+K paleta) |
| [docs/2026-12-17-blog-isticanje-sintakse.md](docs/2026-12-17-blog-isticanje-sintakse.md) | Isticanje sintakse (Phiki) i Copy na blokovima koda |
| [docs/2026-12-17-blog-toc-i-susjedni-postovi.md](docs/2026-12-17-blog-toc-i-susjedni-postovi.md) | Sadržaj posta (TOC), sidra naslova, prethodni/sljedeći post |
| [docs/2026-12-17-portfolio-ux-paket-1.md](docs/2026-12-17-portfolio-ux-paket-1.md) | Portfolio UX: CV linkovi, scroll-spy u meniju, CTA i gumbi |
| [docs/2026-12-17-portfolio-ux-paket-2.md](docs/2026-12-17-portfolio-ux-paket-2.md) | Portfolio UX: niži hero, kartica na mobitelu, fotografija i About iza heroja |
| [docs/2026-12-17-portfolio-ux-paket-3.md](docs/2026-12-17-portfolio-ux-paket-3.md) | Portfolio UX: projekti s ulogom i izazovom, hijerarhija kompetencija, Earlier roles, polje Message |
| [docs/2026-12-17-portfolio-ux-paket-4.md](docs/2026-12-17-portfolio-ux-paket-4.md) | Portfolio UX: reduced motion, mobilni meni (aria, Esc), skip link, focus |
| [docs/2026-12-18-seo-pregled-portfolija-i-bloga.md](docs/2026-12-18-seo-pregled-portfolija-i-bloga.md) | SEO pregled portfolija i bloga: saznanja i prijedlozi (još nije provedeno) |
