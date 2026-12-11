# Community scripts

31 scripts by other authors, copied here with their licenses. They are not our work. Each folder has the author's own LICENSE file, and that license applies to the files in the folder, not this repo's GPL-2.0.

We picked scripts that use current Google Ads report fields, checked every query against the Google Ads API v26 field list, and checked that they only send data to the email, Slack or sheet you set. We have not run them in a live account. Use **Preview** in Google Ads first.

**Changes account** tells you if a script can edit your account. "Optional" means it only reports until you turn changes on.

## Assets

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [extension-audit-script.js](geertgr/google-ads-extension-audit/extension-audit-script.js) | Audits which assets (extensions) are missing or weak | No | Geert Groot |

## Bidding

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [device-bid-adjustments.js](czarto/adwords-scripts/device-bid-adjustments.js) | Sets device bid adjustments from conversion rate | Yes | Alex Czartoryski |

## Manager accounts

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [AccountList.gs](google-marketing-solutions/google-ads-exclusion-scripts/AccountList.gs) | Lists every account under a manager account. Run this first | No | Google LLC |
| [KeywordsExclusion.gs](google-marketing-solutions/google-ads-exclusion-scripts/KeywordsExclusion.gs) | Applies a negative keyword list across accounts | Yes | Google LLC |
| [PlacementsExclusion.gs](google-marketing-solutions/google-ads-exclusion-scripts/PlacementsExclusion.gs) | Applies placement exclusions across accounts | Yes | Google LLC |
| [TopicsExclusion.gs](google-marketing-solutions/google-ads-exclusion-scripts/TopicsExclusion.gs) | Applies topic exclusions across accounts | Yes | Google LLC |

## Monitoring

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [daily-budget-monitor.js](olgasafonova/google-ads-scripts/daily-budget-monitor.js) | Alerts when daily spend runs ahead of or behind budget | No | Olga Safonova |
| [monthly-pacing-report.js](olgasafonova/google-ads-scripts/monthly-pacing-report.js) | Month-to-date pacing against monthly budgets | No | Olga Safonova |
| [status-checker.js](olgasafonova/google-ads-scripts/status-checker.js) | Checks ad, keyword and sitelink landing pages for errors | No | Olga Safonova |
| [04-account-budget-pacing.js](hustlemarketers-art/google-ads-scripts/04-account-budget-pacing.js) | Account pacing against a monthly target | No | Ishant Sharma, Hustle Marketers |
| [05-ad-final-url-checker.js](hustlemarketers-art/google-ads-scripts/05-ad-final-url-checker.js) | Checks ad final URLs for errors and redirects | No | Ishant Sharma, Hustle Marketers |
| [pacing-anomaly.js](hukkarel/google-ads-budget-pacing-alerts/pacing-anomaly.js) | Predicts month-end spend using day-of-week patterns (comments in Czech) | No | Karel Huk |

## Performance Max

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [asset-group-performance.js](olgasafonova/google-ads-scripts/asset-group-performance.js) | Performance and ad strength by asset group | No | Olga Safonova |
| [brand-overlap-detector.js](olgasafonova/google-ads-scripts/brand-overlap-detector.js) | Estimates how much Performance Max overlaps with brand Search | No | Olga Safonova |
| [adscript.js](siliconvallaeys/pmax-search-terms/adscript.js) | Performance Max search terms and categories in a sheet | No | Frederick Vallaeys |

## Placements

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [low-quality-detector.js](olgasafonova/google-ads-scripts/low-quality-detector.js) | Finds weak Display and video placements, and excludes them if you turn that on | Optional | Olga Safonova |
| [placement-exclusion-list.js](olgasafonova/google-ads-scripts/placement-exclusion-list.js) | Keeps a shared placement exclusion list up to date from a sheet | Yes | Olga Safonova |
| [code.js](ricsti/google-ads-script-youtube-channel-excluder/code.js) | Excludes irrelevant YouTube channels, one account | Yes | Ric Sti |
| [mcc_code.js](ricsti/google-ads-script-youtube-channel-excluder/mcc_code.js) | Excludes irrelevant YouTube channels across a manager account | Yes | Ric Sti |

## Quality Score

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [qs-alert.js](olgasafonova/google-ads-scripts/qs-alert.js) | Alerts when Quality Score drops | No | Olga Safonova |
| [qs-tracker.js](olgasafonova/google-ads-scripts/qs-tracker.js) | Saves Quality Score history to a sheet | No | Olga Safonova |

## Reporting

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [01-campaign-performance-audit.js](hustlemarketers-art/google-ads-scripts/01-campaign-performance-audit.js) | Campaign performance with simple flags | No | Ishant Sharma, Hustle Marketers |

