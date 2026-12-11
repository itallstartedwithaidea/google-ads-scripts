/**
 * ============================================================================
 *  PREDIKTIVNÍ PACING ROZPOČTU + DETEKCE ANOMÁLIÍ CPA/ROAS — Google Ads Script
 * ============================================================================
 *
 *  Dvě hlídky v jednom skriptu, alert do Slacku, Teams nebo Google Chatu.
 *
 *  1) PACING — dočerpá měsíční rozpočet?
 *     Predikce = útrata od začátku měsíce
 *              + zbytek dneška podle hodinového profilu účtu
 *              + zbylé dny × run rate × váha dne v týdnu.
 *     Váhy dnů se počítají z posledních 8 celých týdnů, takže rozdíl mezi
 *     silným a slabým dnem v týdnu neudělá z běhu falešný alarm.
 *     Alert při odchylce predikce od rozpočtu nad PACING_TOLERANCE (15 %).
 *
 *  2) ANOMÁLIE — ujelo CPA nebo ROAS?
 *     Posledních 7 doúčtovaných dní proti rozdělení 7denních bloků
 *     z předchozích 8 týdnů. Alert při odchylce nad SIGMA (3σ).
 *     Bloky jsou celé týdny, takže srovnání je očištěné o den v týdnu.
 *     Pro kontext počítá i klouzavé CPA/ROAS 7 vs. 30 dní.
 *
 *  INSTALACE
 *    1. Google Ads (účet nebo MCC) → Nástroje → Hromadné akce → Skripty → +
 *    2. Vlož celý soubor, v CONFIG vyplň WEBHOOK_URL a MONTHLY_BUDGETS
 *    3. Autorizovat → Náhled → zkontroluj log
 *    4. Naplánovat každou hodinu (pacing) nebo denně (stačí na anomálie)
 *
 *  Skript nic v účtu nemění. Pouze čte a posílá upozornění.
 *
 *  Autor: Karel Huk — https://karelhuk.cz
 *  Licence MIT. Software je poskytován „tak jak je", bez záruky.
 */

// ============================================================================
//  NASTAVENÍ
// ============================================================================

const CONFIG = {

  // --- kam posílat ---
  WEBHOOK_URL: '',              // Slack incoming webhook, Teams Workflow URL nebo Google Chat webhook
  WEBHOOK_TYPE: 'SLACK',        // SLACK | TEAMS | GOOGLE_CHAT
  EMAIL: '',                    // záložní kanál; víc adres oddělte čárkou; prázdné = neposílat
  SPREADSHEET_URL: '',          // volitelné: přehled pacingu + log alertů (hlídá opakování)
  ALERT_COOLDOWN_HOURS: 24,     // stejný alert znovu nejdřív po N hodinách; funguje jen se SPREADSHEET_URL

  // --- rozsah ---
  ACCOUNT_IDS: [],              // jen MCC: ['1234567890', …]; prázdné = všechny účty
  CAMPAIGN_NAME_EXCLUDES: [],   // kampaně, které nehlídat

  // --- měsíční rozpočty (měna účtu) ---
  // Klíč = customer ID bez pomlček. Hodnota = měsíční strop celého účtu.
  ACCOUNT_MONTHLY_BUDGETS: {
    // '1234567890': 150000
  },
  // Klíč = název rozpočtu nebo kampaně. Hodnota = měsíční strop.
  MONTHLY_BUDGETS: {
    // 'PMax | Hlavní': 60000
  },
  // Rozpočty bez měsíčního stropu se hlídají proti denní rozpočet × dny v měsíci.
  // Nedočerpání takového rozpočtu je často v pořádku (kampaň rozpočtem není omezená),
  // proto na ně ve výchozím stavu alert nechodí — jen se ukážou v Sheetu.
  ALERT_ON_IMPLIED_BUDGETS: false,

  // --- pacing ---
  PACING_TOLERANCE: 0.15,       // alert při odchylce predikce od rozpočtu o víc než 15 %
  MIN_DAYS_ELAPSED: 3,          // první dny měsíce je predikce jen šum; nealertovat
  RUN_RATE_DAYS: 7,             // z kolika posledních dní se počítá run rate
  WEEKDAY_LOOKBACK_WEEKS: 8,    // z kolika celých týdnů se počítají váhy dnů v týdnu
  HOUR_PROFILE_DAYS: 28,        // z kolika dní se počítá hodinový profil útraty

  // --- anomálie ---
  ANOMALY: {
    RECENT_DAYS: 7,             // sledované okno; násobek 7, jinak se rozbije očištění o den v týdnu
    BASELINE_BLOCKS: 8,         // kolik předchozích 7denních bloků tvoří „normál"
    LAG_DAYS: 3,                // posledních N dní vynechat, konverze se ještě doúčtovávají
    SIGMA: 3,                   // práh odchylky ve směrodatných odchylkách
    MIN_CONVERSIONS: 15,        // v sledovaném okně; pod tím je CPA náhoda, ne signál
    MIN_BASELINE_BLOCKS: 4,     // kolik bloků s konverzemi je minimum pro výpočet σ
    ALERT_ON_IMPROVEMENT: false // true = hlásit i nečekaně DOBRÉ výkyvy (často chyba měření)
  }
};

