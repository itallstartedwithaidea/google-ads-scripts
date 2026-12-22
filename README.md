# 🎯 The Ultimate Google Ads Scripts Collection

<div align="center">

![Scripts](https://img.shields.io/badge/scripts-60+-blue)
![Categories](https://img.shields.io/badge/categories-7-green)
![Platform](https://img.shields.io/badge/platform-Google%20Ads-red)
![License](https://img.shields.io/badge/license-GPL--2.0-orange)
![Maintained](https://img.shields.io/badge/maintained-yes-brightgreen)

**The most comprehensive open-source collection of Google Ads Scripts on GitHub.**

Automate bidding, monitor anomalies, generate reports, manage keywords, audit accounts, and more — all from one repo.

[Browse Scripts](#-script-catalog) · [Quick Start](#-quick-start) · [Wiki](../../wiki) · [Contributing](#-contributing)

</div>

---

## 🏗 What's Inside

This collection brings together **60+ production-tested Google Ads Scripts** organized into 7 categories, plus a community folder. Every script includes inline documentation, configurable settings, and Google Sheets integration where applicable.

| Category | Scripts | Description |
|----------|---------|-------------|
| [**Auditing**](scripts/auditing/) | 2 | Full account health grading across 10+ dimensions |
| [**Analyzing**](scripts/analyzing/) | 2 | Ad copy length analysis, rotation performance |
| [**Bidding**](scripts/bidding/) | 5 | Automated bid adjustments, scheduling, impression share optimization |
| [**Managing**](scripts/managing/) | 18 | Keyword management, labels, extensions, negative keyword conflict resolution |
| [**Monitoring**](scripts/monitoring/) | 18 | Anomaly detection, budget tracking, broken URLs, quality score alerts |
| [**Reporting**](scripts/reporting/) | 12 | Search query mining, auction insights, heat maps, ad extension reports |
| [**Testing**](scripts/testing/) | 2 | A/B testing framework, ad rotation analysis |
| [**Community**](scripts/community/) | 31 | Scripts by other authors, credited and separately licensed |

---

## 🚀 Quick Start

### 1. Pick a Script

Browse the [`scripts/`](scripts/) directory or use the catalog below. Each script is a standalone `.js` file.

### 2. Install in Google Ads

```
1. Log into Google Ads → Tools & Settings → Bulk Actions → Scripts
2. Click "+" to create a new script
3. Delete the default code
4. Copy-paste the entire script
5. Edit the CONFIG section at the top with your settings
6. Click "Authorize" when prompted
7. Click "Preview" to test → then "Run" to execute
```

### 3. Schedule

Most scripts are designed to run on a schedule:
- **Monitoring scripts**: Hourly or Daily
- **Reporting scripts**: Weekly or Monthly
- **Managing scripts**: Daily or Weekly
- **Bidding scripts**: Hourly

---

## 📖 Script Catalog

### 🔍 Auditing

| Script | Lines | Description |
|--------|-------|-------------|
| [account-grader.js](scripts/auditing/account-grader.js) | 7,826 | Comprehensive account audit scoring 10 categories (A-F grades) with email reports |
| [account-grader-v2.js](scripts/auditing/account-grader-v2.js) | — | Enhanced version with additional checks |

### 📊 Analyzing

| Script | Lines | Description |
|--------|-------|-------------|
| [ad-copy-length-analysis.js](scripts/analyzing/ad-copy-length-analysis.js) | 205 | Analyzes character usage across your ad copy |
| [ad-rotate-analysis-V2.js](scripts/analyzing/ad-rotate-analysis-V2.js) | 797 | Statistical analysis of ad rotation performance |

### 💰 Bidding

| Script | Lines | Description |
|--------|-------|-------------|
| [impression-share-bid-automation.js](scripts/bidding/impression-share-bid-automation.js) | 696 | Auto-adjusts manual CPC bids to hit target impression share with safety limits ★ |
| [advanced-ad-scheduling.js](scripts/bidding/advanced-ad-scheduling.js) | 338 | Granular bid adjustments by hour and day of week |
| [average-position-bidding.js](scripts/bidding/average-position-bidding.js) | 406 | Automated bidding toward target average position |
| [extended-devices-locations-and-audiences-bidding.js](scripts/bidding/extended-devices-locations-and-audiences-bidding.js) | 473 | Multi-dimensional bid modifiers for devices, locations, and audiences |
| [in-market-audiences-bidding.js](scripts/bidding/in-market-audiences-bidding.js) | 251 | Bid optimization for in-market audience segments |

### 🔧 Managing

| Script | Lines | Description |
|--------|-------|-------------|
| [negative-keyword-conflict-resolver.js](scripts/managing/negative-keyword-conflict-resolver.js) | 794 | Finds and removes negative keywords blocking positive keywords ★ |
| [negative-keyword-blocker.js](scripts/managing/negative-keyword-blocker.js) | 100 | Auto-blocks irrelevant search terms via exact match negatives ★ |
| [mcc-label-assigner.js](scripts/managing/mcc-label-assigner.js) | 153 | Bulk label assignment across MCC accounts from Google Sheets ★ |
| [symbol-remover.js](scripts/managing/symbol-remover.js) | 347 | Strips trademark symbols (™ ® ℠ ©) from RSAs and PMax ads ★ |
| [budget-manager.js](scripts/managing/budget-manager.js) | 303 | Automated budget pacing and allocation |
| [broad-match-keyword-aggregating.js](scripts/managing/broad-match-keyword-aggregating.js) | 215 | Aggregates broad match keyword performance |
| [campaign-audience-copying.js](scripts/managing/campaign-audience-copying.js) | 231 | Copy audience lists between campaigns |
| [copy-labels-between-keywords-and-ads.js](scripts/managing/copy-labels-between-keywords-and-ads.js) | 553 | Sync labels across keywords and ads |
| [copy-labels-between-levels.js](scripts/managing/copy-labels-between-levels.js) | 491 | Copy labels across account hierarchy levels |
| [duplicate-ad-detector.js](scripts/managing/duplicate-ad-detector.js) | 310 | Find and flag duplicate ads across ad groups |
| [dynamic-ad-extensions.js](scripts/managing/dynamic-ad-extensions.js) | 561 | Programmatically manage ad extensions |
| [empty-ad-group-filler.js](scripts/managing/empty-ad-group-filler.js) | 375 | Detect and populate empty ad groups |
| [extension-and-list-copying.js](scripts/managing/extension-and-list-copying.js) | 239 | Copy extensions and lists between campaigns |
| [grant-account-underspending-script.js](scripts/managing/grant-account-underspending-script.js) | 199 | Google Ad Grants compliance and spend optimization |
| [keywords-for-shopping.js](scripts/managing/keywords-for-shopping.js) | 259 | Generate keyword ideas from Shopping campaign data |
| [label-your-keywords-with-organic-rank-data.js](scripts/managing/label-your-keywords-with-organic-rank-data.js) | 157 | Tag keywords with their organic search rankings |
| [make-exact-match-exact.js](scripts/managing/make-exact-match-exact.js) | 302 | Add close variant negatives to enforce true exact match |
| [make-phrase-match-exact.js](scripts/managing/make-phrase-match-exact.js) | 294 | Enforce strict phrase match via negatives |
| [shared-negative-list-copying.js](scripts/managing/shared-negative-list-copying.js) | 206 | Copy shared negative keyword lists between accounts |

### 📡 Monitoring

| Script | Lines | Description |
|--------|-------|-------------|
| [anomaly-detection.js](scripts/monitoring/anomaly-detection.js) | 1,124 | Multi-metric anomaly detection with trend analysis and email alerts ★ |
| [impression-share-tracker.js](scripts/monitoring/impression-share-tracker.js) | 505 | Weighted impression share aggregation matching Google Ads methodology ★ |
| [budget-projection.js](scripts/monitoring/budget-projection.js) | 126 | Month-end spend/conversion forecasting with budget recommendations ★ |
| [out-of-stock-scanner.js](scripts/monitoring/out-of-stock-scanner.js) | 41 | Website crawler that logs out-of-stock items to Google Sheets ★ |
| [account-structure-checker.js](scripts/monitoring/account-structure-checker.js) | 142 | Validates account structure best practices |
| [broken-destination-urls.js](scripts/monitoring/broken-destination-urls.js) | 57 | Detects ads pointing to broken landing pages |
| [budget-depletion-warner.js](scripts/monitoring/budget-depletion-warner.js) | 127 | Alerts when budgets are depleting too quickly |
| [campaign-budget-overspend-monitoring.js](scripts/monitoring/campaign-budget-overspend-monitoring.js) | 375 | Tracks and alerts on budget overspend patterns |
| [capacity-controller.js](scripts/monitoring/capacity-controller.js) | 177 | Controls ad spend based on business capacity |
| [change-in-campaign-spending-alert.js](scripts/monitoring/change-in-campaign-spending-alert.js) | 308 | Alerts on significant spend changes |
| [check-for-empty-ad-groups.js](scripts/monitoring/check-for-empty-ad-groups.js) | 392 | Identifies empty or underperforming ad groups |
| [domain-name-checker.js](scripts/monitoring/domain-name-checker.js) | 252 | Validates domain names across ads |
| [gmc-disapproval-checker.js](scripts/monitoring/gmc-disapproval-checker.js) | 148 | Monitors Google Merchant Center disapprovals |
| [hourly-email-updates.js](scripts/monitoring/hourly-email-updates.js) | 215 | Scheduled performance snapshot emails |
| [international-ppc-currency-converter.js](scripts/monitoring/international-ppc-currency-converter.js) | 59 | Multi-currency reporting normalization |
| [keyword-and-ad-copy-error-checker.js](scripts/monitoring/keyword-and-ad-copy-error-checker.js) | 525 | Catches typos and errors in keywords and ad copy |
| [landing-page-contents-checker.js](scripts/monitoring/landing-page-contents-checker.js) | 171 | Monitors landing page content for changes |
| [low-quality-score-alert.js](scripts/monitoring/low-quality-score-alert.js) | 197 | Alerts when quality scores drop below threshold |

### 📈 Reporting

| Script | Lines | Description |
|--------|-------|-------------|
| [search-query-mining-tool.js](scripts/reporting/search-query-mining-tool.js) | 685 | Mines search queries for keyword and negative opportunities |
| [search-query-mining-with-quality-score.js](scripts/reporting/search-query-mining-with-quality-score.js) | 1,134 | Enhanced mining with quality score integration |
| [auction-insights.js](scripts/reporting/auction-insights.js) | 1,382 | Comprehensive auction insights competitor analysis |
| [heat-map-creation-tool.js](scripts/reporting/heat-map-creation-tool.js) | 396 | Hour/day performance heat maps in Google Sheets |
| [heat-map-creation-tool-with-devices.js](scripts/reporting/heat-map-creation-tool-with-devices.js) | 576 | Heat maps broken out by device type |
| [ad-extensions-reporter.js](scripts/reporting/ad-extensions-reporter.js) | 419 | Extension performance reporting |
| [ad-jective-analysis-tool.js](scripts/reporting/ad-jective-analysis-tool.js) | 612 | NLP-style analysis of ad copy word choices |
| [associated-search-analysis.js](scripts/reporting/associated-search-analysis.js) | 571 | Related search term opportunity analysis |
| [bid-strategy-monitor.js](scripts/reporting/bid-strategy-monitor.js) | 334 | Tracks bid strategy changes and performance |
| [duplicate-query-checker.js](scripts/reporting/duplicate-query-checker.js) | 197 | Finds queries matching multiple keywords |
| [expanding-phrase-match-negatives.js](scripts/reporting/expanding-phrase-match-negatives.js) | 366 | Reports on phrase match expansion opportunities |
| [minichecker.js](scripts/reporting/minichecker.js) | 560 | Quick account health snapshot |

### 🧪 Testing

| Script | Lines | Description |
|--------|-------|-------------|
| [ab-testing.js](scripts/testing/ab-testing.js) | 537 | Statistical A/B testing framework for ads |
| [ad-rotate-analysis-V1.js](scripts/testing/ad-rotate-analysis-V1.js) | 619 | Ad rotation performance testing |

### 🌐 Community

[**31 scripts from other authors**](scripts/community/), covering Performance Max, Shopping, pacing, placements, tracking and manager accounts. Each one keeps its author's license.

> Scripts marked with ★ are original scripts by [John Williams / It All Started With A Idea](https://itallstartedwithaidea.com)

---

## 📋 Prerequisites

All scripts require:
- A Google Ads account (or MCC for MCC-level scripts)
- Access to Google Ads Scripts (Tools & Settings → Bulk Actions → Scripts)
- A Google account for Sheets integration (most scripts)

No external dependencies, APIs, or billing required.

---

## 📂 Repository Structure

```
google-ads-scripts/
├── README.md                  ← You are here
├── LICENSE                    ← GPL-2.0
├── CONTRIBUTING.md            ← How to contribute
├── CODE_OF_CONDUCT.md         ← Community standards
├── .gitignore
├── scripts/
│   ├── analyzing/             ← Ad copy and rotation analysis
│   ├── auditing/              ← Full account health audits
│   ├── bidding/               ← Automated bid management
│   ├── managing/              ← Keyword, label, and extension management
│   ├── monitoring/            ← Alerts, anomaly detection, budget tracking
│   ├── reporting/             ← Search queries, heat maps, auction insights
│   ├── testing/               ← A/B testing frameworks
│   └── community/             ← Scripts by other authors, with their licenses
├── wiki/                      ← Wiki source pages
└── docs/                      ← Additional documentation
```

---

## Use Buddy without any setup

**[Buddy by Ahmeego](https://ahmeego.com)** is our hosted Google Ads agent. Nothing to install and no API keys:

- **Inside Claude, Cursor or Gemini CLI:** add the connector `https://mcp.ahmeego.com/mcp` and sign in with Google ([setup guide](https://ahmeego.com/docs/mcp/))
- **On the web:** [ahmeego.com](https://ahmeego.com)
- **On your phone:** [iPhone and Android](https://ahmeego.com/apps/)

Buddy reads Google Ads, Analytics and Search Console, and shows you every change before it is made.

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Ways to contribute:**
- Submit new scripts
- Report bugs or suggest improvements
- Improve documentation
- Add wiki pages for scripts

---

## 📜 License & Attribution

This repository is licensed under **GPL-2.0**, except [`scripts/community/`](scripts/community/), where each folder has its own license. See [LICENSE](LICENSE) for full terms.

**Attribution:**
- Scripts marked with ★ are original work by [John Williams / It All Started With A Idea](https://itallstartedwithaidea.com)
- Community scripts originally published by [Brainlabs Digital](https://www.brainlabsdigital.com/) under GPL-2.0, included here with full attribution per license terms
- All modifications, organization, documentation, and wiki content by John Williams

---

## 🔗 Links

- **Website**: [itallstartedwithaidea.com](https://itallstartedwithaidea.com)
- **AI-Powered Google Ads**: [ahmeego.com](https://ahmeego.com)
- **Substack**: [itallstartedwithaidea.substack.com](https://itallstartedwithaidea.substack.com)
- **LinkedIn**: [in/johnmichaelwilliams](https://linkedin.com/in/johnmichaelwilliams)
- **GitHub**: [@itallstartedwithaidea](https://github.com/itallstartedwithaidea)

---

<div align="center">
<i>Built with 15+ years of enterprise paid media experience.</i>
<br>
<b>It All Started With A Idea</b>
</div>
