/**
 * ============================================================================
 *  N-GRAM ANALÝZA VYHLEDÁVACÍCH DOTAZŮ — Google Ads Script
 * ============================================================================
 *
 *  Rozloží vyhledávací dotazy na 1-, 2- a 3-gramy, sečte jejich výkon
 *  a najde vzorce, které utrácejí bez konverzí. Jednotlivý dotaz je šum,
 *  „zdarma" ve 40 různých dotazech je signál.
 *
 *  Verdikt stojí na statistické významnosti, ne na prahu útraty:
 *    - NEKONVERTUJE   0 konverzí a pravděpodobnost, že je to náhoda, je pod ALPHA
 *                     (binomický test proti konverznímu poměru účtu)
 *    - NEEFEKTIVNÍ    konvertuje, ale horní mez konverzního poměru (Wilson, 95 %)
 *                     je pod poměrem potřebným pro cílové CPA
 *    - MÁLO DAT       utrácí, ale na verdikt zatím nemá dost kliků
 *
 *  Výstup: Google Sheet (n-gramy, kandidáti na vylučující slova, souhrn).
 *  Volitelně zapíše kandidáty do sdíleného seznamu vylučujících slov.
 *
 *  INSTALACE
 *    1. Google Ads → Nástroje → Hromadné akce → Skripty → +
 *    2. Vlož celý soubor, v CONFIG vyplň aspoň SPREADSHEET_URL (nebo nech
 *       prázdné, skript si Sheet založí sám a URL vypíše do logu)
 *    3. Autorizovat → Náhled → zkontroluj log
 *    4. Naplánovat týdně
 *
 *  🔴 VE VÝCHOZÍM NASTAVENÍ SKRIPT POUZE ČTE. Zápis do seznamu vylučujících
 *  slov je vypnutý a i po zapnutí první běh jen vypíše, co by přidal.
 *
 *  Autor: Karel Huk — https://karelhuk.cz
 *  Licence MIT. Software je poskytován „tak jak je", bez záruky.
 */

// ============================================================================
//  NASTAVENÍ
// ============================================================================

const CONFIG = {

  // --- výstup ---
  SPREADSHEET_URL: '',          // prázdné = založí nový Sheet a URL vypíše do logu
  EMAIL: '',                    // souhrn e-mailem; víc adres oddělte čárkou; prázdné = neposílat

  // --- okno ---
  LOOKBACK_DAYS: 90,            // 30–90; delší okno = víc signálu, ale starší vzorce
  LAG_DAYS: 3,                  // posledních N dní vynechat, konverze se ještě doúčtovávají

  // --- rozsah ---
  CAMPAIGN_NAME_CONTAINS: '',   // prázdné = všechny kampaně
  CAMPAIGN_NAME_EXCLUDES: ['brand'],  // brandové kampaně mají jinou ekonomiku, necháme je stranou
  NGRAM_SIZES: [1, 2, 3],

  // --- prahy ---
  MIN_COST: 300,                // „utratil víc než X" v měně účtu; pod tím n-gram neřešíme
  MIN_CLICKS: 10,               // pod tím nemá cenu počítat statistiku
  MIN_DISTINCT_TERMS: 2,        // n-gram musí být aspoň ve 2 dotazech, jinak je to jen dotaz
  ALPHA: 0.05,                  // hladina významnosti; 0.05 = 5% šance, že verdikt je náhoda
  TARGET_CPA: 0,                // 0 = odvodí z účtu (průměrné CPA × CPA_MULTIPLIER)
  CPA_MULTIPLIER: 2,            // „neefektivní" = CPA hůř než 2× průměr účtu

  // --- jazyk ---
  // Slova, která samostatně nenesou záměr. Jako 1-gram se nehlásí,
  // ve 2- a 3-gramech zůstávají („jak opravit" je vzorec, „jak" ne).
  STOPWORDS: [
    'a', 'i', 'v', 've', 'na', 'do', 'z', 'ze', 's', 'se', 'k', 'ke', 'o', 'u', 'po', 'pro', 'za',
    'je', 'to', 'jak', 'co', 'kde', 'kdy', 'nebo', 'ani', 'the', 'and', 'for', 'of', 'in', 'to', 'how'
  ],

  // Slova, která skript NIKDY nenavrhne jako vylučující (brand, klíčové kategorie).
  PROTECTED_TERMS: [],

  // --- zápis vylučujících slov; ve výchozím stavu vypnuto ---
  NEGATIVE_LIST: {
    ENABLED: false,             // hlavní vypínač
    DRY_RUN: true,              // jen vypíše, co by přidal; nech aspoň na jeden běh
    LIST_NAME: 'N-gram analýza — nekonvertující vzorce',
    MATCH_TYPE: 'PHRASE',       // PHRASE nebo EXACT; BROAD u vylučujících slov nedoporučuji
    ONLY_VERDICT: 'NEKONVERTUJE', // do seznamu jdou jen statisticky významné nulové n-gramy
    MAX_NEW_PER_RUN: 50         // strop přidaných slov za jeden běh
  },

  MAX_ROWS_IN_SHEET: 5000
};

