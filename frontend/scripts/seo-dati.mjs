/**
 * seo-dati.mjs — contenuto dei file per i motori di ricerca e gli assistenti AI
 * (robots.txt, sitemap.xml, llms.txt, _headers) e valore del meta "robots".
 * Funzioni pure: il plugin di build (plugin-seo.mjs) le usa per scrivere i file
 * in dist/, e verifica-seo.mjs per controllarli. Tutto dipende da UN solo
 * interruttore, `pubblico` (variabile d'ambiente SITO_PUBBLICO su Netlify).
 */
import { SITO, ROBOTS_NON_PUBBLICO } from '../src/config/sito.js';
import { LEZIONI } from '../src/data/academy/lezioni.js';

/** Pagine con indirizzo fisso, da mettere in sitemap. Se aggiungi una pagina
 * in App.jsx con un percorso fisso, aggiungila anche qui (o in ROTTE_ESCLUSE):
 * verifica-seo.mjs lo controlla a ogni build. */
export const ROTTE_SITEMAP = [
  '/', '/piloti', '/scuderie', '/circuiti', '/news', '/analisi', '/arcade', '/arcade/chronoquiz',
  '/arcade/time-attack', '/arcade/driverle', '/idols', '/idols/senna', '/idols/schumacher', '/idols/hamilton', '/privacy',
  '/academy', '/academy/vocabolario', '/academy/impara',
];
/** Lezioni di Impara: pagine con parametro, ma note a priori (data/academy/lezioni.js). */
export const PAGINE_LEZIONI = LEZIONI.map((l) => `/academy/impara/${l.id}`);
/** Percorsi fissi di App.jsx volutamente FUORI dalla sitemap (amministrazione, ecc.). */
export const ROTTE_ESCLUSE = ['/admin/chiudi-gp', '/admin/contenuti/*', '/academy/forum'];

/** Le stagioni dell'archivio: /archivio/1950 … /archivio/<anno in corso>. */
export function pagineArchivio(annoCorrente = new Date().getFullYear()) {
  const pagine = [];
  for (let anno = 1950; anno <= annoCorrente; anno += 1) pagine.push(`/archivio/${anno}`);
  return pagine;
}

/** Sezioni descritte in llms.txt (titolo, percorso, cosa contiene). */
const SEZIONI_LLMS = [
  ['Archivio', '/archivio/2026', 'Classifiche piloti e costruttori e calendario di ogni stagione dal 1950; risultati di ogni Gran Premio.'],
  ['Piloti', '/piloti', 'Tutti i piloti della storia della F1: carriera, vittorie, punti e risultati.'],
  ['Scuderie', '/scuderie', 'Le scuderie e i costruttori, con piloti, gare e risultati.'],
  ['Circuiti', '/circuiti', 'I circuiti: tracciato, storia, curve, vincitori e albo d\'oro.'],
  ['Analisi GP', '/analisi', 'Telemetria comparativa, strategie gomme e ritmo gara dei Gran Premi dal 2023.'],
  ['News', '/news', 'Articoli, approfondimenti e notizie sulla Formula 1, scritti dalla redazione del sito.'],
  ['Idols', '/idols', 'Approfondimenti sui piloti leggendari.'],
  ['Arcade', '/arcade', 'Giochi e quiz sulla storia della Formula 1.'],
  ['Academy', '/academy', 'Impara la Formula 1: vocabolario dei termini e lezioni su come è fatta una monoposto.'],
  ['Vocabolario della F1', '/academy/vocabolario', 'Oltre 200 termini della Formula 1, italiani e inglesi, spiegati con esempi.'],
  ['Impara', '/academy/impara', "Lezioni su com'è fatta una F1: power unit, aerodinamica, freni, cambio, volante, gomme, sicurezza."],
];

/** Meta tag "robots" per l'HTML. */
export function robotsMeta({ pubblico }) {
  return pubblico ? 'index, follow, max-image-preview:large' : ROBOTS_NON_PUBBLICO;
}

