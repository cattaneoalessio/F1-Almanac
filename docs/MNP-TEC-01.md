# Analisi tecnica e avanzamento lavori

*Stack tecnologico, processi automatici e stato del sito monoposto.io*

## Scheda documento

| Campo | Valore |
| --- | --- |
| Codice | MNP-TEC-01 |
| Titolo | Analisi tecnica e avanzamento lavori |
| Versione | 1.3 |
| Data | 5 dicembre 2026 |
| Autore | Alessio Cattaneo, con il supporto di Claude |
| Stato | Aggiornato con la diagnosi di Search Console |
| Destinatari | Alessio Cattaneo |
| Posizione | Google Drive, Monoposto.io / 01 Tecnica |
| Classificazione | Uso interno |

## Registro delle versioni

| Versione | Data | Modifiche |
| --- | --- | --- |
| 1.0 | 5 dicembre 2026 | Prima emissione: analisi del repository F1-Almanac e del sito online |
| 1.1 | 5 dicembre 2026 | Dati di Search Console, Analytics e AdSense; correzioni su indicizzazione e pubblicità; piano per il pre-rendering |
| 1.2 | 5 dicembre 2026 | Stagioni 1950–2026 confermate nel database; fonti delle immagini completate (AI e portale Pirelli); allineamento con MNP-GEN-00 |
| 1.3 | 5 dicembre 2026 | Diagnosi di Search Console: a backend addormentato Google vede la pagina di errore; sitemap letta e funzionante; deciso il passaggio a Render Starter |

---

## Sintesi

Monoposto.io è online e aperto ai motori di ricerca, ma Google ha indicizzato solo 7 pagine e AdSense non ha approvato il sito per "contenuti di scarso valore"; l'ultimo sviluppo di funzionalità risale al 6 ottobre 2026. Da allora il repository `cattaneoalessio/F1-Almanac` riceve solo gli aggiornamenti automatici dei dati di Analisi GP (ultimo il 30 novembre 2026).

Il sito è un almanacco della Formula 1 in italiano: archivio storico, schede di piloti, circuiti e scuderie, analisi di telemetria dei GP 2026, una sezione giochi (Arcade) con account utente, una sezione didattica (Academy) e news gestite da un pannello privato.

| Area | Stato |
| --- | --- |
| Archivio, piloti, circuiti, scuderie | Online |
| Analisi GP (22 GP 2026) | Online, si aggiorna da sola |
| Arcade: ChronoQuiz, Time Attack, Driverle | Online |
| Arcade: ApexGrid, ApexTrace, Telemetry, Line Splicer | Annunciati come "In arrivo", non sviluppati |
| Academy: Vocabolario, Impara | Online |
| Academy: Forum | Segnaposto |
| Idols: Senna, Schumacher, Hamilton | Online |
| News e In Primo Piano | Online, con pannello admin |
| Versione inglese | Rimandata (Fase 2) |

Fonte: analisi del codice del repository al 5 dicembre 2026 e verifica di `monoposto.io/robots.txt`. Dalla versione 1.1 il documento include anche i dati letti il 5 dicembre 2026 in Search Console, Google Analytics e AdSense. Non c'è ancora accesso a database, Netlify e Render: i dati che dipendono da questi servizi sono segnati come da verificare.

## Parte 1. Analisi tecnica

Il sito è diviso in tre blocchi indipendenti: un frontend React statico su Netlify, un'API Python su Render collegata a un database PostgreSQL su Neon, e una pipeline di dati che gira su GitHub Actions e scrive file JSON direttamente nel repository.

![Architettura di monoposto.io](assets/architettura.png)

GitHub è il centro: ogni commit (del titolare, dei workflow o del pannello news) fa ripubblicare Netlify, mentre il database resta su Neon e si raggiunge solo passando dall'API su Render.

### Stack tecnologico

