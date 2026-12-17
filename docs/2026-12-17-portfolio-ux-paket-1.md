# Portfolio UX, paket 1: CV, navigacija i gumbi — što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranica:** `https://marijankopcic.from.hr` (welcome stranica)
**Commit:** `63f5121` (feat(portfolio): CV linkovi, scroll-spy u meniju, CTA u headeru i sekundarni gumbi projekata)
**Plan poboljšanja:** [portfolio-ispravke-i-poboljsanja.md](portfolio-ispravke-i-poboljsanja.md)

Povod: UI/UX pregled glavne stranice 17.12.2026. (kod, dokumenti, živa stranica)
dao je četiri paketa prijedloga. Ovo je paket 1: stvari s najvećim učinkom
za najmanje posla.

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| CV | PDF-ovi (HR, EN) postoje u `docs/` i ruta `/docs/{document}` ih poslužuje, ali na stranici **nije bilo nijednog linka** |
| Oznaka u meniju | „Work” je bio trajno istaknut (statična klasa), bez obzira na to gdje je posjetitelj |
| Stavke menija | Work, Experience, About, Contact, Blog; sekcija Skills (Core Competencies) nije imala stavku |
| Header desno | samo GitHub i LinkedIn ikone, bez akcije |
| Projekti | 5 jednakih zelenih gumba „Visit Live Site”, bijeli tekst na `#06b77f` (kontrast oko 2,6:1, ispod WCAG AA 4,5:1) |
| Hero gumbi | `<a><Button>`: gumb unutar linka, neispravan HTML i dvostruki fokus za tipkovnicu |

---

## 2. Odluke i zašto

### 2.1 CV u heroju i u kontaktu

Recruiter i hiring manager prvo traže CV. Hero je prvi ekran, a kontakt je
mjesto gdje posjetitelj već odlučuje javiti se. Engleski CV je zadani (gumb
„Download CV”), jer je stranica na engleskom; hrvatski je mali link ispod.

Popis CV-ova dolazi iz kontrolera (konstanta `DOCUMENTS`), pa su nazivi
datoteka upisani na jednom mjestu. PDF se otvara u novom tabu
(`target="_blank"`), ne preuzima se na silu.

### 2.2 Scroll-spy umjesto statične oznake

Oznaka u meniju sad pokazuje sekciju koju posjetitelj gleda. Isti princip
kao TOC na blogu ([2026-12-17-blog-toc-i-susjedni-postovi.md](2026-12-17-blog-toc-i-susjedni-postovi.md)):
sekcija je aktivna kad njen vrh prijeđe liniju na oko 35 % visine ekrana
(najmanje 120 px). Na heroju nije označeno ništa.

Prate se i sekcije bez stavke u meniju (`open-source`, `blog`), pa
prolaskom kroz njih oznaka nestane, umjesto da „Experience” ostane upaljen
preko dvije tuđe sekcije.

### 2.3 „Get in Touch” u headeru samo za goste

Zeleni gumb u headeru je stalno dostupna glavna akcija. Prijavljeni
korisnik ondje već ima zeleni „Dashboard”, pa mu se ne prikazuje, da ne
budu dva zelena gumba jedan do drugog.

### 2.4 „Visit Live Site” kao sekundarni gumb

Zelena ispuna ostaje rezervirana za glavne akcije (Get in Touch, Send
Message). Pet jednakih zelenih gumba vuklo je pažnju s njih i imalo
preslab kontrast. Novi stil: obrub, svijetli tekst (`#dee5ff`), zeleni
obrub i tekst na hover.

### 2.5 `Button asChild`

shadcn `Button` s `asChild` renderira pravi `<a>` sa stilom gumba: jedan
element, jedan fokus, ispravna semantika (link vodi na sidro ili PDF).

---

## 3. Kako radi

### 3.1 Backend (`app/Http/Controllers/WelcomeController.php`)

