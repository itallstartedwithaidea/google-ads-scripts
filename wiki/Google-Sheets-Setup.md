# Google Sheets Setup

Most scripts in this collection integrate with Google Sheets for input, output, or both.

## Creating a Sheet for a Script

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet
2. Copy the URL from your browser's address bar
3. Paste it into the script's `SPREADSHEET_URL` config field

Most scripts will auto-create the tabs they need on first run. If a script requires specific tabs, it will be noted in the script's header comments.

## Common Sheet Configurations

### Config Sheet Pattern
Many scripts read settings from a "Config" tab:
- Column A: Setting name
- Column B: Setting value

### Output Sheet Pattern
Scripts that generate reports typically:
- Create a new tab per run OR update an existing tab
- Include headers in Row 1
- Timestamp each row

### Input Sheet Pattern
Scripts like `mcc-label-assigner.js` read from Sheets:
- Specific column positions are set in CONFIG
- Header row is typically skipped
- Empty rows are ignored

## Permissions
When a script first accesses a spreadsheet, Google will ask you to authorize access. This is normal and required for Sheets integration.

## Troubleshooting
- **"SpreadsheetApp: No access"**: Make sure the Google account running the script has edit access to the Sheet
- **"Sheet not found"**: Check that the tab name in CONFIG matches exactly (case-sensitive)
- **Slow performance**: Keep Sheets under 50,000 rows for best performance