| Livello | Tecnologia | Dove gira | Note |
| --- | --- | --- | --- |
| Frontend | React 19, React Router 7, Vite 8, JavaScript (JSX), CSS puro | Netlify | Single page application; ogni push su `main` ripubblica il sito |
| Editor news | Tiptap 3 + DOMPurify | Netlify (nel browser) | Testo ricco sanificato prima della pubblicazione |
| Grafici | Plotly.js (versione basic) | Netlify | Usato in Analisi GP |
| Gioco Time Attack | Motore pseudo-3D scritto da zero (`frontend/src/game/`) | Browser | Nessuna libreria esterna di gioco |
| Backend API | Python 3.12.3, FastAPI | Render (piano free) | Si addormenta dopo 15 minuti senza richieste |
| Gare multigiocatore | WebSocket `/game/ws/gara` | Render | Stato tenuto in memoria: si perde a ogni riavvio |
| Database | PostgreSQL | Neon | Connessione via `DATABASE_URL` |
| Login utenti | Netlify Identity | Netlify | Facoltativo; serve solo per salvare punteggi |
| Login admin | Email abilitata + codice TOTP (Microsoft Authenticator) | Render | Sessione 8 ore, blocco 15 minuti dopo 5 errori |
| Pipeline dati | Python + GitHub Actions | GitHub | Scrive JSON in `frontend/public/analisi-gp/data/` |
| Misurazione | Google Analytics 4 (`G-HKCTH3GBCQ`) in Consent Mode | Browser | Misura solo chi accetta i cookie: 1 sessione in 28 giorni |
| Pubblicità | Google AdSense, 3 unità manuali (orizzontale, quadrato, verticale); sito non ancora approvato | Browser | Modalità `off` / `segnaposto` / `reale` via `VITE_PUBBLICITA` |
| Consenso cookie | Messaggio GDPR certificato di Google (UE e Regno Unito) | Browser | Banner fatto in casa spento ma conservato |
| Lint | oxlint | Locale | Nessun test automatico presente |

### Fonti dei dati