- `DOCUMENTS` dobio je ključ `language` (`English`, `Hrvatski`) i engleski
  CV je prvi.
- Nova metoda `cvDownloads()` vraća `[{language, url}]`, gdje je `url`
  relativan (`/docs/CV_Marijan_Kopcic_2026_EN.pdf`, `route(..., absolute: false)`).
- `index()` šalje prop `cvDownloads`.

### 3.2 Frontend

| Datoteka | Izmjena |
|---|---|
| `resources/js/hooks/use-active-section.ts` | novi hook `useActiveSection(ids)`: scroll i resize kroz `requestAnimationFrame`, vraća id aktivne sekcije ili `null` |
| `resources/js/pages/welcome.tsx` | `NAV_SECTIONS` (Skills, Work, Experience, About, Contact), `TRACKED_SECTIONS`, scroll-spy u desktop i mobilnom meniju (`aria-current="location"`), „Get in Touch” u headeru i mobilnom meniju za goste, `cvDownloads` u hero i kontakt |
| `resources/js/components/welcome/hero-section.tsx` | tip `CvDownload`, gumbi kroz `Button asChild`, novi gumb „Download CV” i red „CV also in Hrvatski” |
| `resources/js/components/welcome/contact-section.tsx` | red „Download my CV: English (PDF), Hrvatski (PDF)” ispod e-mail adrese |
| `resources/js/components/welcome/featured-projects.tsx` | 5× novi stil gumba „Visit Live Site” |

Desktop i mobilni meni sad se generiraju iz istog `NAV_SECTIONS`, pa se
nova sekcija dodaje na jednom mjestu. Za praćenje treba je dodati i u
`TRACKED_SECTIONS`, a sekcija mora imati `id`.

---

## 4. Provedba na produkciji (17.12.2026.)

1. `vite build` i `vite build --ssr`; SSR se restarta sam preko crona.
2. `curl`: SSR HTML sadrži „Download CV”, „CV also in”, „Download my CV”
   i oba `/docs/…pdf` linka; `/docs/CV_Marijan_Kopcic_2026_EN.pdf` vraća
   200 `application/pdf`.
3. Preglednik (desktop): na heroju meni nema oznake, zatim se redom
   označavaju Skills → Work → Experience → Contact; gumbi i CV linkovi
   vidljivi; bez grešaka u konzoli.
4. **Nije provjereno uživo:** mobilni meni (prozor preglednika se nije
   mogao suziti).

Pint je prošao. ESLint u `welcome.tsx` i `contact-section.tsx` javlja
greške koje su postojale i prije (redoslijed importa, nekorišteni
`canRegister`, `setState` u efektu za flash poruku); nisu dirane.
Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje

**Novi CV:** stavi PDF u `docs/` i upiši ga u `WelcomeController::DOCUMENTS`
(`name`, `type`, `language`). Prvi u nizu je onaj na gumbu „Download CV”.

**Nova sekcija u meniju:** sekcija treba `id`; dodaj je u `NAV_SECTIONS`
i `TRACKED_SECTIONS` u `welcome.tsx`, redom kojim je na stranici.

---

## 6. Rollback

```bash
git revert 63f5121
npm run build:ssr
```

---

## 7. Sljedeći paketi (iz pregleda 17.12.2026.)

- **Paket 2, hero i About:** niži hero bez prazne trake, kartica
  „What I cover” i na mobitelu (točka 10 plana), fotografija u About
  sekciji, About više na stranici.
- **Paket 3, sadržaj:** projekti s „My role / Challenge” (točka 12),
  Core Competencies s hijerarhijom (točka 11), starije pozicije u
  Experience pod „Earlier roles”, polje „Project Details” → „Message”.
- **Paket 4, pristupačnost:** `prefers-reduced-motion` (točka 13),
  `aria-expanded` i Esc na mobilnom meniju, „Skip to content” i vidljiv
  focus.
