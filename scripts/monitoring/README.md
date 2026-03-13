# 📡 Monitoring Scripts

Automated alerts, anomaly detection, budget tracking, and account health monitoring.

## Scripts

| Script | Description | Author |
|--------|-------------|--------|
| [anomaly-detection.js](anomaly-detection.js) | Multi-metric anomaly detection across impressions, clicks, conversions, spend, bids, budgets, and more. Includes trend analysis, configurable thresholds, exclusion lists, email alerts, and Google Sheets dashboard. | John Williams ★ |
| [impression-share-tracker.js](impression-share-tracker.js) | Weighted impression share aggregation matching Google Ads interface methodology across Search, Shopping, Display, Video, and PMax campaigns | John Williams ★ |
| [budget-projection.js](budget-projection.js) | Forecasts month-end spend, clicks, impressions, conversions, and CTR. Suggests incremental budget increases with projected impact. | John Williams ★ |
| [out-of-stock-scanner.js](out-of-stock-scanner.js) | Crawls website URLs for out-of-stock items and logs findings to Google Sheets | John Williams ★ |
| [account-structure-checker.js](account-structure-checker.js) | Validates account structure best practices | Brainlabs |
| [broken-destination-urls.js](broken-destination-urls.js) | Detects ads pointing to broken landing pages | Brainlabs |
| [budget-depletion-warner.js](budget-depletion-warner.js) | Alerts when budgets are depleting too quickly | Brainlabs |
| [campaign-budget-overspend-monitoring.js](campaign-budget-overspend-monitoring.js) | Tracks and alerts on budget overspend patterns | Brainlabs |
| [capacity-controller.js](capacity-controller.js) | Controls ad spend based on business capacity | Brainlabs |
| [change-in-campaign-spending-alert.js](change-in-campaign-spending-alert.js) | Alerts on significant spend changes | Brainlabs |
| [check-for-empty-ad-groups.js](check-for-empty-ad-groups.js) | Identifies empty or underperforming ad groups | Brainlabs |
| [domain-name-checker.js](domain-name-checker.js) | Validates domain names across ads | Brainlabs |
| [gmc-disapproval-checker.js](gmc-disapproval-checker.js) | Monitors Google Merchant Center disapprovals | Brainlabs |
| [hourly-email-updates.js](hourly-email-updates.js) | Scheduled performance snapshot emails | Brainlabs |
| [international-ppc-currency-converter.js](international-ppc-currency-converter.js) | Multi-currency reporting normalization | Brainlabs |
| [keyword-and-ad-copy-error-checker.js](keyword-and-ad-copy-error-checker.js) | Catches typos and errors in keywords and ad copy | Brainlabs |
| [landing-page-contents-checker.js](landing-page-contents-checker.js) | Monitors landing page content for changes | Brainlabs |
| [low-quality-score-alert.js](low-quality-score-alert.js) | Alerts when quality scores drop below threshold | Brainlabs |

## Recommended Schedule

| Script | Frequency |
|--------|-----------|
| anomaly-detection | Hourly |
| impression-share-tracker | Daily |
| budget-projection | Daily |
| broken-destination-urls | Daily |
| budget-depletion-warner | Hourly |
| low-quality-score-alert | Weekly |
