# Behovsanalyse – Røyken VGS Digitalt Bibliotek

## 1. Bakgrunn og formål

Røyken Videregående skoles bibliotek ønsker et digitalt system der elever og ansatte kan registrere bøker, skrive anmeldelser og dele bokanbefalinger. Formålet er å øke leseengasjementet, gjøre det enklere å finne gode bøker og skape et sosialt rom rundt lesing.

---

## 2. Interessenter

| Interessent | Rolle | Behov |
|---|---|---|
| Elever | Primærbrukere | Finne, legge inn og anmelde bøker |
| Lærere/bibliotekar | Brukere / moderatorer | Administrere innhold, fjerne upassende innhold |
| Administrator | Systemadministrator | Full kontroll over brukere og innhold |
| Skoleledelsen | Sekundær | Oversikt og rapportering |

---

## 3. Brukerhistorier

### Uregistrert bruker
- Som besøkende vil jeg se alle bøker i biblioteket uten å logge inn.
- Som besøkende vil jeg søke og filtrere bøker etter kategori.

### Registrert bruker
- Som bruker vil jeg registrere meg med e-post og passord.
- Som bruker vil jeg legge til nye bøker med tittel, forfatter, kategori og beskrivelse.
- Som bruker vil jeg skrive anmeldelse og gi stjerneskår (1–5) til en bok.
- Som bruker vil jeg like eller mislike andres anmeldelser.
- Som bruker vil jeg rapportere upassende innhold med en forklarende kommentar.

### Administrator
- Som administrator vil jeg se alle rapporterte innlegg på en egen side.
- Som administrator vil jeg slette bøker, anmeldelser og brukere.
- Som administrator vil jeg gi andre brukere administratorrolle.

---

## 4. Funksjonelle krav

### F1 – Autentisering
- F1.1: Brukere skal kunne registrere seg med e-post og passord (Firebase Auth)
- F1.2: Brukere skal kunne logge inn og ut
- F1.3: Passordtilbakestilling via e-post

### F2 – Bøker
- F2.1: Innloggede brukere kan legge til bok (tittel, forfatter, ISBN, kategori, beskrivelse, forsidebilde-URL)
- F2.2: Alle brukere kan se bokdetaljer
- F2.3: Søkefunksjon på tittel og forfatter
- F2.4: Filtreringsfunksjon på kategori
- F2.5: Bøker viser hvem som la dem inn og når

### F3 – Anmeldelser
- F3.1: Innloggede brukere kan skrive én anmeldelse per bok
- F3.2: Anmeldelse inneholder tekst og stjerneskår (1–5)
- F3.3: Anmeldelser kan redigeres av eier
- F3.4: Gjennomsnittsskår vises på bokkortet

### F4 – Tilbakemeldinger på anmeldelser
- F4.1: Innloggede brukere kan gi tommel opp/ned på anmeldelser
- F4.2: En bruker kan bare stemme én gang per anmeldelse
- F4.3: Antall stemmer vises synlig

### F5 – Rapportering
- F5.1: Alle innloggede brukere kan rapportere en bok eller anmeldelse
- F5.2: Rapport krever en skriftlig begrunnelse
- F5.3: Rapporter sendes til administrasjonspanelet

### F6 – Administrasjon
- F6.1: Administratorer har tilgang til /admin-siden
- F6.2: Administratorer ser liste over alle rapporter
- F6.3: Administratorer kan slette bøker og anmeldelser
- F6.4: Administratorer kan deaktivere brukere
- F6.5: Administratorer kan markere rapport som behandlet

### F7 – FAQ
- F7.1: En FAQ-side forklarer systemets funksjoner
- F7.2: FAQ er tilgjengelig for alle (ingen innlogging kreves)

### F8 – Kategorier
- F8.1: Forhåndsdefinerte kategorier: Skjønnlitteratur, Fagbok, Fantasy, Krim, Biografi, Ungdom, Vitenskap, Historie, Annet
- F8.2: Kategori velges ved registrering av bok

---

## 5. Ikke-funksjonelle krav

| Krav | Beskrivelse |
|---|---|
| Ytelse | Sider skal lastes innen 3 sekunder |
| Sikkerhet | Firestore Security Rules skal beskytte data |
| Tilgjengelighet | WCAG 2.1 AA-nivå der mulig |
| Skalerbarhet | Firebase håndterer vekst automatisk |
| Tilgjengelighet | Fungerer på mobil og desktop |

---

## 6. Avgrensninger

- Systemet støtter ikke fysisk utlånsregistrering
- Ingen betalingsløsning
- Bilder lagres som URL, ikke som filopplasting (i første versjon)
