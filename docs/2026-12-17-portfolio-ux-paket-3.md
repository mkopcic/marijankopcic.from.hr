# Portfolio UX, paket 3: projekti, kompetencije, iskustvo i forma — što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranica:** `https://marijankopcic.from.hr` (welcome stranica)
**Commit:** `6db6b88` (feat(portfolio): projekti s My role i Challenge, hijerarhija kompetencija, Earlier roles i polje Message)
**Prethodni paketi:** [paket 1](2026-12-17-portfolio-ux-paket-1.md), [paket 2](2026-12-17-portfolio-ux-paket-2.md)
**Plan poboljšanja:** [portfolio-ispravke-i-poboljsanja.md](portfolio-ispravke-i-poboljsanja.md) (točke 11 i 12)

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Projekti | 5 ručno ponovljenih JSX blokova iste veličine; svaki samo opis, badgeovi i link; dug scroll |
| Core Competencies | 6 jednakih kartica bez hijerarhije (točka 11); ikone u šest boja, uključujući crvenu `#ff6b6b` |
| Experience | svih 8 pozicija otvoreno, od 2025. do 2009. |
| Kontakt forma | polje „Project Details” i placeholder samo o projektu, iako pišu i poslodavci |

---

## 2. Odluke i zašto

### 2.1 Projekti: „My role” i „Challenge”, bez izmišljenih metrika

Točka 12 plana traži projekte kao kratke studije slučaja. Opis govori što
aplikacija radi; dodana su dva retka koja govore što je **Marijan** radio i
što je bilo teško. Sav tekst je iz CV-a
(`docs/CV_Marijan_Kopcic_2026_EN.pdf`, sekcija Key Projects), bez novih
brojki i tvrdnji:

| Projekt | My role | Challenge |
|---|---|---|
| WDR Cloud Platform | arhitektura, razvoj i održavanje cijele platforme, CI/CD, monitoring i produkcijska infrastruktura u EU | integracija s klijentovim sustavima, leasing kućom i osiguranjima; prolaz klijentove enterprise sigurnosne i privacy procjene |
| FitApp SAAS | arhitektura i razvoj: subdomain tenancy, background jobovi, event-driven tokovi, API integracije | izolacija podataka svakog klijenta uz složen RBAC, dok se na živu platformu dodaju e-računi, online plaćanje i QR login |
| Housespilot | dizajn platforme i API između aplikacije, edge uređaja i automatizacije, uključujući MCP server za obavijesti na Home Assistantu i MQTT-u | sigurnost, dostupnost i udaljeni pristup za produkcijske IoT instalacije, u novogradnji i adaptacijama |

Prije objave tekst treba pregledati korisnik; ako nešto treba drugačije
reći, mijenja se samo u nizu `FEATURED_PROJECTS`.

### 2.2 Tri velika projekta, dva kompaktna

Pet blokova pune širine činilo je najduži dio stranice. Prva tri su glavni
SaaS projekti i ostaju veliki; Moji Računi i Vulko radionica su manji
proizvodi i sad su dvije kartice u jednom redu (`md:grid-cols-2`).

### 2.3 Podaci u nizu umjesto ponovljenog JSX-a

Projekti su u `FEATURED_PROJECTS` i `MORE_PROJECTS`; komponente
`FeaturedProject` (izmjenični raspored slike lijevo/desno po indeksu) i
`CompactProject` ih iscrtavaju. Broj („01 / …”) računa se iz pozicije.
Novi projekt je jedan objekt u nizu.

### 2.4 Core Competencies: dvije istaknute kartice

Backend Architecture i Production Engineering su jezgra pozicioniranja
(„gradim i vodim produkciju”), pa su velike kartice sa zelenom ikonom u
redu od dva. Ostale četiri su kompaktne, u redu od četiri na desktopu.
Boje ikona su svedene na dvije (zelena za istaknute, `#bdc2ff` za ostale);
crvena je izbačena jer je odskakala od palete i asocira na grešku.

### 2.5 Experience: „Earlier roles”

Novije četiri pozicije (2018.–danas) ostaju otvorene; starije četiri
(2009.–2018.) su pod gumbom „Earlier roles (4)”. Koristi se nativni
`<details>`: skriveni sadržaj je u SSR HTML-u (tražilice ga vide), radi bez
JavaScripta i dostupan je tipkovnicom.

### 2.6 Kontakt: „Message”

Publika su i poslodavci, ne samo klijenti s projektom. Label „Message”,
placeholder „A role, a project or a question: tell me what you have in
mind.” Ime polja (`message`) i validacija nisu mijenjani.

---

## 3. Kako radi

| Datoteka | Izmjena |
|---|---|
| `resources/js/components/welcome/featured-projects.tsx` | tip `Project` (`role`, `challenge` opcionalni), nizovi `FEATURED_PROJECTS` i `MORE_PROJECTS`, komponente `FeaturedProject`, `CompactProject`, `ProjectTags`, `VisitLink`; „My role” i „Challenge” kao `<dl>` |
| `resources/js/components/welcome/tech-stack-bento.tsx` | `isFeatured` umjesto `accent`; redoslijed Backend, Production, Data, DevOps, System, Product; komponenta `CompetencyCard` s dvije veličine |
| `resources/js/components/welcome/experience-section.tsx` | `RECENT_POSITION_COUNT = 4`, komponenta `PositionItem`, starije pozicije u `<details>` s `ChevronDown` |
| `resources/js/components/welcome/contact-section.tsx` | label i placeholder polja poruke |

---

## 4. Provedba na produkciji (17.12.2026.)

1. `vite build` i `vite build --ssr`; SSR se restarta sam preko crona.
2. `curl`: SSR HTML sadrži 3× „My role” i „Challenge”, „Earlier roles”,
   „R&D Engineer” (skrivena pozicija je u HTML-u) i label „Message”.
3. Preglednik (desktop): dvije velike i četiri male kartice kompetencija;
   projekti 01–03 s ulogom i izazovom, 04 i 05 u dva stupca; „Earlier roles”
   se otvara i mijenja u „Hide earlier roles”; bez grešaka u konzoli.
4. **Nije provjereno uživo:** mobilni prikaz.

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje

**Novi projekt:** dodaj objekt u `FEATURED_PROJECTS` (veliki, s `role` i
`challenge`) ili `MORE_PROJECTS` (kartica); slika ide u
`public/images/projects/`.

**Promjena istaknutih kompetencija:** `isFeatured: true` na željenim
stavkama u `COMPETENCIES`; raspored je predviđen za dvije istaknute.

**Koliko pozicija je otvoreno:** `RECENT_POSITION_COUNT` u
`experience-section.tsx`.

---

## 6. Rollback

```bash
git revert 6db6b88
npm run build:ssr
```

---

## 7. Sljedeći paket

- **Paket 4, pristupačnost:** `prefers-reduced-motion` za `animate-pulse` i
  `hover:scale` (točka 13), `aria-expanded` i Esc na mobilnom meniju,
  „Skip to content” i vidljiv focus na navigaciji.