// Odkaz na web autora. UTM odliší v GA4 návštěvy z alertů, e-mailu a Sheetu od přímých.
const AUTHOR_URL = 'https://karelhuk.cz/';
const UTM_CONTENT = 'budget-pacing-alerts';

// ============================================================================
//  VSTUPNÍ BOD
// ============================================================================

function main() {
  const alerts = [];
  const snapshots = [];

  if (typeof AdsManagerApp !== 'undefined') {
    let selector = AdsManagerApp.accounts();
    if (CONFIG.ACCOUNT_IDS.length) selector = selector.withIds(CONFIG.ACCOUNT_IDS.map(formatCustomerId));
    const accounts = selector.get();
    while (accounts.hasNext()) {
      const account = accounts.next();
      AdsManagerApp.select(account);
      try {
        const res = runAccount();
        alerts.push(...res.alerts);
        snapshots.push(...res.snapshot);
      } catch (e) {
        Logger.log(`CHYBA na účtu ${account.getCustomerId()}: ${e.message}`);
      }
    }
  } else {
    const res = runAccount();
    alerts.push(...res.alerts);
    snapshots.push(...res.snapshot);
  }

  const ss = CONFIG.SPREADSHEET_URL ? SpreadsheetApp.openByUrl(CONFIG.SPREADSHEET_URL) : null;
  if (ss) writeSnapshot(ss, snapshots);
  const fresh = ss ? filterCooldown(ss, alerts, CONFIG.ALERT_COOLDOWN_HOURS) : alerts;

  Logger.log(`Alertů: ${alerts.length}, k odeslání po cooldownu: ${fresh.length}`);
  fresh.forEach(a => Logger.log(`  [${a.type}] ${a.text}`));
  if (!fresh.length) return;

  notify(fresh);
  if (ss) logAlerts(ss, fresh);
}

function runAccount() {
  const account = AdsApp.currentAccount();
  const ctx = {
    customerId: account.getCustomerId().replace(/\D/g, ''),
    accountName: account.getName(),
    currency: account.getCurrencyCode(),
    today: Utilities.formatDate(new Date(), account.getTimeZone(), 'yyyy-MM-dd'),
    hour: Number(Utilities.formatDate(new Date(), account.getTimeZone(), 'H'))
  };

  const from = earliestNeededDate(ctx.today, CONFIG);
  const rows = fetchDailyRows(from, ctx.today);
  const cumShare = cumulativeHourShare(fetchHourRows(addDays(ctx.today, -CONFIG.HOUR_PROFILE_DAYS), addDays(ctx.today, -1)));

  const pacing = evaluatePacing(rows, ctx, cumShare, CONFIG);
  const anomalies = evaluateAnomalies(rows, ctx, CONFIG.ANOMALY);
  Logger.log(`${ctx.accountName}: ${pacing.entities.length} rozpočtů, ${pacing.alerts.length} pacing alertů, ${anomalies.length} anomálií`);

  return { alerts: [...pacing.alerts, ...anomalies], snapshot: pacing.entities.map(e => Object.assign({ account: ctx.accountName, currency: ctx.currency }, e)) };
}

// ============================================================================
//  DATA (Google Ads)
// ============================================================================

