/**
 * Published reference rates and live fund NAVs.
 *
 * Rates here are copied from the issuer's announcement and carry their period
 * and source, so the UI can show where a number came from. They change every
 * quarter (small savings) or whenever a bank reprices (loans): update the
 * constants and their `asOf` text together.
 */
import { toNumber } from './finance.js';

/** Government small-savings rates for Oct-Dec 2026 (Q3 FY2026-27), unchanged from Q2. */
export const SMALL_SAVINGS = {
    period: 'Oct–Dec 2026 (Q3 FY27)',
    source: 'Government announcement of 30 Sep 2026, as reported by BusinessToday',
    rates: [
        { scheme: 'PPF', name: 'Public Provident Fund', rate: 7.1 },
        { scheme: 'SCSS', name: "Senior Citizens' Savings Scheme", rate: 8.2 },
        { scheme: 'SSY', name: 'Sukanya Samriddhi Yojana', rate: 8.2 },
        { scheme: 'NSC', name: 'National Savings Certificate', rate: 7.7 },
        { scheme: 'KVP', name: 'Kisan Vikas Patra', rate: 7.5 },
    ],
};

/** Loan presets from a named lender's published card rate. */
export const LOAN_PRESETS = [
    {
        id: 'sbi-car-800',
        label: 'SBI car loan · 8.55%',
        type: 'Car Loan',
        rate: 8.55,
        tenure: 5,
        note: 'SBI auto-loan card rate for a credit score of 800+, 3–5 year tenure (band 8.55–9.50%). SBI page updated 15 Oct 2026.',
    },
];

/** SIP return presets taken from a fund's realised history, not a round assumption. */
export const SIP_PRESETS = [
    {
        id: 'uti-nifty50-5y',
        label: 'UTI Nifty 50 realised · 9.3%',
        rate: 9.3,
        note: 'UTI Nifty 50 Index Fund (Direct, Growth): NAV ₹115.40 on 1 Dec 2021 to ₹180.81 on 16 Dec 2026, about 9.3% a year. Past returns, not a forecast.',
    },
];

/** mfapi.in scheme code for UTI Nifty 50 Index Fund, Direct Plan, Growth. */
export const UTI_NIFTY50_DIRECT = 120716;

/** Turn mfapi.in's `dd-mm-yyyy` date into ISO `yyyy-mm-dd`; returns '' if it isn't one. */
export function mfapiDateToIso(d) {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(d || '').trim());
    return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

/** Parse an mfapi.in `/mf/<code>/latest` (or full history) response into the newest NAV. */
export function parseMfapiLatest(json) {
    const row = json?.data?.[0];
    const nav = toNumber(row?.nav, NaN);
    if (!row || !Number.isFinite(nav) || nav <= 0) throw new Error('No NAV in response');
    return {
        schemeCode: json?.meta?.scheme_code ?? null,
        schemeName: json?.meta?.scheme_name || '',
        nav,
        date: mfapiDateToIso(row.date),
    };
}

/** Fetch the latest published NAV for a scheme from mfapi.in. */
export async function fetchLatestNav(schemeCode, fetchImpl = globalThis.fetch) {
    const code = String(schemeCode).trim();
    if (!/^\d+$/.test(code)) throw new Error('Scheme code must be a number');
    const res = await fetchImpl(`https://api.mfapi.in/mf/${code}/latest`);
    if (!res.ok) throw new Error(`mfapi.in returned ${res.status}`);
    return parseMfapiLatest(await res.json());
}

/** Market value of a unit holding at a NAV, to the paisa. */
export function markToMarket(units, nav) {
    return Math.round(toNumber(units) * toNumber(nav) * 100) / 100;
}