| Fonte | Uso | Come viene letta |
| --- | --- | --- |
| [Jolpica](https://api.jolpi.ca) (erede di Ergast) | Risultati e classifiche storiche; calendario | Script di import verso il database; pipeline Analisi |
| [OpenF1](https://openf1.org) | Telemetria, giri, gomme della stagione in corso | Pipeline Analisi; alcune chiamate dirette dal browser |
| CSV storici (`backend/gp_1950_*.csv`) | Stagione 1950 | Import una tantum |
| Wikimedia Commons | Foto con licenza libera verificata file per file (Idols, piloti, circuiti) | File nel repository con crediti |
| Immagini generate con l'AI | Hero, testate e grafiche del sito | Create da Alessio senza marchi reali e ripulite da scritte e firme prima dell'uso; file in `frontend/src/assets/` |
| Portale stampa Pirelli | Foto e grafiche di news e social, anche con vetture e marchi originali | Accesso autorizzato di Alessio; credito "Courtesy of Pirelli" su ogni immagine, galleria compresa; caricate dal pannello admin |
| Pannello admin | News, In Primo Piano, immagini | Database + commit su GitHub |

FastF1 è stato abbandonato a fine settembre 2026 perché F1 bloccava le richieste da GitHub Actions.

### Database

Lo schema è in `db/schema.sql`, con patch successive nella stessa cartella. Le tabelle si dividono in tre gruppi.

| Gruppo | Tabelle |
| --- | --- |
| Dati F1 | `nazioni`, `stati_risultato`, `sistemi_punteggio`, `punti_per_posizione`, `piloti`, `costruttori`, `circuiti`, `circuiti_curve`, `circuiti_configurazioni`, `stagioni`, `gran_premi`, `risultati_gara`, `classifica_ufficiale_piloti`, `classifica_ufficiale_costruttori` |
| Utenti e giochi | `utenti`, `arcade_punteggi`, `gioco_tempi`, `gioco_classifica_campionato`, `gioco_gp_chiusi`, `driverle_partite` |
| Contenuti | `contenuti` (news e In Primo Piano, creata dal backend al primo avvio) |

Nel database sono importate tutte le stagioni dal 1950 al 2026, Sprint comprese, con lo script `import_stagioni_jolpica.py` (workflow `importstagioni.yml`): import completati e verificati sul sito a settembre 2026. Le Sprint stanno in `risultati_gara` con `tipo_sessione = 'sprint'`: i punti sommano tutte le sessioni, vittorie e gare disputate contano solo `tipo_sessione = 'gara'`.

### Processi automatici (cron)

| Workflow GitHub Actions | Quando | Cosa fa |
| --- | --- | --- |
| `f1-update.yml` (Aggiornamento dati Analisi GP) | Lunedì e mercoledì alle 08:00 UTC, o a mano | Scarica i GP nuovi da OpenF1 e Jolpica, salva i JSON, il commit fa ripubblicare Netlify |
| `chiudi-gp-automatico.yml` | Ogni notte alle 03:00 UTC, o a mano | Sveglia Render e chiama `/game/close-gp-automatico`: chiude un circuito del Campionato Virtuale con almeno 25 piloti o dopo 10 giorni |
| `importstagioni.yml` | Solo a mano | Importa stagioni da Jolpica nel database, con prova a vuoto (dry-run) predefinita |

I file di dati scritti dai workflow e le immagini caricate dal pannello arrivano come commit con `[skip render]`: Netlify ripubblica, Render no.

### API del backend

Il backend espone circa 35 endpoint, raggruppati così:

- **Almanacco**: `/gare`, `/gare/risultati`, `/classifica/piloti`, `/classifica/scuderie`, `/piloti`, `/circuiti`, `/scuderie` e le relative schede `/{slug}`.
- **Arcade**: domande ChronoQuiz, punteggi e classifiche, livello pilota, Driverle giornaliero.
- **Time Attack e Campionato Virtuale**: invio tempi, classifiche per circuito, griglia e avversari, chiusura GP manuale e automatica, gara in tempo reale via WebSocket.
- **Contenuti**: lettura pubblica di news e In Primo Piano; area `/admin/*` per creare, modificare, cancellare articoli e caricare immagini.

### Struttura del repository

| Cartella | Contenuto |
| --- | --- |
| `frontend/` | Sito React: `src/views` (pagine), `src/components`, `src/game` (motore Time Attack), `src/data` (testi Academy, curiosità, foto), `scripts/` (SEO e controlli di build) |
| `backend/api/` | API FastAPI: `main.py`, `game.py`, `multigiocatore.py`, `driverle.py`, `chronoquiz.py`, `contenuti.py`, `auth.py` |
| `backend/` | Script di import (CSV 1950, Jolpica) |
| `db/` | Schema, patch e dump SQL |
| `analisi-gp/` | Script Python della pipeline Analisi |
| `.github/workflows/` | I tre processi automatici |
| `docs/` | Copia Markdown dei documenti di progetto |
| Radice | `netlify.toml` e tre promemoria: `PRE-PUBBLICAZIONE.md`, `FASE-2-INGLESE.md`, `GESTIONE-CONTENUTI.md` |

### Configurazione e segreti

Nessun segreto è nel codice: stanno nei pannelli dei servizi.

| Dove | Variabile | A cosa serve |
| --- | --- | --- |
| Netlify | `SITO_PUBBLICO` | `true` = sito indicizzabile (oggi attivo) |
| Netlify | `VITE_API_BASE_URL` | Indirizzo dell'API su Render |
| Netlify | `VITE_PUBBLICITA` | `reale` per gli annunci veri |
| Render | `DATABASE_URL` | Connessione a Neon |
| Render | `NETLIFY_IDENTITY_URL` | Verifica dei login utente |
| Render | `GAME_ADMIN_KEY` | Chiave per chiudere i GP del Campionato |
| Render | `ADMIN_EMAIL`, `ADMIN_TOTP_SECRET` | Accesso al pannello contenuti |
| Render | `GITHUB_TOKEN_CONTENUTI` | Salvataggio immagini nel repository; ha una scadenza da ricordare |
| Render | `PYTHON_VERSION` | Blocca Python a 3.12.3 |
| GitHub Secrets | `BACKEND_URL`, `GAME_ADMIN_KEY`, `DATABASE_URL` | Usati dai workflow |

### Punti deboli tecnici

- **Render free**: il primo visitatore dopo una pausa può aspettare oltre 90 secondi, e Google trova la pagina di errore; le gare multigiocatore in memoria si perdono a ogni riavvio. In corso il passaggio a Render Starter (dicembre 2026).
- **Nessun test automatico**: ogni modifica si verifica a mano.
- **Anteprime social uguali per tutte le pagine**: Facebook, WhatsApp e Instagram non eseguono JavaScript; serve il pre-rendering, che risolve anche l'indicizzazione (vedi Parte 2).
- **Pagine dei singoli GP fuori dalla sitemap** (`/archivio/anno/circuito`).
- **Google Fonts scaricati prima del consenso**: da ospitare sul sito.
- **Testi in italiano nel backend** (domande ChronoQuiz): ostacolo per la versione inglese.
- **Token GitHub con scadenza**: quando scade, il caricamento di immagini dal pannello smette di funzionare.

## Parte 2. Avanzamento lavori

Il sito ha 27 tipi di pagina pubblici funzionanti; restano da fare 4 giochi annunciati, il Forum, nuovi Idols, alcune rifiniture SEO e la versione inglese.

### Dati dai servizi (5 dicembre 2026)

I tre servizi di Google confermano che il sito è online ma quasi invisibile: poche pagine indicizzate, quasi nessuna visita misurata e pubblicità non approvata.

| Servizio | Dato | Cosa significa |
| --- | --- | --- |
| Search Console | 7 pagine indicizzate; 1.199 "Rilevata, ma attualmente non indicizzata"; 11 clic da Google dal 30 settembre | Google conosce le pagine ma non le considera abbastanza utili da mostrarle |
| Google Analytics | 1 sessione negli ultimi 28 giorni (7 novembre – 4 dicembre) | Traffico molto basso; inoltre si misura solo chi accetta i cookie |
| AdSense | "Richiede attenzione: contenuti di scarso valore"; ads.txt segnalato come non trovato (controllo del 28 ottobre) | Annunci non attivi; il file ads.txt oggi è corretto, lo stato in AdSense è vecchio |

Causa confermata il 5 dicembre 2026 con il test dal vivo del Controllo URL di Search Console sulla scheda di Alexander Albon: con il backend addormentato Google vede solo il messaggio "Non riesco a contattare il backend"; rifacendo il test a backend sveglio la scheda appare completa. Tra le 7 pagine indicizzate c'è una sola scheda pilota (Duncan Hamilton), visitata a backend sveglio. La sitemap invece funziona: inviata il 1° ottobre, ultima lettura il 4 dicembre, 1.207 pagine rilevate. Il problema non è la scoperta delle pagine ma il loro contenuto al momento della visita di Google. Decisione: Render Starter (7 $ al mese) dal 5 dicembre 2026, per qualche mese, poi valutazione dei risultati; il pre-rendering viene dopo, perché con il backend spento salverebbe anche lui la pagina di errore.

### Pagine realizzate

| Sezione | Indirizzo | Cosa contiene |
| --- | --- | --- |
| Home | `/` | Classifiche in corso, prossima gara, calendario, In Primo Piano, news, curiosità del giorno (60 a rotazione) |
| Archivio | `/archivio/:anno` | Risultati e classifiche di una stagione |
| Gran Premio | `/archivio/:anno/:circuito` | Risultato completo di un GP |
| Piloti | `/piloti`, `/piloti/:slug` | Indice e scheda pilota |
| Circuiti | `/circuiti`, `/circuiti/:slug` | Indice e scheda con curve, configurazioni e foto |
| Scuderie | `/scuderie`, `/scuderie/:slug` | Indice e scheda scuderia |
| News | `/news`, `/news/:slug` | Elenco e articolo |
| Analisi GP | `/analisi` | Telemetria a confronto tra due piloti, strategie gomme, passo gara; 22 GP del 2026 |
| Arcade | `/arcade` | Hub dei giochi con livello pilota (Meccanico, Collaudatore, Campione del Mondo) |
| ChronoQuiz | `/arcade/chronoquiz` | Quiz a tempo con record personale e assoluto |
| Driverle | `/arcade/driverle` | Indovina il pilota del giorno |
| Time Attack | `/arcade/time-attack` | Guida in pseudo-3D su un circuito inventato ("Brianza Speed Ring"): prove libere, qualifica con 10 bot, gara con griglia da 20, gare tra utenti in tempo reale, Campionato Mondiale Virtuale |
| Academy | `/academy` | Hub didattico |
| Vocabolario | `/academy/vocabolario` | 235 termini della F1 |
| Impara | `/academy/impara`, `/academy/impara/:id` | 9 lezioni con infografiche: com'è fatta, power unit, aerodinamica, freni, cambio, volante, gomme, telaio e sicurezza, sospensioni |
| Idols | `/idols`, `/idols/senna`, `/idols/schumacher`, `/idols/hamilton` | Articoli di approfondimento con foto a licenza libera |
| Privacy | `/privacy` | Informativa completa |
| Admin | `/admin/contenuti`, `/admin/chiudi-gp` | Pannello news con doppio fattore; chiusura manuale dei GP |

### Pianificato ma non fatto

| Attività | Dove è annotata | Priorità proposta |
| --- | --- | --- |
| Giochi ApexGrid, ApexTrace, Telemetry, Line Splicer | Card "In arrivo" in `/arcade` | Media: uno alla volta, partendo da quello più adatto a Instagram |
| Forum dell'Academy | Segnaposto in `/academy/forum`, in attesa di regole e moderazione | Bassa: richiede moderazione costante |
| Nuovi Idols oltre Senna, Schumacher, Hamilton | Pagina generica "Scheda completa in arrivo" | Alta: contenuto originale, ottimo per i social |
| Pre-rendering delle pagine (indicizzazione, AdSense, anteprime social) | `PRE-PUBBLICAZIONE.md` | Massima: blocca indicizzazione e approvazione AdSense |
| Pagine dei singoli GP nella sitemap | `PRE-PUBBLICAZIONE.md` | Media |
| Immagine di anteprima social definitiva (`og-image.png`, 1200×630) | `PRE-PUBBLICAZIONE.md` | Alta e rapida |
| Google Fonts ospitati sul sito | `PRE-PUBBLICAZIONE.md` | Media (privacy) |
| Descrizione di n8n nell'informativa privacy, se tratta dati dei visitatori | `PRE-PUBBLICAZIONE.md` | Da chiarire |
| Versione inglese (fasi 2a, 2b, 2c) | `FASE-2-INGLESE.md` | Dopo 4–6 settimane di dati di Search Console |
| Stagioni dal 1971 a oggi nel database | Workflow `importstagioni.yml` | Fatto: 1950–2026 importate a settembre 2026 |

### Il promemoria PRE-PUBBLICAZIONE è in parte superato

Secondo la cronologia dei commit sono già stati fatti: link Instagram nel sito (29 settembre), username pubblico mai più ricavato dall'email (29 settembre), consenso Google (29 settembre), unità AdSense configurate (5 ottobre, ma il sito non è ancora approvato), apertura ai motori di ricerca (verificata il 5 dicembre su `robots.txt`). Conviene aggiornare il file per non perdere tempo su voci chiuse.

### Verifiche sui servizi

☑ Search Console: proprietà di dominio attiva e funzionante (dettagli in "Dati dai servizi").

☑ AdSense: verificato, il sito non è approvato (dettagli in "Dati dai servizi").

☑ Google Analytics: verificato, misura quasi nulla (dettagli in "Dati dai servizi").

- [ ] Scadenza del token `GITHUB_TOKEN_CONTENUTI`.

☑ Stagioni presenti nel database: 1950–2026, Sprint comprese (importate e verificate a settembre 2026).

☑ Sitemap: inviata il 1° ottobre, letta il 4 dicembre, 1.207 pagine rilevate; aggiunte le date di modifica alle pagine che cambiano davvero (pull request #3).

☑ Test dal vivo di una scheda pilota: a backend addormentato Google vede la pagina di errore (5 dicembre 2026).

### Piano per il pre-rendering

Il pre-rendering consegna a Google, ai social e agli assistenti AI una pagina HTML già completa, mentre i visitatori continuano a usare il sito React di oggi. È la correzione con il miglior rapporto tra impegno e risultato.

Dal 16 dicembre 2025 Netlify offre a tutti gli utenti l'estensione Prerender, che serve automaticamente HTML pre-renderizzato a crawler, agenti AI e servizi di anteprima, senza modificare il codice del sito. In alternativa esiste l'estensione di Prerender.io, un servizio esterno con un proprio abbonamento (fonte: changelog e documentazione di Netlify).

1. Rendere sempre attivo il backend su Render: senza i dati dell'API anche la pagina pre-renderizzata resterebbe vuota.
2. Installare l'estensione Prerender di Netlify per il sito monoposto.io e ripubblicare.
3. Controllare con il Controllo URL di Search Console che una scheda pilota mostri il testo completo.
4. Verificare che titolo, descrizione e immagine di anteprima cambino da pagina a pagina (oggi li imposta il browser tramite `useMetaPagina`).
5. Chiedere a Search Console di riconvalidare le pagine "Rilevata, ma attualmente non indicizzata" e ad AdSense una nuova revisione del sito.
6. Se l'estensione non basta, valutare React Router in modalità framework con pagine pre-generate in fase di build: soluzione più solida, ma con più lavoro.

### Prossimi passi consigliati

1. Rendere il backend sempre attivo, così le pagine rispondono subito anche a Google. Deciso il 5 dicembre 2026: Render Starter, 7 $ al mese, da valutare dopo qualche mese con i dati di Search Console.
2. Attivare il pre-rendering (vedi "Piano per il pre-rendering"), poi chiedere a Search Console di ricontrollare le pagine e ad AdSense una nuova revisione.
3. Aggiungere 2–3 nuovi Idols e testi originali nelle schede più importanti: AdSense valuta il contenuto scritto, non solo i dati.
4. Sostituire `og-image.png` e aggiornare `PRE-PUBBLICAZIONE.md`, chiudendo le voci già fatte.
5. Completare uno dei giochi "In arrivo", partendo da uno breve come Telemetry (più alto o più basso): si presta a Storie e sondaggi.

---

© 2026 Monoposto.io · Uso interno · MNP-TEC-01 v1.3