function fetchDailyRows(from, to) {
  const query = `
    SELECT segments.date, campaign.id, campaign.name, campaign.status,
           campaign_budget.resource_name, campaign_budget.name, campaign_budget.amount_micros,
           campaign_budget.explicitly_shared,
           metrics.cost_micros, metrics.conversions, metrics.conversions_value
    FROM campaign
    WHERE segments.date BETWEEN '${from}' AND '${to}'
      AND metrics.cost_micros > 0`;
  const out = [];
  const it = AdsApp.search(query);
  while (it.hasNext()) {
    const r = it.next();
    if (CONFIG.CAMPAIGN_NAME_EXCLUDES.some(x => x && r.campaign.name.toLowerCase().includes(x.toLowerCase()))) continue;
    out.push({
      date: r.segments.date,
      campaignId: String(r.campaign.id),
      campaignName: r.campaign.name,
      active: r.campaign.status === 'ENABLED',
      budgetId: r.campaignBudget.resourceName,
      budgetName: r.campaignBudget.explicitlyShared ? r.campaignBudget.name : r.campaign.name,
      dailyBudget: (Number(r.campaignBudget.amountMicros) || 0) / 1e6,
      cost: (Number(r.metrics.costMicros) || 0) / 1e6,
      conversions: Number(r.metrics.conversions) || 0,
      value: Number(r.metrics.conversionsValue) || 0
    });
  }
  return out;
}

function fetchHourRows(from, to) {
  const it = AdsApp.search(`
    SELECT segments.hour, metrics.cost_micros FROM customer
    WHERE segments.date BETWEEN '${from}' AND '${to}'`);
  const out = [];
  while (it.hasNext()) {
    const r = it.next();
    out.push({ hour: Number(r.segments.hour), cost: (Number(r.metrics.costMicros) || 0) / 1e6 });
  }
  return out;
}

// ============================================================================
//  PACING (čisté funkce, testované v test/)
// ============================================================================

function evaluatePacing(rows, ctx, cumShare, cfg) {
  const entities = [];
  const alerts = [];
  const monthStart = ctx.today.slice(0, 8) + '01';
  const dayOfMonth = Number(ctx.today.slice(8, 10));
  const lookbackFrom = addDays(lastSunday(ctx.today), -7 * cfg.WEEKDAY_LOOKBACK_WEEKS + 1);
  const accountDaily = sumByDate(rows);
  const accountWeights = weekdayWeights(accountDaily, lookbackFrom, lastSunday(ctx.today));

  // Pacing po rozpočtech: sdílený rozpočet je jedna entita, ne N kampaní.
  const budgets = groupBy(rows, r => r.budgetId);
  for (const [budgetId, budgetRows] of budgets) {
    const latest = budgetRows[budgetRows.length - 1];
    const campaigns = new Set(budgetRows.map(r => r.campaignName));
    const configured = lookupBudget(cfg.MONTHLY_BUDGETS, latest.budgetName, campaigns);
    const monthly = configured !== null ? configured : latest.dailyBudget * daysInMonth(ctx.today);
    const active = budgetRows.some(r => r.active && r.date >= addDays(ctx.today, -1));
    const daily = sumByDate(budgetRows);
    if (!Object.keys(daily).some(d => d >= monthStart) && !active) continue;

    const weights = hasFullHistory(daily, lookbackFrom, cfg.WEEKDAY_LOOKBACK_WEEKS)
      ? weekdayWeights(daily, lookbackFrom, lastSunday(ctx.today))
      : accountWeights;
    const f = forecastMonth(daily, ctx.today, ctx.hour, weights, cumShare, cfg.RUN_RATE_DAYS, active);
    const p = pacingStatus(f.forecast, monthly, cfg.PACING_TOLERANCE);
    const entity = {
      budget: latest.budgetName, source: configured !== null ? 'měsíční strop' : 'denní rozpočet × dny',
      monthlyBudget: monthly, mtd: f.mtd, forecast: f.forecast, deviation: p.deviation, status: p.status
    };
    entities.push(entity);

    const alertable = configured !== null || cfg.ALERT_ON_IMPLIED_BUDGETS;
    if (alertable && p.status !== 'OK' && dayOfMonth > cfg.MIN_DAYS_ELAPSED) {
      alerts.push(pacingAlert(ctx, entity));
    }
  }

  const accountBudget = cfg.ACCOUNT_MONTHLY_BUDGETS[ctx.customerId];
  if (accountBudget) {
    const active = rows.some(r => r.active && r.date >= addDays(ctx.today, -1));
    const f = forecastMonth(accountDaily, ctx.today, ctx.hour, accountWeights, cumShare, cfg.RUN_RATE_DAYS, active);
    const p = pacingStatus(f.forecast, accountBudget, cfg.PACING_TOLERANCE);
    const entity = { budget: 'CELÝ ÚČET', source: 'měsíční strop', monthlyBudget: accountBudget, mtd: f.mtd, forecast: f.forecast, deviation: p.deviation, status: p.status };
    entities.unshift(entity);
    if (p.status !== 'OK' && dayOfMonth > cfg.MIN_DAYS_ELAPSED) alerts.push(pacingAlert(ctx, entity));
  }
  return { entities, alerts };
}

