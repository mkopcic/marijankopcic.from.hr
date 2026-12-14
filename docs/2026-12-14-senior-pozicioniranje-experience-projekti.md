# Portfolio i blog: Senior pozicioniranje, Experience, novi projekti, AI fraze i SEO

**Datum:** 14.12.2026.
**Projekt:** `/home/marijan/public_html` (repo `github.com/mkopcic/react-intertia-laravel`), branch `marijankopcic.from.hr`
**Domene:** `marijankopcic.from.hr` (portfolio), `blog.marijankopcic.from.hr` (blog, ista aplikacija)
**Povod:** lista izmjena teksta i pozicioniranja (Lead → Senior), prazna Experience sekcija,
`Apache22` na blogu, dodavanje aplikacija `app.md-solutions.hr` i `gume.md-solutions.hr`.

Status: na serveru i živo, commitano u `cbde95e`, **nije pushano**.

---

## 1. Pozicioniranje: Lead → Senior

| Što | Bilo | Sada | Gdje |
|---|---|---|---|
| Title (+ OG, Twitter) | Lead Laravel & Backend Engineer, DevOps | Senior Laravel & Full-Stack Engineer, DevOps | `app/Http/Controllers/WelcomeController.php` |
| Meta description (+ OG, Twitter) | Lead … with 15+ years in production … (186 zn.) | Senior … 15+ years in IT and 10+ in software development … (158 zn.) | `WelcomeController.php` |
| JSON-LD `jobTitle` i `description` | Lead Laravel & Backend Engineer | Senior Laravel & Full-Stack Engineer | `WelcomeController.php` |
| Hero naslov | Lead Laravel & Backend Engineer | Senior Laravel & Full-Stack Engineer | `resources/js/components/welcome/hero-section.tsx` |
| Hero oznaka | Open to Lead Roles & Projects | Open to Senior Roles & Projects | `hero-section.tsx` |
| Hero uvod | 15+ years of taking ownership … | 15+ years in IT and 10+ in software development … | `hero-section.tsx` |
| Footer | Lead Laravel & Backend Engineer | Senior Laravel & Full-Stack Engineer | `resources/js/pages/welcome.tsx` |
| Kontakt | lead Laravel / backend engineer | senior Laravel / full-stack engineer | `resources/js/components/welcome/contact-section.tsx` |
| Blog autorski blok | Lead Laravel & Backend Engineer | Senior Laravel & Full-Stack Engineer | `resources/js/layouts/blog-layout.tsx`, `resources/js/pages/blog/show.tsx` |
| Blog meta description | … from 15+ years of building production systems | … from 15+ years in IT, 10+ in software development | `app/Http/Controllers/BlogController.php` |

Podnaslov u heroju „Production Engineering & DevOps” je ostao.

## 2. Statistika (About)

`resources/js/components/welcome/about-section.tsx`

- `20+ Live Apps` → `20+ Apps in production`
- `15+ Years` → `15+ Years in IT`
- `15+ Servers` ostaje.

## 3. Experience sekcija

Navigacija je vodila na `#experience`, a taj id je imala sekcija Core Competencies, pa radnih pozicija nije bilo.

- Nova komponenta: `resources/js/components/welcome/experience-section.tsx`, timeline s 8 pozicija
  iz `docs/CV_Marijan_Kopcic_2026_EN.pdf`:
  Mellon (Lead Full-Stack & DevOps, 02/2025 –; CTO 04/2021 – 02/2025), Future Vision,
  Optima Telekom, Smart Touch, Welove-IT, OG Consultancy, Optima Telekom / Optima Direct.
- Ubačena u `welcome.tsx` odmah iza Featured projects.
- `id="experience"` je na novoj sekciji, a Core Competencies (`tech-stack-bento.tsx`) sada ima `id="skills"`.

Pozicije su upisane u komponentu. Kad se CV promijeni, treba ručno ažurirati i nju.

## 4. Novi projekti

`resources/js/components/welcome/featured-projects.tsx`, projekti 04 i 05, isti raspored kao postojeći.

| # | Projekt | URL | Opis | Značke |
|---|---|---|---|---|
| 04 | Moji Računi | https://app.md-solutions.hr/ | fakturiranje za paušalne obrtnike, knjiga prometa, ponude, FINA e-Račun B2B | Laravel, Livewire, FINA e-Invoice |
| 05 | Vulko radionica | https://gume.md-solutions.hr/ | termini po trajanju usluge, radna mjesta, hotel za gume, radni nalozi, mjerenja | Laravel, PWA, RBAC |