// Odkaz na web autora. UTM odliší v GA4 návštěvy z e-mailu a Sheetu od přímých.
const AUTHOR_URL = 'https://karelhuk.cz/';
const UTM_CONTENT = 'ngram-analysis';

// ============================================================================
//  VSTUPNÍ BOD
// ============================================================================

function main() {
  const account = AdsApp.currentAccount();
  const currency = account.getCurrencyCode();
  const tz = account.getTimeZone();
  const range = dateRange(new Date(), tz, CONFIG.LOOKBACK_DAYS, CONFIG.LAG_DAYS);
  Logger.log(`Účet: ${account.getName()} (${account.getCustomerId()}), okno ${range.from} .. ${range.to}`);

  const terms = fetchSearchTerms(range);
  Logger.log(`Vyhledávacích dotazů: ${terms.length}`);
  if (!terms.length) {
    Logger.log('Žádná data v okně, konec.');
    return;
  }

  const analysis = analyze(terms, CONFIG);
  Logger.log(`N-gramů nad prahem: ${analysis.rows.length}, kandidátů na vyloučení: ${analysis.candidates.length}`);

  const keywords = fetchKeywordTexts();
  markKeywordCollisions(analysis.candidates, keywords);

  const sheetUrl = writeToSheet(analysis, range, currency);
  Logger.log(`Výsledky: ${sheetUrl}`);

  const negResult = applyNegativeList(analysis.candidates, CONFIG.NEGATIVE_LIST);
  if (negResult) Logger.log(negResult);

  if (CONFIG.EMAIL) sendSummaryEmail(analysis, range, currency, sheetUrl, negResult);
}

// ============================================================================
//  DATA (Google Ads)
// ============================================================================

function fetchSearchTerms(range) {
  const query = `
    SELECT search_term_view.search_term, campaign.name,
           metrics.impressions, metrics.clicks, metrics.cost_micros,
           metrics.conversions, metrics.conversions_value
    FROM search_term_view
    WHERE segments.date BETWEEN '${range.from}' AND '${range.to}'
      AND metrics.impressions > 0`;

  // Stejný dotaz se vrací za každou sestavu zvlášť — sčítáme na úroveň textu.
  const byTerm = new Map();
  const rows = AdsApp.search(query);
  while (rows.hasNext()) {
    const r = rows.next();
    if (!campaignInScope(r.campaign.name, CONFIG)) continue;
    const text = normalizeTerm(r.searchTermView.searchTerm);
    const t = byTerm.get(text) || { term: text, impressions: 0, clicks: 0, cost: 0, conversions: 0, value: 0 };
    t.impressions += Number(r.metrics.impressions) || 0;
    t.clicks += Number(r.metrics.clicks) || 0;
    t.cost += (Number(r.metrics.costMicros) || 0) / 1e6;
    t.conversions += Number(r.metrics.conversions) || 0;
    t.value += Number(r.metrics.conversionsValue) || 0;
    byTerm.set(text, t);
  }
  return [...byTerm.values()];
}