/**
 * Predikce útraty do konce měsíce.
 *
 *   runRate  = útrata za posledních N dní ÷ součet vah těch dní
 *              (= útrata „průměrného" dne očištěná o den v týdnu)
 *   dnešek   = už utraceno + (1 − podíl dne, který už uplynul) × runRate × váha dneška
 *   budoucí  = runRate × Σ vah zbývajících dní v měsíci
 *
 * Podíl uplynulého dne bere z hodinového profilu účtu: v pilotním účtu bylo
 * v 10:00 utraceno 25 % dne, ne 42 %, jak by vyšlo lineárně.
 */
function forecastMonth(daily, today, hour, weights, cumShare, runRateDays, active) {
  const monthStart = today.slice(0, 8) + '01';
  let mtd = 0;
  for (const d in daily) if (d >= monthStart && d < today) mtd += daily[d];
  const todaySpent = daily[today] || 0;

  let recentCost = 0;
  let recentWeight = 0;
  for (let i = 1; i <= runRateDays; i++) {
    const d = addDays(today, -i);
    recentCost += daily[d] || 0;
    recentWeight += weights[weekday(d)];
  }
  const runRate = recentWeight > 0 ? recentCost / recentWeight : 0;

  let remainingToday = 0;
  let future = 0;
  if (active) {
    const doneShare = hour > 0 ? cumShare[hour - 1] : 0;
    remainingToday = (1 - doneShare) * runRate * weights[weekday(today)];
    const monthEnd = addDays(today.slice(0, 8) + String(daysInMonth(today)).padStart(2, '0'), 0);
    for (let d = addDays(today, 1); d <= monthEnd; d = addDays(d, 1)) future += runRate * weights[weekday(d)];
  }
  const forecast = mtd + todaySpent + remainingToday + future;
  return { mtd: mtd + todaySpent, todaySpent, runRate, remainingToday, future, forecast };
}

function pacingStatus(forecast, budget, tolerance) {
  if (!(budget > 0)) return { deviation: null, status: 'OK' };
  const deviation = forecast / budget - 1;
  if (deviation > tolerance) return { deviation, status: 'PŘEČERPÁNÍ' };
  if (deviation < -tolerance) return { deviation, status: 'NEDOČERPÁNÍ' };
  return { deviation, status: 'OK' };
}

/**
 * Váha dne v týdnu = průměrná útrata toho dne ÷ průměrná útrata všech dní.
 * Počítá se jen z celých týdnů (Po–Ne), aby každý den měl stejný počet vzorků.
 * Průměr vah je 1: váha 0,6 pro neděli = neděle utrácí 60 % průměrného dne.
 */
function weekdayWeights(daily, from, to) {
  const sums = [0, 0, 0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const w = weekday(d);
    sums[w] += daily[d] || 0;
    counts[w] += 1;
  }
  const means = sums.map((s, i) => (counts[i] ? s / counts[i] : 0));
  const overall = means.reduce((a, b) => a + b, 0) / 7;
  if (overall <= 0) return [1, 1, 1, 1, 1, 1, 1];
  return means.map(m => m / overall);
}

/** Kampaň s mezerami v historii by měla rozbité váhy — pak se použijí váhy účtu. */
function hasFullHistory(daily, from, weeks) {
  let days = 0;
  for (let d = from, i = 0; i < weeks * 7; i++, d = addDays(d, 1)) if ((daily[d] || 0) > 0) days++;
  return days >= weeks * 7 * 0.9;
}

