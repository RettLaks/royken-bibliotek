# 📚 Røyken VGS – Digitalt Bibliotek

Et digitalt biblioteksystem for Røyken Videregående skole der elever og lærere kan registrere bøker, skrive anmeldelser og oppdage nye favoritter.

🌐 **Publisert nettsted:** [https://forbredelse2-153c0.web.app](https://forbredelse2-153c0.web.app)  
📦 **GitHub:** [https://github.com/RettLaks/royken-bibliotek](https://github.com/RettLaks/royken-bibliotek)

---

## Funksjoner

- 🔐 **Autentisering** – Registrering og innlogging via Firebase Authentication
- 📖 **Bokgalleri** – Se alle bøker med forsidebilde, forfatter og gjennomsnittsvurdering
- 🔍 **Søk og filter** – Søk på tittel/forfatter, filtrer etter kategori
- ➕ **Legg til bøker** – Innloggede brukere kan legge inn nye bøker
- ⭐ **Anmeldelser** – Skriv anmeldelse med 1–5 stjerner
- 👍👎 **Stemming** – Gi tommel opp/ned på andres anmeldelser
- 🚩 **Rapportering** – Rapporter upassende innhold med begrunnelse
- 🛡 **Administrasjonspanel** – Admin kan behandle rapporter, slette innhold og administrere brukere
- ❓ **FAQ-side** – Forklarer systemet for nye brukere
- 📱 **Responsivt design** – Fungerer på mobil og desktop

---

## Teknologi

| Teknologi | Bruk |
|---|---|
| HTML / CSS / Vanilla JS | Frontend |
| Firebase Authentication | Innlogging og registrering |
| Firebase Firestore | Database |
| Firebase Hosting | Publisering |

---

## Kom i gang (lokalt)

### Forutsetninger
- [Node.js](https://nodejs.org/) (v18+)
- [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`

### 1. Klon prosjektet
```bash
git clone https://github.com/YOUR-USERNAME/royken-bibliotek.git
cd royken-bibliotek
```

### 2. Opprett Firebase-prosjekt
1. Gå til [console.firebase.google.com](https://console.firebase.google.com)
2. Klikk «Add project» → gi prosjektet et navn
3. Aktiver **Authentication** → Sign-in method → Email/Password
4. Aktiver **Firestore Database** → Start in production mode
5. Gå til **Project settings** → «Your apps» → «Web» → registrer app
6. Kopier konfigurasjonsobjektet

### 3. Legg inn Firebase-konfig
Åpne `public/js/firebase-config.js` og erstatt plassholderverdiene:

```javascript
const firebaseConfig = {
  apiKey: "din-api-nøkkel",
  authDomain: "ditt-prosjekt.firebaseapp.com",
  projectId: "ditt-prosjekt-id",
  storageBucket: "ditt-prosjekt.appspot.com",
  messagingSenderId: "din-sender-id",
  appId: "din-app-id"
};
```

### 4. Deploy Firestore-regler
```bash
firebase login
firebase use --add   # velg ditt prosjekt
firebase deploy --only firestore:rules,firestore:indexes
```

### 5. Test lokalt
```bash
firebase serve --only hosting
```
Åpne nettleseren på `http://localhost:5000`

### 6. Publiser
```bash
firebase deploy --only hosting
```

---

## Opprette første administrator

Den første administratoren må settes manuelt i Firebase-konsollen:

1. Gå til **Firestore Database** i konsollen
2. Finn samlingen `users` → finn din bruker-ID
3. Rediger feltet `role` fra `"user"` til `"admin"`
4. Du har nå tilgang til `/pages/admin.html`

---

## Prosjektstruktur

```
royken-bibliotek/
├── public/
│   ├── index.html          # Forsiden (bokgalleri)
│   ├── css/
│   │   └── style.css       # Alle stiler
│   ├── js/
│   │   ├── firebase-config.js  # Firebase-oppsett
│   │   ├── utils.js            # Delte hjelpefunksjoner
│   │   ├── app.js              # Forsideskript
│   │   ├── login.js            # Innlogging
│   │   ├── register.js         # Registrering
│   │   ├── add-book.js         # Legg til bok
│   │   ├── book.js             # Bokdetaljside
│   │   └── admin.js            # Administrasjon
│   └── pages/
│       ├── login.html
│       ├── register.html
│       ├── reset-password.html
│       ├── add-book.html
│       ├── book.html
│       ├── admin.html
│       └── faq.html
├── docs/
│   ├── behovsanalyse.md    # Funksjonelle krav
│   └── planlegging.md      # Datamodell, wireframes, arbeidsplan
├── firestore.rules         # Sikkerhetsregler
├── firestore.indexes.json  # Indekser
├── firebase.json           # Firebase-konfig
└── README.md
```

---

## Datamodell (Firestore)

```
users/{uid}
  - displayName, email, role, createdAt, disabled

books/{bookId}
  - title, author, category, description, coverUrl, isbn
  - addedBy, addedByName, createdAt
  - averageRating, reviewCount
  └── reviews/{reviewId}
        - userId, userName, rating, text, createdAt
        - thumbsUp, thumbsDown, voters

reports/{reportId}
  - reportedBy, targetType, targetId, bookId
  - reason, createdAt, status, resolvedBy
```

---

## Brukerroller

| Rolle | Kan gjøre |
|---|---|
| Gjest (uinnlogget) | Lese bøker, søke, filtrere, se FAQ |
| Bruker | Alt over + legge til bøker, skrive anmeldelser, stemme, rapportere |
| Administrator | Alt over + se rapporter, slette innhold, administrere brukere |

---

## Dokumentasjon

Se `docs/`-mappen for fullstendig:
- `behovsanalyse.md` – Funksjonelle og ikke-funksjonelle krav, brukerhistorier
- `planlegging.md` – Datamodell, informasjonsarkitektur, wireframes, brukerflyt, arbeidsplan

---

## Lisens

Skoleprosjekt – Røyken Videregående skole, 2025