function fetchKeywordTexts() {
  const query = `
    SELECT ad_group_criterion.keyword.text
    FROM ad_group_criterion
    WHERE ad_group_criterion.type = 'KEYWORD'
      AND ad_group_criterion.negative = FALSE
      AND ad_group_criterion.status = 'ENABLED'
      AND ad_group.status = 'ENABLED'
      AND campaign.status = 'ENABLED'`;
  const texts = [];
  const rows = AdsApp.search(query);
  while (rows.hasNext()) texts.push(normalizeTerm(rows.next().adGroupCriterion.keyword.text));
  return texts;
}

// ============================================================================
//  ANALÝZA (čisté funkce, testované v test/)
// ============================================================================

/** Hlavní výpočet: dotazy → n-gramy → statistika → verdikty. */
function analyze(terms, cfg) {
  const totals = sumMetrics(terms);
  const baselineCvr = totals.clicks > 0 ? totals.conversions / totals.clicks : 0;
  const accountCpa = totals.conversions > 0 ? totals.cost / totals.conversions : 0;
  const targetCpa = cfg.TARGET_CPA > 0 ? cfg.TARGET_CPA : accountCpa * cfg.CPA_MULTIPLIER;

  const grams = aggregateNgrams(terms, cfg.NGRAM_SIZES, new Set(cfg.STOPWORDS));
  const protectedSet = new Set(cfg.PROTECTED_TERMS.map(normalizeTerm));

  const rows = [];
  for (const g of grams.values()) {
    if (g.cost < cfg.MIN_COST || g.termCount < cfg.MIN_DISTINCT_TERMS) continue;
    const stats = classify(g, { baselineCvr, targetCpa, alpha: cfg.ALPHA, minClicks: cfg.MIN_CLICKS });
    rows.push(Object.assign(g, stats, { isProtected: containsProtected(g.ngram, protectedSet) }));
  }
  rows.sort((a, b) => b.cost - a.cost);

  const flagged = rows.filter(r => (r.verdict === 'NEKONVERTUJE' || r.verdict === 'NEEFEKTIVNÍ') && !r.isProtected);
  const candidates = dropSubsumed(flagged);

  return { totals, baselineCvr, accountCpa, targetCpa, rows, candidates };
}

