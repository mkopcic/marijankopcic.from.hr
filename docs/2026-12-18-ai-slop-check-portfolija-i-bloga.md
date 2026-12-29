# AI slop check portfolija i bloga — nalazi

**Datum:** 18.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranice:** `https://marijankopcic.from.hr` (portfolio), `https://blog.marijankopcic.from.hr` (blog)
**Status:** samo provjera. **U kodu ništa nije mijenjano.** Nalazi čekaju odluku.

---

## 0. Kako je provjera napravljena

- **Design Slop Cop** (`npx github:AdrianKrebs/design-slop-cop <url>`): pokreće
  pravi preglednik na živoj stranici i traži 14 tipičnih znakova AI dizajna.
  Rezultat je od 0 do 100, manji je bolji. Autor navodi 5–10 % lažno pozitivnih.
- **unslop** (skill, `~/.claude/skills/unslop`): čita kod koji iscrtava stranicu
  i nabraja znakove iz svog popisa (`references/signs.md`) s mjestom u kodu.
  Pokrenut **samo kao audit**, bez izmjena.
- Izvor odabira alata: [daily.dev slop-bench](https://daily.dev/slop-bench/).
  Za Opus 5.5 u Claude Codeu unslop ima najbolji rezultat (5,4; bez skilla 12,5).

## 1. Slop Cop — rezultati

| URL | Rezultat | Znakovi |
|---|---|---|
| `https://marijankopcic.from.hr` | **21/100**, medium slop | Glassmorphism, Stat banner, Headline badge |
| `https://blog.marijankopcic.from.hr` | 7/100, low slop | Hero font mix |
| `…/is-php-the-bottleneck-symfony-vs-laravel-rust` (objava) | 0/100 | — |
| `…/search` | 0/100 | — |

Čisto na svim stranicama: Templated font, Vibe purple, Gradients, Accent stripe,
Colored glow, Emoji nav, Centered + Inter, Perma dark, 1·2·3 steps, FAQ.

## 2. Portfolio (glavni app) — unslop audit

**Ocjena:** lagani slop. Stranica je dizajnirana, ostalo je desetak znakova.
Po unslopu to je "polish mode": popraviti samo nađeno, zadržati boje, font i raspored.

| # | Znak | Gdje |
|---|---|---|
| 1 | Pill-bedž iznad naslova, VELIKA slova s `tracking-widest`, pulsirajuća točka | `resources/js/components/welcome/hero-section.tsx:49` |
| 2 | Isti pill-bedž iznad naslova sekcija | `open-source-section.tsx:66`, `latest-posts-section.tsx:36` |
| 3 | Glassmorphism: header `backdrop-blur-xl` + svijetla sjena | `resources/js/pages/welcome.tsx` (header) |
| 4 | Glassmorphism: kartica "What I cover" `backdrop-blur` | `hero-section.tsx:128` |
| 5 | Stat banner 20+ / 15+ / 15+, labele VELIKIM slovima, brojke u dvije boje | `about-section.tsx:30` |
| 6 | Zamućeni blob iza naslova "About me." | `about-section.tsx:6` |
| 7 | Dijagonalni gradijent (plavo → zeleno) iza heroja | `hero-section.tsx:46` |
| 8 | Gradijentna linija (zeleno → plavo → ljubičasto) u kartici | `hero-section.tsx:135` |
| 9 | Naslovi `font-extrabold` (800) s `tracking-tighter` | hero, About, Open Source, Blog sekcija |
| 10 | Tri jednaka gumba u heroju (Get in Touch, Download CV, View Projects) | `hero-section.tsx:68` |
| 11 | Zeleni glow ispod gumba (`shadow-[#06b77f]/20`) | `hero-section.tsx:72`, `contact-section.tsx:134` |
| 12 | `transition-all` + `hover:scale-105` na gumbima | hero, kontakt forma, gumb Dashboard u headeru |
| 13 | `hover:-translate-y-1` na karticama | `open-source-section.tsx:86` |
| 14 | VELIKA slova s raširenim razmakom na karticama projekata | `featured-projects.tsx:138`, `:178` |
| 15 | Pulsirajuća točka koja ne prikazuje ništa živo | `contact-section.tsx:141` |
| 16 | Tri fonta učitana (Manrope 400–800 + Inter) | `welcome.tsx` (`<Head>`) |

**Napomena uz #5:** brojke su stvarne (po tvom podatku), pa ih se ne briše.
Pitanje je samo prikaza: tiše, bez velikih slova, jedna boja.

**Predloženi smjer (unslop "direction"):**
- **Proizvod:** senior Laravel inženjer koji vodi produkcijske sustave od koda do monitoringa; za ljude koji zapošljavaju ili traže suradnika.
- **Karakter:** precizan, smiren, pomalo suh.
- **Svijet:** dežurstvo i dnevnik operacija servera (konzola, runbook, noćna smjena).
- **Moment:** kartica "What I cover" kao pravi prikaz lanca od aplikacije do monitoringa.
- **Potpis:** sitni mono meta-tekst (godine, stack) umjesto bedževa.

## 3. Blog — unslop audit

**Ocjena:** blizu čistog. Slop Cop daje 0–7. Ostaju isti obrasci kao na portfoliju, u manjoj mjeri.

| # | Znak | Gdje |
|---|---|---|
| 1 | Glassmorphism header (`backdrop-blur-xl` + svijetla sjena) | `resources/js/layouts/blog-layout.tsx:75` |
| 2 | `transition-all` + `hover:scale-105` na gumbu | `blog-layout.tsx:114` |
| 3 | Labele VELIKIM slovima s `tracking-widest` | `blog-layout.tsx:196`, `:216`; `pages/blog/index.tsx:45`; `search.tsx:121`; `show.tsx:187`, `:206`, `:220`; `components/blog/table-of-contents.tsx:153`, `:170` |
| 4 | Naslovi `font-extrabold` (800) | `pages/blog/index.tsx:28`, `search.tsx:77`, `show.tsx:91`, `tag.tsx:32` |
| 5 | "Hero font mix" (Manrope naslovi + Inter tekst), po Slop Copu | `blog-layout.tsx:74` i naslovi |
| 6 | `group-hover:scale-105` na slici kartice (700 ms) | `components/blog/post-card.tsx:39` |

Tagovi kao pill (`rounded-full`) na karticama i objavi su uobičajen obrazac za tagove i nisu ubrojeni kao slop.

## 4. Što nije pokriveno

- Slop Cop je pokrenut na četiri URL-a, ne na svim stranicama (npr. `/tag/…`, `/docs/…`).
- Dashboard i administracija (iza prijave) nisu provjereni.
- Mobilni prikaz nije posebno provjeren.

## 5. Izvori

- [slop-bench](https://daily.dev/slop-bench/) (daily.dev)
- [Design Slop Cop](https://github.com/AdrianKrebs/design-slop-cop)
- [unslop](https://github.com/heydamir/unslop), CC BY 4.0