/** cumShare[h] = podíl denní útraty utracený v hodinách 0..h. */
function cumulativeHourShare(hourRows) {
  const byHour = new Array(24).fill(0);
  hourRows.forEach(r => { byHour[r.hour] += r.cost; });
  const total = byHour.reduce((a, b) => a + b, 0);
  if (total <= 0) return byHour.map((_, h) => (h + 1) / 24);
  let acc = 0;
  return byHour.map(c => (acc += c) / total);
}

function lookupBudget(map, budgetName, campaignNames) {
  if (Object.prototype.hasOwnProperty.call(map, budgetName)) return map[budgetName];
  for (const c of campaignNames) if (Object.prototype.hasOwnProperty.call(map, c)) return map[c];
  return null;
}

// ============================================================================
//  ANOMÁLIE (čisté funkce, testované v test/)
// ============================================================================

function evaluateAnomalies(rows, ctx, cfg) {
  const windows = anomalyWindows(ctx.today, cfg);
  const alerts = [];
  const entities = [['CELÝ ÚČET', rows], ...groupBy(rows, r => r.campaignName)];
  for (const [name, entityRows] of entities) {
    const series = dailySeries(entityRows);
    for (const metric of ['CPA', 'ROAS']) {
      const r = detectAnomaly(series, windows, metric, cfg);
      if (r.anomaly) alerts.push(anomalyAlert(ctx, name, metric, r, windows));
    }
  }
  return alerts;
}

/** Sledované okno + N předchozích bloků stejné délky, všechno před doúčtovací hranicí. */
function anomalyWindows(today, cfg) {
  const recentTo = addDays(today, -cfg.LAG_DAYS - 1);
  const recentFrom = addDays(recentTo, -cfg.RECENT_DAYS + 1);
  const blocks = [];
  for (let i = 1; i <= cfg.BASELINE_BLOCKS; i++) {
    const to = addDays(recentFrom, -(i - 1) * cfg.RECENT_DAYS - 1);
    blocks.push({ from: addDays(to, -cfg.RECENT_DAYS + 1), to });
  }
  return { recent: { from: recentFrom, to: recentTo }, blocks, last30: { from: addDays(recentTo, -29), to: recentTo } };
}

/**
 * z-skóre metriky sledovaného okna proti rozdělení bloků z historie.
 * Metrika se počítá z agregátů okna (Σ útrata ÷ Σ konverze), ne jako průměr denních CPA.
 * σ má podlahu 5 % průměru — u velmi stabilního účtu by jinak alarmoval každý šum.
 */
function detectAnomaly(series, windows, metric, cfg) {
  const recent = aggregate(series, windows.recent);
  const last30 = aggregate(series, windows.last30);
  const recentValue = metricValue(recent, metric);
  const base = { anomaly: false, recentValue, value30: metricValue(last30, metric), recentConversions: recent.conversions };
  if (recent.conversions < cfg.MIN_CONVERSIONS || recentValue === null) return Object.assign(base, { reason: 'málo konverzí' });

  const values = windows.blocks
    .map(b => metricValue(aggregate(series, b), metric))
    .filter(v => v !== null);
  if (values.length < cfg.MIN_BASELINE_BLOCKS) return Object.assign(base, { reason: 'krátká historie' });

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.max(sampleSd(values, mean), Math.abs(mean) * 0.05);
  const z = (recentValue - mean) / sd;
  // U CPA je špatně nahoru, u ROAS dolů.
  const bad = metric === 'CPA' ? z >= cfg.SIGMA : z <= -cfg.SIGMA;
  const good = metric === 'CPA' ? z <= -cfg.SIGMA : z >= cfg.SIGMA;
  return Object.assign(base, { mean, sd, z, blocks: values.length, direction: bad ? 'zhoršení' : good ? 'zlepšení' : null, anomaly: bad || (good && cfg.ALERT_ON_IMPROVEMENT) });
}

function metricValue(agg, metric) {
  if (metric === 'CPA') return agg.conversions > 0 ? agg.cost / agg.conversions : null;
  if (metric === 'ROAS') return agg.cost > 0 && agg.value > 0 ? agg.value / agg.cost : null;
  throw new Error(`Neznámá metrika ${metric}`);
}

function aggregate(series, win) {
  const acc = { cost: 0, conversions: 0, value: 0 };
  for (let d = win.from; d <= win.to; d = addDays(d, 1)) {
    const s = series[d];
    if (!s) continue;
    acc.cost += s.cost;
    acc.conversions += s.conversions;
    acc.value += s.value;
  }
  return acc;
}

