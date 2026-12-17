# Portfolio UX, paket 2: hero i About — što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranica:** `https://marijankopcic.from.hr` (welcome stranica)
**Commit:** `fdcad44` (feat(portfolio): niži hero, kartica What I cover na mobitelu, fotografija i About iza heroja)
**Prethodni paket:** [2026-12-17-portfolio-ux-paket-1.md](2026-12-17-portfolio-ux-paket-1.md)
**Plan poboljšanja:** [portfolio-ispravke-i-poboljsanja.md](portfolio-ispravke-i-poboljsanja.md) (točka 10)

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Hero | `min-h-screen` + vertikalno centriranje: ispod gumba velika prazna traka prije Core Competencies |
| Kartica „What I cover” | `hidden lg:flex`: na mobitelu i tabletu se nije prikazivala (točka 10 plana) |
| About | lijevi stupac imao je samo naslov „About me.”, bez fotografije; `/images/marijan-kopcic.jpg` postojala je na serveru i u schemi (`Person.image`), ali ne na stranici |
| Redoslijed | About je bila predzadnja sekcija, ispod bloga i Open Source |

---

## 2. Odluke i zašto

### 2.1 Hero 85vh na desktopu, bez minimalne visine na mobitelu

Pun ekran s centriranim sadržajem ostavljao je prazninu koja izgleda kao
kraj stranice. Na desktopu je hero sad `lg:min-h-[85vh]`, pa se dno sljedeće
sekcije nazire i poziva na scroll. Na mobitelu visinu određuje sadržaj
(`pt-32 pb-20`).

### 2.2 Kartica „What I cover” i na mobitelu

Kartica u šest koraka (Application → Monitoring) sažima pozicioniranje
„od koda do produkcije”; na mobitelu je bila potpuno izgubljena. Ispod `lg`
stoji ispod gumba, stavke su u dva stupca (od `sm`), a okomita spojna crta
skrivena je jer ima smisla samo u jednom stupcu.

### 2.3 Fotografija u About

Za osobni portfolio lice je signal povjerenja, a lijevi stupac About sekcije
bio je prazan. Koristi se postojeća slika (727×807): omjer 4:5,
`object-[50%_30%]` da lice bude u kadru, `max-w-xs`, zaobljeni rubovi.
`width`/`height` sprječavaju pomak sadržaja, `loading="lazy"` jer je ispod
prvog ekrana. Korisnik je potvrdio korištenje slike.

### 2.4 About odmah iza heroja

Tko si dolazi prije popisa vještina i projekata: posjetitelj prvo upozna
osobu i brojke (20+ aplikacija, 15+ servera, 15+ godina), pa onda detalje.
Meni (`NAV_SECTIONS`) i scroll-spy (`TRACKED_SECTIONS`) prate novi redoslijed:
About, Skills, Work, Experience, Contact.

---

## 3. Kako radi

| Datoteka | Izmjena |
|---|---|
| `resources/js/components/welcome/hero-section.tsx` | `section`: `pt-32 pb-20 lg:min-h-[85vh] lg:pt-24 lg:pb-16`; stupac kartice `flex ... lg:pb-12` umjesto `hidden lg:flex`; `ol` kao `grid sm:grid-cols-2 lg:block`, spojna crta `hidden lg:block` |
| `resources/js/components/welcome/about-section.tsx` | `<img>` ispod naslova; desni stupac ima okomitu crtu i uvlaku samo od `md` |
| `resources/js/pages/welcome.tsx` | `<AboutSection />` odmah iza `<HeroSection />`; About prvi u `NAV_SECTIONS` i `TRACKED_SECTIONS` |

---

## 4. Provedba na produkciji (17.12.2026.)

1. `vite build` i `vite build --ssr`; SSR se restarta sam preko crona.
2. `curl`: SSR HTML sadrži `lg:min-h-[85vh]`, sliku i `id="about"` prije
   `id="skills"`.
3. Preglednik (desktop): hero kraći, kartica desno kao prije, About s
   fotografijom odmah ispod heroja, meni označava About pa Skills; bez
   grešaka u konzoli.
4. **Nije provjereno uživo:** mobilni prikaz (kartica u dva stupca, About
   bez crte) — prozor preglednika se nije mogao suziti.

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje

**Nova fotografija:** zamijeni `public/images/marijan-kopcic.jpg` (ista
putanja koristi i schema `Person.image`). Ako se omjer bitno promijeni,
uskladi `width`/`height` u `about-section.tsx` i po potrebi
`object-[50%_30%]`.

**Premještanje sekcija:** redoslijed u `welcome.tsx` (`<main>`),
`NAV_SECTIONS` i `TRACKED_SECTIONS` moraju se slagati.

---

## 6. Rollback

```bash
git revert fdcad44
npm run build:ssr
```

---

## 7. Sljedeći paketi

- **Paket 3, sadržaj:** projekti s „My role / Challenge” (točka 12), Core
  Competencies s hijerarhijom (točka 11), starije pozicije u Experience pod
  „Earlier roles”, polje „Project Details” → „Message”.
- **Paket 4, pristupačnost:** `prefers-reduced-motion` (točka 13),
  `aria-expanded` i Esc na mobilnom meniju, „Skip to content” i vidljiv focus.
