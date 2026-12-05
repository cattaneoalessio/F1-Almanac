# Documentazione di progetto Monoposto.io

L'originale di ogni documento è il Google Doc nella cartella Drive **Monoposto.io**. Questa cartella ne contiene la copia Markdown, aggiornata a ogni modifica.

| Codice | Documento | Cartella Drive |
| --- | --- | --- |
| MNP-TEC-01 | [Analisi tecnica e avanzamento lavori](MNP-TEC-01.md) | 01 Tecnica |
| MNP-MKT-01 | [Piano Instagram di Monoposto.io](MNP-MKT-01.md) | 02 Marketing |
| MNP-FOR-01 | [Guida a Instagram e alla comunicazione social](MNP-FOR-01.md) | 03 Formazione |

## Regole

- Ogni documento ha un codice (`MNP-<AREA>-<NN>`), una scheda in prima pagina e un registro delle versioni.
- A ogni modifica: si aggiorna il Google Doc, si aumenta la versione nel registro, si rigenera la copia Markdown qui e in Drive (04 Markdown).
- Le copie Markdown si esportano dal Google Doc (originale) a ogni nuova versione.
- `strumenti/build.py` e `strumenti/src/` servono solo a creare nuovi documenti con lo stile comune (titoli blu, dettagli rossi #E8432E, Poppins e Inter); i sorgenti in `src/` sono fermi alla versione 1.0.
- I fogli di calcolo con dati economici (MNP-AMM-01) restano solo su Drive: il repository è pubblico.
- `assets/` contiene le immagini usate nei documenti.