/** Malá písmena, jednotné mezery. Diakritiku ponecháváme: „pračka" ≠ „pracka" v datech Google Ads. */
function normalizeTerm(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function tokenize(text) {
  return normalizeTerm(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/**
 * N-gramy jednoho dotazu. Každý n-gram se v dotazu počítá JEDNOU —
 * „kolo kolo" nesmí zdvojit útratu 1-gramu „kolo".
 */
function extractNgrams(text, sizes, stopwords) {
  const tokens = tokenize(text);
  const out = new Set();
  for (const n of sizes) {
    for (let i = 0; i + n <= tokens.length; i++) {
      const slice = tokens.slice(i, i + n);
      // Samotné číslo („16", „2026") je velikost, rok nebo model — jako vylučující slovo nebezpečné.
      if (n === 1 && (stopwords.has(slice[0]) || /^\d+$/.test(slice[0]))) continue;
      if (slice.every(t => stopwords.has(t))) continue;
      out.add(slice.join(' '));
    }
  }
  return out;
}

function aggregateNgrams(terms, sizes, stopwords) {
  const grams = new Map();
  for (const t of terms) {
    for (const ngram of extractNgrams(t.term, sizes, stopwords)) {
      let g = grams.get(ngram);
      if (!g) {
        g = { ngram, n: ngram.split(' ').length, impressions: 0, clicks: 0, cost: 0, conversions: 0, value: 0, termCount: 0, topTerms: [] };
        grams.set(ngram, g);
      }
      g.impressions += t.impressions;
      g.clicks += t.clicks;
      g.cost += t.cost;
      g.conversions += t.conversions;
      g.value += t.value;
      g.termCount += 1;
      keepTopTerms(g.topTerms, t, 3);
    }
  }
  return grams;
}

function keepTopTerms(list, term, limit) {
  list.push({ term: term.term, cost: term.cost });
  list.sort((a, b) => b.cost - a.cost);
  if (list.length > limit) list.length = limit;
}

/**
 * Verdikt pro jeden n-gram.
 *
 * NEKONVERTUJE: kdyby n-gram konvertoval jako zbytek účtu (baselineCvr),
 * pravděpodobnost nula konverzí na N kliků je (1 − p)^N. Když je pod ALPHA,
 * nula není smůla, ale vzorec.
 *
 * NEEFEKTIVNÍ: pro cílové CPA potřebuje n-gram CVR ≥ CPC / cílové CPA.
 * Když i horní mez 95% Wilsonova intervalu jeho CVR leží pod touto hranicí,
 * cílového CPA nedosáhne ani při příznivém výkladu dat.
 */
function classify(g, { baselineCvr, targetCpa, alpha, minClicks }) {
  const cpa = g.conversions > 0 ? g.cost / g.conversions : null;
  const cvr = g.clicks > 0 ? g.conversions / g.clicks : 0;
  const cpc = g.clicks > 0 ? g.cost / g.clicks : 0;
  const expectedConversions = g.clicks * baselineCvr;
  const base = { cpa, cvr, cpc, expectedConversions, pValue: null, verdict: 'OK', wasteEstimate: 0 };

  if (g.clicks < minClicks || baselineCvr <= 0) return Object.assign(base, { verdict: 'MÁLO DAT' });

  if (g.conversions < 0.5) {
    const pValue = probZeroConversions(g.clicks, baselineCvr);
    const verdict = pValue < alpha ? 'NEKONVERTUJE' : 'MÁLO DAT';
    return Object.assign(base, { pValue, verdict, wasteEstimate: verdict === 'NEKONVERTUJE' ? g.cost : 0 });
  }

  if (targetCpa > 0 && cpa > targetCpa) {
    const requiredCvr = cpc / targetCpa;
    const upper = wilsonUpper(g.conversions, g.clicks, 1.96);
    if (upper < requiredCvr) {
      // Kolik by n-gram utratil navíc oproti cílovému CPA při stejných konverzích.
      return Object.assign(base, { verdict: 'NEEFEKTIVNÍ', wasteEstimate: g.cost - g.conversions * targetCpa });
    }
  }
  return base;
}

/** P(0 konverzí | N kliků, p) = (1 − p)^N, počítáno v logaritmech kvůli přesnosti. */
function probZeroConversions(clicks, p) {
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  return Math.exp(clicks * Math.log1p(-p));
}

/** Horní mez Wilsonova intervalu pro poměr k/n. */
function wilsonUpper(k, n, z) {
  if (n <= 0) return 1;
  const p = k / n;
  const z2 = z * z;
  const centre = p + z2 / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n);
  return Math.min(1, (centre + margin) / (1 + z2 / n));
}

/**
 * Když je nahlášené „jak opravit", je zbytečné vylučovat i „jak opravit pračku" —
 * frázové vyloučení kratšího n-gramu ho pokryje. Ponecháme nejkratší pokrývající.
 */
function dropSubsumed(flagged) {
  const sorted = [...flagged].sort((a, b) => a.n - b.n || b.cost - a.cost);
  const kept = [];
  for (const row of sorted) {
    // Kryje jen n-gram se stejným verdiktem: neefektivní „kolo" nesmí schovat
    // nekonvertující „kolo zdarma", to by pak do seznamu vylučujících slov nedošlo.
    const coveredBy = kept.find(k => k.verdict === row.verdict && containsPhrase(row.ngram, k.ngram));
    if (coveredBy) {
      row.coveredBy = coveredBy.ngram;
      continue;
    }
    kept.push(row);
  }
  return kept.sort((a, b) => b.wasteEstimate - a.wasteEstimate);
}

/** Obsahuje fráze `haystack` celou slovní sekvenci `needle`? */
function containsPhrase(haystack, needle) {
  return ` ${haystack} `.includes(` ${needle} `);
}

function containsProtected(ngram, protectedSet) {
  for (const p of protectedSet) if (containsPhrase(ngram, p) || containsPhrase(p, ngram)) return true;
  return false;
}

/**
 * Vylučující frázové slovo, které je součástí aktivního klíčového slova,
 * by zablokovalo vlastní provoz. Takové kandidáty označíme a do seznamu nepustíme.
 */
function markKeywordCollisions(candidates, keywordTexts) {
  for (const c of candidates) {
    const hit = keywordTexts.find(kw => containsPhrase(kw, c.ngram));
    if (hit) c.keywordCollision = hit;
  }
}

function sumMetrics(terms) {
  return terms.reduce((s, t) => ({
    impressions: s.impressions + t.impressions,
    clicks: s.clicks + t.clicks,
    cost: s.cost + t.cost,
    conversions: s.conversions + t.conversions,
    value: s.value + t.value
  }), { impressions: 0, clicks: 0, cost: 0, conversions: 0, value: 0 });
}

function campaignInScope(name, cfg) {
  const lower = String(name || '').toLowerCase();
  if (cfg.CAMPAIGN_NAME_CONTAINS && !lower.includes(cfg.CAMPAIGN_NAME_CONTAINS.toLowerCase())) return false;
  return !cfg.CAMPAIGN_NAME_EXCLUDES.some(x => x && lower.includes(x.toLowerCase()));
}

/** Okno [dnes − lag − lookback + 1, dnes − lag] v časové zóně účtu. */
function dateRange(now, tz, lookbackDays, lagDays) {
  const fmt = d => (typeof Utilities !== 'undefined'
    ? Utilities.formatDate(d, tz, 'yyyy-MM-dd')
    : d.toISOString().slice(0, 10));
  const day = 24 * 3600 * 1000;
  const to = new Date(now.getTime() - lagDays * day);
  const from = new Date(to.getTime() - (lookbackDays - 1) * day);
  return { from: fmt(from), to: fmt(to) };
}

// ============================================================================
//  VÝSTUP
// ============================================================================

function writeToSheet(analysis, range, currency) {
  const ss = CONFIG.SPREADSHEET_URL
    ? SpreadsheetApp.openByUrl(CONFIG.SPREADSHEET_URL)
    : SpreadsheetApp.create(`N-gram analýza — ${AdsApp.currentAccount().getName()}`);

  const round = (v, d = 2) => (v === null || v === undefined ? '' : Math.round(v * 10 ** d) / 10 ** d);

  writeTab(ss, 'Kandidáti na vyloučení', [
    ['N-gram', 'Verdikt', `Útrata (${currency})`, `Odhad plýtvání (${currency})`, 'Kliky', 'Konverze',
      'Očekávané konverze', 'p-hodnota', 'Počet dotazů', 'Koliduje s klíčovým slovem', 'Příklady dotazů'],
    ...analysis.candidates.map(r => [
      r.ngram, r.verdict, round(r.cost), round(r.wasteEstimate), r.clicks, round(r.conversions),
      round(r.expectedConversions), round(r.pValue, 4), r.termCount, r.keywordCollision || '',
      r.topTerms.map(t => t.term).join(' | ')
    ])
  ]);

  writeTab(ss, 'Všechny n-gramy', [
    ['N-gram', 'n', 'Verdikt', 'Imprese', 'Kliky', `Útrata (${currency})`, 'Konverze', `Hodnota (${currency})`,
      `CPA (${currency})`, 'CVR', 'p-hodnota', 'Počet dotazů', 'Pokryto n-gramem', 'Chráněný'],
    ...analysis.rows.slice(0, CONFIG.MAX_ROWS_IN_SHEET).map(r => [
      r.ngram, r.n, r.verdict, r.impressions, r.clicks, round(r.cost), round(r.conversions), round(r.value),
      round(r.cpa), round(r.cvr, 4), round(r.pValue, 4), r.termCount, r.coveredBy || '', r.isProtected ? 'ano' : ''
    ])
  ]);

  const waste = analysis.candidates.reduce((s, r) => s + r.wasteEstimate, 0);
  writeTab(ss, 'Souhrn', [
    ['Položka', 'Hodnota'],
    ['Okno', `${range.from} .. ${range.to}`],
    ['Útrata v analyzovaných dotazech', round(analysis.totals.cost)],
    ['Konverze', round(analysis.totals.conversions)],
    ['Konverzní poměr účtu (základ testu)', round(analysis.baselineCvr, 4)],
    ['Cílové CPA pro test neefektivity', round(analysis.targetCpa)],
    ['Hladina významnosti (ALPHA)', CONFIG.ALPHA],
    ['N-gramů nad prahem', analysis.rows.length],
    ['Kandidátů na vyloučení', analysis.candidates.length],
    [`Odhad plýtvání za okno (${currency})`, round(waste)],
    ['Vygenerováno', new Date().toISOString()],
    ['Autor skriptu', `=HYPERLINK("${authorLink('google-sheets')}", "Karel Huk · karelhuk.cz")`]
  ]);

  return ss.getUrl();
}

function writeTab(ss, name, values) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  if (!values.length) return;
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, values[0].length).setFontWeight('bold');
}

