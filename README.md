# GaraChiara

**Il disciplinare di gara, in una checklist.**

### 👉 [Apri la demo](https://alevanini98.github.io/garachiara-demo/)

Partecipare a una gara pubblica significa leggere decine di pagine di disciplinare senza perdere nemmeno un requisito: un documento mancante o una firma sbagliata bastano per essere esclusi. GaraChiara legge il disciplinare e restituisce una checklist pronta da usare, con il numero di pagina da cui è presa ogni informazione.

> ⚠️ Prototipo dimostrativo. Le checklist sono generate automaticamente e possono contenere errori: verifica sempre sul documento originale, usando i riferimenti di pagina.

## Cosa trovi nella checklist

| Sezione | Contenuto |
|---|---|
| **Punti di attenzione** | Cosa può costarti l'esclusione o punti preziosi, dal più grave: sopralluoghi obbligatori, soglie di sbarramento, firme, limiti di pagine, incongruenze nel testo |
| **Scadenze** | Quesiti, sopralluogo, presentazione delle offerte, sedute di gara, in ordine di data |
| **Requisiti** | Generali, di idoneità, economici e tecnici, con soglie e anni di riferimento esatti e come dimostrarli |
| **Documenti** | Cosa caricare in ogni busta (amministrativa, tecnica, economica) e chi deve firmare |
| **Garanzie e costi** | Garanzia provvisoria, contributo ANAC, bollo, polizze |
| **Valutazione** | Ripartizione tra offerta tecnica ed economica e peso di ogni criterio |

Requisiti e documenti si possono spuntare man mano che vengono preparati; l'avanzamento resta salvato nel browser. Ogni voce ha un link **pag. N** che apre il PDF originale alla pagina giusta.

## Gare di esempio

Sei disciplinari reali pubblicati nel 2026 da stazioni appaltanti italiane (gare già chiuse):

| Gara | Tipo | Stazione appaltante |
|---|---|---|
| [Riqualificazione del complesso ex Macelli](https://alevanini98.github.io/garachiara-demo/#gara/siena-ex-macelli) | Lavori | Provincia di Siena per il Comune di Monteroni d'Arbia |
| [Adeguamento sismico della Casa circondariale di Avezzano](https://alevanini98.github.io/garachiara-demo/#gara/giustizia-avezzano) | Lavori | Ministero della Giustizia – DAP |
| [Manutenzione e soccorso stradale dei veicoli comunali](https://alevanini98.github.io/garachiara-demo/#gara/arezzo-autoparco) | Servizi | Comune di Arezzo |
| [Supporto tecnologico a studenti con disabilità e DSA](https://alevanini98.github.io/garachiara-demo/#gara/polimi-dsa) | Servizi | Politecnico di Milano |
| [Gestione bar, parcheggio, pulizia e guardiania](https://alevanini98.github.io/garachiara-demo/#gara/uniss) | Concessione | Università degli Studi di Sassari |
| [Concessione distributori automatici](https://alevanini98.github.io/garachiara-demo/#gara/difesa-ristorazione) | Concessione | Ministero della Difesa – Scuola Telecomunicazioni FF.AA. |

In tutti e sei i documenti l'analisi ha trovato anche errori o contraddizioni del testo stesso (CIG scambiati tra lotti, importi che non tornano, date impossibili, rinvii a paragrafi sbagliati): sono i punti da chiarire con la stazione appaltante prima della scadenza.

## Vuoi provarlo sulle tue gare?

Stiamo aprendo l'accesso a un piccolo gruppo di imprese e consulenti. Scrivi a **[ale.vanini98@gmail.com](mailto:ale.vanini98@gmail.com?subject=Accesso%20GaraChiara)** e allega il disciplinare di una gara a cui stai lavorando: ti restituiamo la checklist gratis.

## Dettagli tecnici

Sito statico (HTML, CSS e JavaScript, nessuna dipendenza né build), pubblicato con GitHub Pages.

```
index.html, app.js, style.css   interfaccia
data/indice.json                elenco delle gare di esempio
data/<gara>.json                checklist di ogni gara
pdf/<gara>.pdf                  copia del disciplinare originale
```

Per provarlo in locale serve un server statico, perché la pagina carica i dati con `fetch`:

```
npx http-server . -p 8080
```

I disciplinari sono documenti pubblici, scaricati dai siti delle rispettive stazioni appaltanti; il link alla fonte originale è indicato in ogni scheda.