function sampleSd(values, mean) {
  if (values.length < 2) return 0;
  return Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1));
}

// ============================================================================
//  ALERTY A NOTIFIKACE
// ============================================================================

function pacingAlert(ctx, e) {
  const sign = e.deviation > 0 ? '+' : '';
  return {
    key: `PACING|${ctx.customerId}|${e.budget}|${e.status}`,
    type: 'PACING',
    text: `${ctx.accountName} · ${e.budget}: ${e.status} ${sign}${pct(e.deviation)} — predikce ${money(e.forecast, ctx.currency)} ` +
      `vs. rozpočet ${money(e.monthlyBudget, ctx.currency)} (utraceno ${money(e.mtd, ctx.currency)})`
  };
}

function anomalyAlert(ctx, entity, metric, r, windows) {
  const fmt = v => (metric === 'CPA' ? money(v, ctx.currency) : `${Math.round(v * 100)} %`);
  return {
    key: `ANOMALY|${ctx.customerId}|${entity}|${metric}|${windows.recent.to}`,
    type: 'ANOMÁLIE',
    text: `${ctx.accountName} · ${entity}: ${metric} ${r.direction} ${r.z > 0 ? '+' : ''}${r.z.toFixed(1)}σ — ` +
      `7 d ${fmt(r.recentValue)} vs. normál ${fmt(r.mean)} (30 d ${r.value30 === null ? '—' : fmt(r.value30)}, ` +
      `${Math.round(r.recentConversions)} konv., okno ${windows.recent.from}..${windows.recent.to})`
  };
}

function notify(alerts) {
  const title = `Google Ads: ${alerts.length} ${alerts.length === 1 ? 'upozornění' : 'upozornění'}`;
  if (CONFIG.WEBHOOK_URL) {
    const payload = buildWebhookPayload(CONFIG.WEBHOOK_TYPE, title, alerts);
    const res = UrlFetchApp.fetch(CONFIG.WEBHOOK_URL, {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true
    });
    const code = res.getResponseCode();
    if (code >= 300) Logger.log(`Webhook vrátil ${code}: ${res.getContentText().slice(0, 300)}`);
  }
  if (CONFIG.EMAIL) {
    MailApp.sendEmail(CONFIG.EMAIL, title, alerts.map(a => `[${a.type}] ${a.text}`).join('\n\n') +
      `\n\n— Skript od Karla Huka, ${authorLink('email')}`);
  }
}

function buildWebhookPayload(type, title, alerts) {
  const lines = alerts.map(a => `${a.type === 'PACING' ? '💸' : '📈'} ${a.text}`);
  if (type === 'SLACK') {
    return {
      text: `${title}\n${lines.join('\n')}`,
      blocks: [
        { type: 'header', text: { type: 'plain_text', text: title } },
        ...chunk(lines, 10).map(group => ({ type: 'section', text: { type: 'mrkdwn', text: group.join('\n') } })),
        { type: 'context', elements: [{ type: 'mrkdwn', text: `Skript od Karla Huka · <${authorLink('slack').replace(/&/g, '&amp;')}|karelhuk.cz>` }] }
      ]
    };
  }
  if (type === 'TEAMS') {
    // Teams Workflows („When a Teams webhook request is received") čeká Adaptive Card.
    return {
      type: 'message',
      attachments: [{
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
          $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
          type: 'AdaptiveCard',
          version: '1.4',
          body: [
            { type: 'TextBlock', text: title, weight: 'Bolder', size: 'Medium' },
            ...lines.map(l => ({ type: 'TextBlock', text: l, wrap: true })),
            { type: 'TextBlock', text: `Skript od Karla Huka · [karelhuk.cz](${authorLink('teams')})`, isSubtle: true, size: 'Small', wrap: true }
          ]
        }
      }]
    };
  }
  if (type === 'GOOGLE_CHAT') return { text: `*${title}*\n${lines.join('\n')}\n\nSkript od Karla Huka · <${authorLink('google-chat')}|karelhuk.cz>` };
  throw new Error(`Neznámý WEBHOOK_TYPE: ${type}`);
}

function filterCooldown(ss, alerts, hours) {
  const sheet = ss.getSheetByName('Log alertů');
  if (!sheet || sheet.getLastRow() < 2) return alerts;
  const since = Date.now() - hours * 3600 * 1000;
  const recent = new Set(sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues()
    .filter(r => new Date(r[0]).getTime() >= since).map(r => r[1]));
  return alerts.filter(a => !recent.has(a.key));
}