function applyNegativeList(candidates, cfg) {
  if (!cfg.ENABLED) return null;

  const eligible = candidates
    .filter(c => c.verdict === cfg.ONLY_VERDICT && !c.keywordCollision)
    .slice(0, cfg.MAX_NEW_PER_RUN);
  const formatted = eligible.map(c => formatNegative(c.ngram, cfg.MATCH_TYPE));

  const lists = AdsApp.negativeKeywordLists().withCondition(`shared_set.name = '${cfg.LIST_NAME.replace(/'/g, "\\'")}'`).get();
  let list = lists.hasNext() ? lists.next() : null;
  const existing = new Set();
  if (list) {
    const it = list.negativeKeywords().get();
    while (it.hasNext()) existing.add(it.next().getText());
  }
  const toAdd = formatted.filter(k => !existing.has(k));

  if (cfg.DRY_RUN) return `DRY RUN: do seznamu „${cfg.LIST_NAME}" by přibylo ${toAdd.length} slov: ${toAdd.join(', ')}`;
  if (!toAdd.length) return 'Seznam vylučujících slov je aktuální, nic nového.';

  if (!list) list = AdsApp.newNegativeKeywordListBuilder().withName(cfg.LIST_NAME).build().getResult();
  list.addNegativeKeywords(toAdd);
  return `Do seznamu „${cfg.LIST_NAME}" přidáno ${toAdd.length} slov. Seznam k řádným kampaním připoj ručně.`;
}

