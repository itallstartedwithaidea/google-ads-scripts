# MCC vs Single Account Scripts

Google Ads Scripts can run at two levels: individual account or Manager (MCC) account. Here's which scripts work where.

## MCC Scripts
These scripts are designed to run from a Manager Account and operate across child accounts:

| Script | What It Does at MCC Level |
|--------|--------------------------|
| mcc-label-assigner.js | Assigns labels to multiple child accounts from a single Sheet |
| account-structure-checker.js | Checks structure across all child accounts |

## Single Account Scripts
Most scripts in this collection run at the individual account level:

All Bidding, Reporting, Testing, and most Managing/Monitoring scripts.

## Running Single-Account Scripts Across MCC

You can use Google Ads' built-in MCC script execution to run single-account scripts across your MCC:

```javascript
function main() {
  var accounts = AdsManagerApp.accounts().get();
  while (accounts.hasNext()) {
    var account = accounts.next();
    AdsManagerApp.select(account);
    // Run your single-account logic here
  }
}
```

Or use `executeInParallel()` for concurrent execution across accounts.
