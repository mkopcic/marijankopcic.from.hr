# Portfolio UX, paket 4: pristupačnost — što je napravljeno, gdje i zašto

**Datum:** 17.12.2026.
**Projekt:** `/home/marijan/public_html`, branch `marijankopcic.from.hr`
**Stranica:** `https://marijankopcic.from.hr` (welcome stranica)
**Commit:** `f881a8f` (feat(portfolio): pristupačnost (reduced motion, mobilni meni, skip link, focus))
**Prethodni paketi:** [paket 1](2026-12-17-portfolio-ux-paket-1.md), [paket 2](2026-12-17-portfolio-ux-paket-2.md), [paket 3](2026-12-17-portfolio-ux-paket-3.md)
**Plan poboljšanja:** [portfolio-ispravke-i-poboljsanja.md](portfolio-ispravke-i-poboljsanja.md) (točka 13)

---

## 1. Zatečeno stanje

| Što | Stanje |
|---|---|
| Kretanje | `animate-pulse` (badge u heroju, „Usually responds…” u kontaktu), `hover:scale-105` (gumbi), `group-hover:scale-105` (slike projekata), `animate-in` (flash poruka) uvijek aktivni, i kad korisnik u sustavu traži smanjeno kretanje |
| Mobilni meni | gumb bez `aria-expanded` i `aria-controls`, stalna labela „Toggle menu”, Esc ga nije zatvarao |
| Tipkovnica | nije bilo „Skip to content” linka; fokus na linkovima headera slabo ili nikako vidljiv |

---

## 2. Odluke i zašto

### 2.1 `motion-safe:` umjesto uklanjanja animacija

Animacije ostaju za većinu posjetitelja, a gase se kad je u sustavu
uključeno „reduce motion” (`prefers-reduced-motion: reduce`). Tailwindov
`motion-safe:` to radi bez vlastitog CSS-a. Prijelazi boja (`transition-colors`)
nisu dirani: nisu kretanje.

### 2.2 Mobilni meni po ARIA uzorku „disclosure”

Gumb najavljuje stanje (`aria-expanded`), na što se odnosi
(`aria-controls="mobile-menu"`) i što će klik napraviti („Open menu” /
„Close menu”). Esc zatvara meni i vraća fokus na gumb, da korisnik
tipkovnice ne ostane „nigdje”. Slušač tipke postoji samo dok je meni otvoren.

### 2.3 Skip link

Prvi Tab na stranici pokazuje zeleni „Skip to content”, koji preskače header
s osam linkova. Cilj je `<main id="main-content" tabIndex={-1}>`, pa fokus
stvarno prelazi na sadržaj (bez vidljivog obruba na `main`).

### 2.4 Fokus samo za tipkovnicu

`:focus-visible` pokazuje zeleni obrub kad se navigira tipkovnicom, ali ne
nakon klika mišem. Pravilo je u CSS-u (`.site-header`) umjesto na svakom
linku, pa pokriva i buduće linkove u headeru.

---

## 3. Kako radi

| Datoteka | Izmjena |
|---|---|
| `resources/js/pages/welcome.tsx` | `useRef` za gumb menija; `useEffect` dodaje `keydown` slušač dok je meni otvoren; gumb `type="button"`, `aria-expanded`, `aria-controls`, labela po stanju; `id="mobile-menu"` na meniju; skip link prije headera; `site-header` klasa; `<main id="main-content" tabIndex={-1}>`; `motion-safe:` na flash poruci i gumbu Dashboard |
| `resources/js/components/welcome/hero-section.tsx` | `motion-safe:animate-pulse`, `motion-safe:hover:scale-105` |
| `resources/js/components/welcome/contact-section.tsx` | isto za točkicu i gumb Send Message |
| `resources/js/components/welcome/featured-projects.tsx` | `motion-safe:group-hover:scale-105` na slikama |
| `resources/css/app.css` | `.site-header :is(a, button):focus-visible` (2 px `#06b77f`, offset 4 px) |

---

## 4. Provedba na produkciji (17.12.2026.)

1. `vite build` i `vite build --ssr`; SSR se restarta sam preko crona.
2. `curl`: SSR HTML sadrži „Skip to content”, `id="main-content"`,
   `aria-expanded="false"`, `aria-controls="mobile-menu"` i
   `motion-safe:animate-pulse`; build CSS sadrži `.site-header` focus pravilo.
3. Preglednik, mobilna širina (393 px): prvi Tab pokazuje skip link; Tab do
   gumba menija pokazuje zeleni obrub; Enter otvara meni; Esc ga zatvara i
   fokus ostaje na gumbu; bez grešaka u konzoli.
4. Usput provjeren i mobilni prikaz paketa 2 i 3, koji dotad nije bio
   provjeren: kartica „What I cover” ispod gumba, fotografija i About,
   velike kartice kompetencija.
5. **Nije provjereno:** ponašanje uz uključen „reduce motion” u sustavu
   (provjereno je samo da su klase u HTML-u).

Testovi nisu pisani (dogovor: testove ne pišem).

---

## 5. Održavanje

**Nova animacija na stranici:** dodaj je s `motion-safe:` prefiksom
(npr. `motion-safe:animate-bounce`, `motion-safe:hover:-translate-y-1`).

**Novi link ili gumb u headeru:** dovoljno je da je unutar `<header
className="site-header …">`; focus obrub dolazi iz CSS-a.

---

## 6. Rollback

```bash
git revert f881a8f
npm run build:ssr
```

---

## 7. Stanje UX pregleda od 17.12.2026.

Sva četiri paketa su na produkciji; točke 10–13 plana poboljšanja su
zatvorene.