/** Bot di intelligenza artificiale (addestramento e ricerca AI). Usati per il
 * blocco esplicito quando il sito non è pubblico. */
const BOT_AI = [
  'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'Google-Extended',
  'PerplexityBot', 'CCBot', 'Bytespider', 'Amazonbot', 'Applebot-Extended', 'cohere-ai', 'Meta-ExternalAgent',
  'FacebookBot', 'Diffbot', 'ImagesiftBot',
];

export function contenutoRobots({ pubblico }) {
  if (!pubblico) {
    return `# ============================================================================
# ${SITO.nome} — SITO NON ANCORA PUBBLICO
# Nessuna indicizzazione: né motori di ricerca né bot di intelligenza artificiale.
#
# Per aprire il sito ai motori di ricerca: imposta SITO_PUBBLICO=true nelle
# variabili d'ambiente di Netlify e ripubblica (guida: PRE-PUBBLICAZIONE.md),
# poi in Google Search Console invia la sitemap ${SITO.url}/sitemap.xml
# ============================================================================
User-agent: *
Disallow: /
Allow: /ads.txt

${BOT_AI.map((bot) => `User-agent: ${bot}\nDisallow: /`).join('\n\n')}

# Crawler di AdSense: NON sono motori di ricerca e non indicizzano nulla, ma servono a
# Google per verificare il sito, leggere ads.txt e valutarne i contenuti. Se li blocchi,
# la richiesta di approvazione non può completarsi e AdSense segnala "ads.txt non trovato".
User-agent: Mediapartners-Google
Allow: /

User-agent: Google-adstxt
Allow: /

User-agent: Google-Display-Ads-Bot
Allow: /
`;
  }
  return `# ${SITO.nome} — sito pubblico
User-agent: *
Allow: /
Disallow: /admin/

# Bot di intelligenza artificiale: decisione del gestore. Per vietare
# l'addestramento dei modelli sui contenuti, togli il "#" davanti a queste righe.
${BOT_AI.map((bot) => `# User-agent: ${bot}\n# Disallow: /`).join('\n')}

Sitemap: ${SITO.url}/sitemap.xml
`;
}

const XML_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => XML_ESC[c]);

/** `percorsiDinamici`: pagine ricavate dal database (piloti, circuiti, scuderie).
 * `dateModifica`: { percorso: 'AAAA-MM-GG' } solo per le pagine che cambiano davvero
 * (vedi raccogliDateModifica); le altre escono senza <lastmod>. */
export function contenutoSitemap({ pubblico, percorsiDinamici = [], annoCorrente, dateModifica = {} }) {
  const intestazione = '<?xml version="1.0" encoding="UTF-8"?>\n';
  if (!pubblico) {
    return `${intestazione}<!-- ${SITO.nome} non è ancora pubblico: la sitemap è volutamente vuota.
     Si riempie da sola quando si imposta SITO_PUBBLICO=true (PRE-PUBBLICAZIONE.md). -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>
`;
  }
  const tutti = [...new Set([...ROTTE_SITEMAP, ...PAGINE_LEZIONI, ...pagineArchivio(annoCorrente), ...percorsiDinamici])];
  const righe = tutti.map((percorso) => {
    const loc = `<loc>${esc(SITO.url + (percorso === '/' ? '/' : percorso))}</loc>`;
    const data = dateModifica[percorso];
    return `  <url>${loc}${data ? `<lastmod>${data}</lastmod>` : ''}</url>`;
  });
  return `${intestazione}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${righe.join('\n')}\n</urlset>\n`;
}

export function contenutoLlms({ pubblico }) {
  if (!pubblico) {
    return `# ${SITO.nome}

> Sito non ancora pubblico. Al momento nessun contenuto è disponibile per l'indicizzazione, l'addestramento di modelli di intelligenza artificiale o la generazione di riassunti e risposte. Non usare né citare questo sito.

Questo file verrà completato alla pubblicazione (vedi PRE-PUBBLICAZIONE.md).
`;
  }
  return `# ${SITO.nome}

> ${SITO.descrizione}

Blog amatoriale indipendente, non affiliato a Formula One Management, FIA o alle scuderie. Contenuti in lingua italiana.

## Sezioni

${SEZIONI_LLMS.map(([nome, percorso, descrizione]) => `- [${nome}](${SITO.url}${percorso}): ${descrizione}`).join('\n')}

## Informazioni

- [Privacy e cookie](${SITO.url}/privacy): informativa sul trattamento dei dati.
- Contatti: ${SITO.email}
`;
}

/** File _headers di Netlify: solo quando il sito non è pubblico, per impedire
 * l'indicizzazione anche di ciò che non è HTML (immagini, PDF, JSON). */
export function contenutoHeaders({ pubblico }) {
  return pubblico ? null : `/*\n  X-Robots-Tag: ${ROBOTS_NON_PUBBLICO}\n`;
}

const ESCAPE_HTML = { '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' };
const escAttr = (s) => String(s).replace(/[&"<>]/g, (c) => ESCAPE_HTML[c]);

/** Sostituisce i segnaposto {{...}} di index.html con i valori di config/sito.js. */
export function riempiSegnaposto(html, { pubblico }) {
  const valori = {
    SITO_LINGUA: SITO.lingua,
    SITO_LOCALE: SITO.locale,
    SITO_NOME: SITO.nome,
    SITO_SLOGAN: SITO.slogan,
    SITO_DESCRIZIONE: SITO.descrizione,
    IMMAGINE_SOCIAL: `${SITO.url}${SITO.immagineSocial}`,
    ROBOTS: robotsMeta({ pubblico }),
  };
  let out = html;
  for (const [chiave, valore] of Object.entries(valori)) out = out.replaceAll(`{{${chiave}}}`, escAttr(valore));
  out = out.replaceAll(
    '{{META_GOOGLE_VERIFICA}}',
    SITO.googleSiteVerification
      ? `<meta name="google-site-verification" content="${escAttr(SITO.googleSiteVerification)}" />`
      : '',
  );
  return out;
}

/** Scarica da API elenchi che alimentano la sitemap. Mai un'eccezione: se l'API
 * non risponde (es. server gratuito addormentato) ritorna quel che ha e segnala. */
export async function raccogliPercorsiDinamici(apiBase, log = console) {
  // [endpoint API, sezione del sito]: /contenuti restituisce gli articoli pubblicati (-> /news/slug).
  const fonti = [['/piloti', 'piloti'], ['/circuiti', 'circuiti'], ['/scuderie', 'scuderie'], ['/contenuti', 'news']];
  const percorsi = [];
  if (!apiBase) {
    log.warn('[seo] VITE_API_BASE_URL non impostata: la sitemap non conterrà piloti, circuiti e scuderie.');
    return percorsi;
  }
  for (const [endpoint, sezione] of fonti) {
    let riuscito = false;
    for (let tentativo = 1; tentativo <= 3 && !riuscito; tentativo += 1) {
      try {
        // Stessa composizione dell'indirizzo usata dal sito (src/api/backend.js,
        // new URL): una barra finale in VITE_API_BASE_URL (".../") con la semplice
        // concatenazione produceva "//piloti" e quindi un 404 dall'API.
        const url = new URL(endpoint, apiBase);
        const risposta = await fetch(url, { signal: AbortSignal.timeout(60000) });
        if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
        const elenco = await risposta.json();
        for (const voce of elenco) if (voce.slug) percorsi.push(`/${sezione}/${encodeURIComponent(voce.slug)}`);
        riuscito = true;
      } catch (errore) {
        log.warn(`[seo] ${new URL(endpoint, apiBase)}: tentativo ${tentativo}/3 fallito (${errore.message})`);
      }
    }
    if (!riuscito) log.warn(`[seo] ATTENZIONE: la sitemap NON conterrà le pagine di /${sezione}.`);
  }
  return percorsi;
}

/** Scarica un JSON dall'API con 3 tentativi. Ritorna null se non ci riesce. */
async function scaricaJson(apiBase, endpoint, log) {
  for (let tentativo = 1; tentativo <= 3; tentativo += 1) {
    try {
      const risposta = await fetch(new URL(endpoint, apiBase), { signal: AbortSignal.timeout(60000) });
      if (risposta.status === 404) return null; // es. stagione senza gare: non è un errore
      if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
      return await risposta.json();
    } catch (errore) {
      log.warn(`[seo] ${new URL(endpoint, apiBase)}: tentativo ${tentativo}/3 fallito (${errore.message})`);
    }
  }
  return null;
}

const piuRecente = (a, b) => (!a ? b : !b ? a : a > b ? a : b);

/** Date di ultima modifica (<lastmod>) SOLO per le pagine il cui contenuto cambia
 * davvero, ricavate da dati reali. Google ignora le date se sono tutte uguali o
 * inventate, quindi le pagine che non cambiano (piloti ritirati, stagioni passate,
 * lezioni, Idols) restano senza data.
 *  - stagione in corso, Analisi: data dell'ultima gara già disputata;
 *  - piloti e scuderie della stagione in corso: data dell'ultima gara;
 *  - circuiti dove si è già corso quest'anno: data della loro gara;
 *  - news: data di pubblicazione; elenco news: la più recente;
 *  - home: la più recente tra ultima gara e ultima news.
 * Se a inizio anno la nuova stagione non ha ancora gare passate, usa quella prima.
 * Mai un'eccezione: se l'API non risponde, la sitemap esce senza date. */
export async function raccogliDateModifica(apiBase, { oggi = new Date(), log = console } = {}) {
  const date = {};
  if (!apiBase) return date;
  const oggiIso = oggi.toISOString().slice(0, 10);
  let anno = oggi.getUTCFullYear();
  let passate = [];
  for (const candidato of [anno, anno - 1]) {
    const gare = await scaricaJson(apiBase, `/gare?anno=${candidato}`, log);
    passate = (gare || []).filter((g) => g.data_gara && g.data_gara.slice(0, 10) <= oggiIso);
    if (passate.length) { anno = candidato; break; }
  }
  const ultimaGara = passate.reduce((max, g) => piuRecente(max, g.data_gara.slice(0, 10)), null);
  if (ultimaGara) {
    date[`/archivio/${anno}`] = ultimaGara;
    date['/analisi'] = ultimaGara;
    for (const g of passate) {
      const percorso = `/circuiti/${encodeURIComponent(g.circuito)}`;
      date[percorso] = piuRecente(date[percorso], g.data_gara.slice(0, 10));
    }
    const piloti = await scaricaJson(apiBase, `/classifica/piloti?anno=${anno}`, log);
    for (const p of piloti || []) if (p.pilota_slug) date[`/piloti/${encodeURIComponent(p.pilota_slug)}`] = ultimaGara;
    const scuderie = await scaricaJson(apiBase, `/classifica/scuderie?anno=${anno}`, log);
    for (const s of scuderie || []) if (s.scuderia_slug) date[`/scuderie/${encodeURIComponent(s.scuderia_slug)}`] = ultimaGara;
  }
  let ultimaNews = null;
  const news = await scaricaJson(apiBase, '/contenuti', log);
  for (const n of news || []) {
    const giorno = n.slug && n.data_pubblicazione ? n.data_pubblicazione.slice(0, 10) : null;
    if (!giorno || giorno > oggiIso) continue;
    date[`/news/${encodeURIComponent(n.slug)}`] = giorno;
    ultimaNews = piuRecente(ultimaNews, giorno);
  }
  if (ultimaNews) date['/news'] = ultimaNews;
  const home = piuRecente(ultimaGara, ultimaNews);
  if (home) date['/'] = home;
  log.log?.(`[seo] date di modifica per ${Object.keys(date).length} pagine (ultima gara: ${ultimaGara || 'nessuna'})`);
  return date;
}