- Slike: `public/images/projects/moji-racuni.jpg`, `public/images/projects/vulko-radionica.jpg`
  (1200×675, kao postojeće). To su screenshotovi naslovnica, napravljeni headless Chromiumom
  iz Playwright cachea i pretvoreni ImageMagickom.
- Stack je provjeren iz HTML-a i cookieja: obje su Laravel, Moji Računi koristi Livewire.
  Za Vulko frontend nije potvrđen, pa značke **PWA i RBAC treba provjeriti**.

## 5. AI fraze → jednostavniji tekst

| Bilo | Sada | Gdje |
|---|---|---|
| I don't just write code; I design systems that endure. Over the last 15 years … | 15+ years in IT and 10+ in software development have taught me … | `about-section.tsx` |
| Built to Last (oznaka) | uklonjeno, ostala je samo linija | `about-section.tsx` |
| Architectural Integrity. (H2) | About me. | `about-section.tsx` |
| My philosophy centers on … / I leverage Laravel's elegant patterns … | I focus on … / I use Laravel's conventions to solve business problems without piling up technical debt. | `about-section.tsx` |
| One engineer across the whole production path: application → … | Application, data, runtime, infrastructure, deployment and monitoring. | `tech-stack-bento.tsx` |
| Featured Architecture / A selection of production-grade systems … | Selected Projects / Applications I built and run in production. | `featured-projects.tsx` |
| End-to-end ownership / From the first line of code to the pager. | What I cover / From code to production monitoring. | `hero-section.tsx` |
| Built in the Open. | Open Source. | `open-source-section.tsx` |
| … Real code, not toy examples. | uklonjeno | `open-source-section.tsx` |
| Let's Build Together | Get in Touch | `contact-section.tsx` |
| Notes from the build. (H2 portfolio) | Latest posts. | `latest-posts-section.tsx` |
| Notes from the build. (H1 bloga) | Laravel & DevOps blog. | `resources/js/pages/blog/index.tsx` |
| … what I learn shipping and running production systems. | … from building and running production systems. | `blog/index.tsx` |

## 6. Blog: `Apache22`

`resources/js/components/blog/tag-filter.tsx`. Broj postova je bio u zasebnom `<span>` s `ml-2`.
Na ekranu je razmak postojao, ali u tekstu stranice (crawleri, snippeti, čitači zaslona) pisalo je
`Apache22`. Sada je `Apache2 (2)`: pravi razmak i broj u zagradi.

## 7. SEO provjera (uživo, nakon zahvata)

| Provjera | Portfolio | Blog |
|---|---|---|
| Title | 61 zn., Senior Laravel & Full-Stack Engineer | Blog \| Marijan Kopčić |
| Meta description | 158 zn. (prije 186, Google je rezao) | 112 zn. |
| OG/Twitter description = meta | da | da |
| Canonical | `https://marijankopcic.from.hr` | `https://blog.marijankopcic.from.hr` |
| Broj H1 | 1 | 1 |
| H1 tekst | „Marijan Kopčić Senior Laravel & Full-Stack Engineer Production Engineering & DevOps” (dodani `{' '}` između spanova, prije se spajalo u „KopčićSenior”) | „Laravel & DevOps blog.” |
| Slike bez alt | 0 od 5 | n/a |
| JSON-LD validan | da | da |

## 8. Build i deploy

- `vite build` i `vite build --ssr`. Lokalni `node_modules/.bin/*` nisu izvršni, zato se pokreće
  preko `node node_modules/vite/bin/vite.js …`.
- SSR proces ponovno pokreće cron kad se promijeni md5 od `bootstrap/ssr/ssr.js`
  (uspoređuje se sa `storage/app/ssr-bundle.md5`), obično unutar minute. Dok se to ne dogodi,
  tijelo stranice dolazi sa starog SSR-a, a title i meta (PHP) su odmah novi.
- PHP promjene (meta description) mogu kasniti nekoliko sekundi zbog OPcachea na PHP-FPM-u.
- Pint: `php84 vendor/bin/pint --dirty --format agent` je prošao.

## 9. Commit

`cbde95e` na `marijankopcic.from.hr`. Uz ove izmjene u commitu su i ranije necommitane stvari
iz `docs/2026-12-10-seo-kanonski-duplikati.md`: redirecti u `.htaccess` i `public/.htaccess`
te paginacija i canonical u `BlogController.php`. Uključeni su i ažurirani CV PDF-ovi te nove Infra verzije.

## 10. Otvoreno

- Provjeriti značke za Vulko radionicu (PWA, RBAC).
- Push grane.
- Ako se repo preimenuje (`react-intertia-laravel`, „intertia” je tipfeler), ažurirati link u
  `resources/js/components/welcome/open-source-section.tsx`.