function logAlerts(ss, alerts) {
  const sheet = ss.getSheetByName('Log alertů') || ss.insertSheet('Log alertů');
  if (sheet.getLastRow() === 0) sheet.appendRow(['Čas', 'Klíč', 'Typ', 'Text']);
  const now = new Date();
  sheet.getRange(sheet.getLastRow() + 1, 1, alerts.length, 4).setValues(alerts.map(a => [now, a.key, a.type, a.text]));
}

function writeSnapshot(ss, entities) {
  const sheet = ss.getSheetByName('Pacing') || ss.insertSheet('Pacing');
  sheet.clearContents();
  const round = v => (v === null ? '' : Math.round(v * 100) / 100);
  const values = [['Účet', 'Rozpočet', 'Zdroj rozpočtu', 'Měna', 'Měsíční rozpočet', 'Utraceno', 'Predikce', 'Odchylka', 'Stav'],
    ...entities.map(e => [e.account, e.budget, e.source, e.currency, round(e.monthlyBudget), round(e.mtd), round(e.forecast),
      e.deviation === null ? '' : round(e.deviation), e.status])];
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  sheet.setFrozenRows(1);
}

// ============================================================================
//  POMOCNÉ
// ============================================================================

/** Den v týdnu 0 = neděle … 6 = sobota; datum jako YYYY-MM-DD bez časové zóny. */
function weekday(date) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function addDays(date, n) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

function daysInMonth(date) {
  const [y, m] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Poslední dokončená neděle před dneškem — konec posledního celého týdne Po–Ne. */
function lastSunday(today) {
  const back = weekday(today) === 0 ? 7 : weekday(today);
  return addDays(today, -back);
}

function earliestNeededDate(today, cfg) {
  const candidates = [
    today.slice(0, 8) + '01',
    addDays(lastSunday(today), -7 * cfg.WEEKDAY_LOOKBACK_WEEKS + 1),
    addDays(today, -cfg.ANOMALY.LAG_DAYS - 1 - cfg.ANOMALY.RECENT_DAYS * (cfg.ANOMALY.BASELINE_BLOCKS + 1)),
    addDays(today, -cfg.RUN_RATE_DAYS)
  ];
  return candidates.sort()[0];
}

function sumByDate(rows) {
  const out = {};
  rows.forEach(r => { out[r.date] = (out[r.date] || 0) + r.cost; });
  return out;
}

function dailySeries(rows) {
  const out = {};
  rows.forEach(r => {
    const s = out[r.date] || (out[r.date] = { cost: 0, conversions: 0, value: 0 });
    s.cost += r.cost;
    s.conversions += r.conversions;
    s.value += r.value;
  });
  return out;
}

function groupBy(rows, keyFn) {
  const map = new Map();
  rows.forEach(r => {
    const k = keyFn(r);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  });
  map.forEach(list => list.sort((a, b) => (a.date < b.date ? -1 : 1)));
  return map;
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function formatCustomerId(id) {
  const d = String(id).replace(/\D/g, '');
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}

function money(v, currency) {
  return `${Math.round(v).toLocaleString('cs-CZ')} ${currency}`;
}

function pct(v) {
  return `${Math.round(v * 1000) / 10} %`;
}

/** Odkaz na autora s UTM. utm_source = kanál, kde se kliká; e-mail jde do kanálu Email, ostatní do Referral. */
function authorLink(source) {
  const medium = source === 'email' ? 'email' : 'referral';
  return `${AUTHOR_URL}?utm_source=${source}&utm_medium=${medium}&utm_campaign=github-scripts&utm_content=${UTM_CONTENT}`;
}

// Export pro testy v Node. V Google Ads `module` neexistuje, blok se přeskočí.
if (typeof module !== 'undefined') {
  module.exports = {
    evaluatePacing, forecastMonth, pacingStatus, weekdayWeights, hasFullHistory, cumulativeHourShare,
    evaluateAnomalies, anomalyWindows, detectAnomaly, metricValue, aggregate, sampleSd,
    buildWebhookPayload, authorLink, weekday, addDays, daysInMonth, lastSunday, earliestNeededDate, dailySeries, CONFIG
  };
}
