# Google Ads API Changes

Google periodically updates the Ads Scripts API. This page tracks known changes that affect scripts in this collection.

## Current Status (March 2026)

All scripts in this collection use `AdsApp` (the current API). None use the deprecated `AdWordsApp`.

## Key API Migrations

### AdWordsApp → AdsApp
- **When**: Completed in 2022
- **Impact**: All `AdWordsApp` references must be replaced with `AdsApp`
- **Status**: ✅ All scripts in this collection are updated

### AWQL → GAQL
- **When**: Ongoing migration (2023-present)
- **Impact**: Report queries moving from AdWords Query Language to Google Ads Query Language
- **Status**: Scripts use the appropriate query language for their operations

### Reporting API v201809 → Current
- **When**: Legacy versions sunset periodically
- **Impact**: `apiVersion` settings in CONFIG may need updating
- **Status**: ✅ Monitored and updated as needed

## How to Check If a Script Needs Updating

1. Run the script in **Preview** mode
2. Check the Logs for deprecation warnings
3. If you see "deprecated" or "sunset" messages, check this page for fixes
4. Open a GitHub Issue if you find a broken script

## Staying Updated

- Watch this repository for notifications on updates
- Google publishes Scripts changelog at: https://developers.google.com/google-ads/scripts/docs/whats-new