## Search terms

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [n-gram-analyzer.js](olgasafonova/google-ads-scripts/n-gram-analyzer.js) | Cost and conversions by word and phrase across search terms | No | Olga Safonova |
| [negative-keyword-miner.js](olgasafonova/google-ads-scripts/negative-keyword-miner.js) | Finds wasteful search terms, and adds negatives if you turn that on | Optional | Olga Safonova |
| [02-search-term-review.js](hustlemarketers-art/google-ads-scripts/02-search-term-review.js) | Lists search terms worth a manual review | No | Ishant Sharma, Hustle Marketers |
| [ngram-analysis.js](hukkarel/google-ads-ngram-analysis/ngram-analysis.js) | Phrase analysis with a significance test (comments in Czech, dry run on by default) | Optional | Karel Huk |

## Shopping

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [03-shopping-product-performance.js](hustlemarketers-art/google-ads-scripts/03-shopping-product-performance.js) | Product-level Shopping performance | No | Ishant Sharma, Hustle Marketers |
| [merchant-center-feed-monitor.js](hustlemarketers-art/merchant-center-feed-monitor/merchant-center-feed-monitor.js) | Watches Merchant Center for disapprovals and feed problems | No | Ishant Sharma, Hustle Marketers |
| [shopping-setproductbid-to-adgroupbid.js](czarto/adwords-scripts/shopping-setproductbid-to-adgroupbid.js) | Sets product group bids to the ad group bid | Yes | Alex Czartoryski |

## Tracking

| Script | What it does | Changes account | Author |
|---|---|---|---|
| [sync-custom-parameters.gs](performify-github/google-ads-campaign-name-sync/sync-custom-parameters.gs) | Copies campaign and ad group names into custom parameters for URL tracking | Yes | Performify Ltd |
| [conversion_audit.js](geertgr/google-ads-conversion-audit-script/conversion_audit.js) | Audits conversion actions and settings | No | Geert Groot |

## Sources

Files are unchanged from these versions.

| Repo | Author | License | Version copied | Scripts |
|---|---|---|---|---|
| [olgasafonova/google-ads-scripts](https://github.com/olgasafonova/google-ads-scripts) | Olga Safonova | MIT | `54bbe0a4cb79` | 11 |
| [hustlemarketers-art/google-ads-scripts](https://github.com/hustlemarketers-art/google-ads-scripts) | Ishant Sharma, Hustle Marketers | MIT | `5d03368bfeb0` | 5 |
| [hustlemarketers-art/merchant-center-feed-monitor](https://github.com/hustlemarketers-art/merchant-center-feed-monitor) | Ishant Sharma, Hustle Marketers | MIT | `1ce04c92c2c7` | 1 |
| [hukkarel/google-ads-budget-pacing-alerts](https://github.com/hukkarel/google-ads-budget-pacing-alerts) | Karel Huk | MIT | `07807f7425e7` | 1 |
| [hukkarel/google-ads-ngram-analysis](https://github.com/hukkarel/google-ads-ngram-analysis) | Karel Huk | MIT | `5008f3638376` | 1 |
| [performify-github/google-ads-campaign-name-sync](https://github.com/performify-github/google-ads-campaign-name-sync) | Performify Ltd | MIT | `566e46029087` | 1 |
| [siliconvallaeys/Pmax-Search-Terms](https://github.com/siliconvallaeys/Pmax-Search-Terms) | Frederick Vallaeys | MIT | `1d636e1e395e` | 1 |
| [GeertGR/google-ads-conversion-audit-script](https://github.com/GeertGR/google-ads-conversion-audit-script) | Geert Groot | MIT | `37cdc52df0ae` | 1 |
| [GeertGR/google-ads-extension-audit](https://github.com/GeertGR/google-ads-extension-audit) | Geert Groot | MIT | `ca14cd35162e` | 1 |
| [RicSti/google-ads-script-youtube-channel-excluder](https://github.com/RicSti/google-ads-script-youtube-channel-excluder) | Ric Sti | MIT | `83f6ea41de17` | 2 |
| [Czarto/Adwords-Scripts](https://github.com/Czarto/Adwords-Scripts) | Alex Czartoryski | MIT | `57a440141f2e` | 2 |
| [google-marketing-solutions/google-ads-exclusion-scripts](https://github.com/google-marketing-solutions/google-ads-exclusion-scripts) | Google LLC | Apache-2.0 | `97bc91648997` | 4 |

## Worth a look, not copied

- [free-google-ads-scripts](https://github.com/charlesbannister/free-google-ads-scripts) by Charles Bannister (GPL-3.0): negative keywords, n-grams, anomaly detection and more
- [Brainlabs Google Ads Scripts](https://github.com/Brainlabs-Digital/Google-Ads-Scripts) (GPL-2.0): many are already in the main folders of this repo

## Are you an author?

Open an issue if you want something changed or removed, and we'll do it.
