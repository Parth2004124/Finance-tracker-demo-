# Financial Suite (Finances Tracker)

A browser-only personal finance workspace: income, expenses, loans (EMI), investments, SIP goals, net worth, retirement, insurance and a will draft. It is plain ES modules with no build step; open `index.html` through any static server (or GitHub Pages).

## How the core is organised

| File | Role |
| --- | --- |
| `services/finance.js` | Every calculation the app shows (EMI, outstanding balance, SIP future value, retirement corpus, household summary). Pure functions, unit-tested. |
| `services/storage.js` | Local-first storage. Reads always return a normalised list or object, never `null`; numbers are coerced; derived values are never saved. |
| `services/format.js` | Currency formatting, HTML escaping, toasts, slider/number syncing. |
| `app.js` | Hash router. The URL hash is the only source of navigation; stale module loads are discarded. |
| `modules/*.js` | One page each: `render()` builds the markup, `init()` loads data and wires events. |

Pages never copy each other's numbers. Net Worth, Dashboard, Expenses and the assistant all compute from the same raw records through `summarize()`, so they always agree.

## Your data

Data is stored only in your browser (`localStorage`). Nothing is sent anywhere by default.

Optional backup: deploy `backend.gs` as an Apps Script **web app in your own Google account** (bound to a Google Sheet you own), then paste its `/exec` URL into **My Profile → Backup to your own Google Sheet**. Use **Upload all data** and **Restore from sheet** to move data between devices.

## Tests

```
npm test   # node --test, no dependencies
```
