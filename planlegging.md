# Planleggingsdokument – Røyken VGS Digitalt Bibliotek

## 1. Informasjonsarkitektur

```
/ (Forsiden – bokgalleri)
├── /login          (Innlogging)
├── /register       (Registrering)
├── /book/:id       (Bokdetaljside med anmeldelser)
├── /add-book       (Legg til bok) [krever innlogging]
├── /profile        (Min profil) [krever innlogging]
├── /faq            (Spørsmål og svar)
└── /admin          (Administrasjonspanel) [krever admin-rolle]
    └── /admin/reports  (Rapportoversikt)
```

---

## 2. Datamodell (Firestore)

### Samling: `users`
```
users/{userId}
  - uid: string
  - email: string
  - displayName: string
  - role: "user" | "admin"
  - createdAt: timestamp
  - disabled: boolean
```

### Samling: `books`
```
books/{bookId}
  - title: string
  - author: string
  - isbn: string (valgfritt)
  - category: string
  - description: string
  - coverUrl: string (valgfritt)
  - addedBy: string (userId)
  - addedByName: string
  - createdAt: timestamp
  - averageRating: number
  - reviewCount: number
```

### Undersamling: `books/{bookId}/reviews`
```
reviews/{reviewId}
  - userId: string
  - userName: string
  - rating: number (1–5)
  - text: string
  - createdAt: timestamp
  - thumbsUp: number
  - thumbsDown: number
  - voters: { [userId]: "up" | "down" }
```

### Samling: `reports`
```
reports/{reportId}
  - reportedBy: string (userId)
  - targetType: "book" | "review"
  - targetId: string
  - bookId: string (alltid satt)
  - reason: string
  - createdAt: timestamp
  - status: "pending" | "resolved"
  - resolvedBy: string (adminId)
```

---

## 3. Brukerflyt

### Ny bruker
1. Besøker forsiden → ser bøker
2. Klikker "Registrer deg"
3. Fyller inn navn, e-post, passord
4. Sendes til forsiden som innlogget bruker

### Legge til bok
1. Innlogget bruker klikker "+ Legg til bok"
2. Fyller ut skjema (tittel, forfatter, kategori, beskrivelse)
3. Bok vises i galleriet

### Skrive anmeldelse
1. Bruker åpner bokdetaljside
2. Klikker "Skriv anmeldelse"
3. Velger stjerner, skriver tekst
4. Anmeldelse vises med dato og navn

### Rapportere innhold
1. Bruker finner upassende bok/anmeldelse
2. Klikker flagg-ikon
3. Skriver begrunnelse og sender
4. Admin ser rapporten i panelet

### Admin behandler rapport
1. Admin åpner /admin
2. Ser liste over ubehandlede rapporter
3. Kan åpne innholdet, slette det, og markere som behandlet

---

## 4. Teknisk arkitektur

```
Frontend (HTML/CSS/JS – Vanilla)
    │
    ├── Firebase Authentication (innlogging/registrering)
    ├── Firebase Firestore (database)
    └── Firebase Hosting (publisering)
```

**Valg av teknologi:**
- Vanilla JS for enkel distribusjon uten build-steg
- Firebase SDK v9 (modular) for ytelse
- CSS Custom Properties for theming
- Ingen eksterne CSS-rammeverk (egne stiler)

---

## 5. Firestore Security Rules (plan)

```
- books: alle kan lese; innloggede kan opprette; eier og admin kan slette
- reviews: alle kan lese; innloggede kan opprette én per bok; eier og admin kan slette
- reports: innloggede kan opprette; kun admin kan lese
- users: bruker kan lese/redigere seg selv; admin kan lese alle
```

---

## 6. Arbeidsplan

| Fase | Oppgave | Estimert tid |
|---|---|---|
| 1 – Oppsett | Firebase-prosjekt, repo, mappestruktur | 1 time |
| 2 – Autentisering | Registrering, innlogging, utlogging | 2 timer |
| 3 – Bøker | Legg til bok, vis alle bøker, bokdetaljside | 3 timer |
| 4 – Anmeldelser | Skriv anmeldelse, vis anmeldelser, stjerneskår | 2 timer |
| 5 – Tilbakemelding | Tommel opp/ned på anmeldelser | 1 time |
| 6 – Rapportering | Rapporter innhold, admin-panel | 2 timer |
| 7 – Søk og filter | Søkefelt, kategorifilter | 1 time |
| 8 – FAQ | Statisk FAQ-side | 30 min |
| 9 – Design og polish | Responsivt design, animasjoner | 2 timer |
| 10 – Deploy | Firebase Hosting, security rules | 1 time |
| **Totalt** | | **~15,5 timer** |

---

## 7. Wireframe-beskrivelse

### Forsiden
```
┌─────────────────────────────────────────────┐
│  📚 Røyken Bibliotek    [Søk...]  [Logg inn] │
├─────────────────────────────────────────────┤
│  Kategori: [Alle] [Skjønnlitt.] [Fagbok]... │
├─────────────────────────────────────────────┤
│  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐   │
│  │ Bok 1 │ │ Bok 2 │ │ Bok 3 │ │ Bok 4 │   │
│  │ ★★★★☆ │ │ ★★★☆☆ │ │ ★★★★★ │ │ ★★☆☆☆ │   │
│  └───────┘ └───────┘ └───────┘ └───────┘   │
└─────────────────────────────────────────────┘
```

### Bokdetaljside
```
┌──────────────────────────────────────────────┐
│  [← Tilbake]                                 │
│  [Forsidebilde]  Tittel: Bok X               │
│                  Forfatter: Navn             │
│                  Kategori: Skjønnlitteratur  │
│                  Lagt inn av: bruker         │
│                  Gjennomsnitt: ★★★★☆ (4.2)  │
│                  [Rapporter]                 │
├──────────────────────────────────────────────┤
│  Beskrivelse: ...                            │
├──────────────────────────────────────────────┤
│  ANMELDELSER (3)          [Skriv anmeldelse] │
│  ┌────────────────────────────────────────┐  │
│  │ bruker1 ★★★★☆  dato                   │  │
│  │ "Veldig god bok..."                    │  │
│  │ 👍 5  👎 1  [Rapporter]               │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```