function formatNegative(text, matchType) {
  if (matchType === 'EXACT') return `[${text}]`;
  if (matchType === 'PHRASE') return `"${text}"`;
  return text;
}

function sendSummaryEmail(analysis, range, currency, sheetUrl, negResult) {
  const waste = analysis.candidates.reduce((s, r) => s + r.wasteEstimate, 0);
  const top = analysis.candidates.slice(0, 15)
    .map(r => `  ${r.ngram.padEnd(30)} ${r.verdict.padEnd(13)} ${Math.round(r.cost)} ${currency}, ${r.clicks} kliků, ${r.conversions.toFixed(1)} konv.`)
    .join('\n');
  MailApp.sendEmail(CONFIG.EMAIL,
    `N-gram analýza: ${analysis.candidates.length} vzorců, odhad plýtvání ${Math.round(waste)} ${currency}`,
    `Účet: ${AdsApp.currentAccount().getName()}\nOkno: ${range.from} .. ${range.to}\n\n${top}\n\n` +
    `${negResult || ''}\n\nCelý výstup: ${sheetUrl}\n\n— Skript od Karla Huka, ${authorLink('email')}`);
}

/** Odkaz na autora s UTM. utm_source = kanál, kde se kliká; e-mail jde do kanálu Email, ostatní do Referral. */
function authorLink(source) {
  const medium = source === 'email' ? 'email' : 'referral';
  return `${AUTHOR_URL}?utm_source=${source}&utm_medium=${medium}&utm_campaign=github-scripts&utm_content=${UTM_CONTENT}`;
}

// Export pro testy v Node. V Google Ads `module` neexistuje, blok se přeskočí.
if (typeof module !== 'undefined') {
  module.exports = {
    analyze, normalizeTerm, tokenize, extractNgrams, aggregateNgrams, classify,
    probZeroConversions, wilsonUpper, dropSubsumed, containsPhrase, markKeywordCollisions,
    campaignInScope, dateRange, formatNegative, authorLink, CONFIG
  };
}
