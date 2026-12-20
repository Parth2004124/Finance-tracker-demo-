/**
 * Storage: local-first, per-browser, with optional backup to the user's OWN Google Sheet.
 *
 * - Every read returns a normalised value (an array for lists, an object for
 *   singletons), never null, so modules can't crash on a first visit.
 * - Numbers are coerced on the way in and out, so values that come back from a
 *   Sheet as strings ("1,20,000") still add up.
 * - Derived values (EMI, maturity, P&L, "synced" system rows) are NOT stored;
 *   pages compute them from the finance engine.
 * - Cloud backup is off until the user pastes their own Apps Script URL on the
 *   Profile page. There is no shared endpoint, so one visitor's data can never
 *   reach another visitor.
 */
import { toNumber } from './finance.js';

const PREFIX = 'fin_app_';
const SYNC_URL_KEY = `${PREFIX}sync_url`;

const num = (v) => toNumber(v);
const str = (v) => (v === null || v === undefined ? '' : String(v));
const id = (v) => (v === null || v === undefined || v === '' ? Date.now() + Math.random() : v);

/** Field-level schema: which fields are kept and how they are coerced. */
export const SCHEMAS = {
    profile: { kind: 'object', fields: { name: str, age: num, retirementAge: num, lifeExpectancy: num, updatedAt: str } },
    income: { kind: 'list', fields: { id, name: str, inputAmount: num, frequency: str } },
    expenses: { kind: 'list', fields: { id, name: str, category: str, inputAmount: num, frequency: str } },
    emi: { kind: 'list', fields: { id, name: str, principal: num, rate: num, tenure: num, monthsPaid: num } },
    investments: { kind: 'list', fields: { id, name: str, type: str, invested: num, current: num, schemeCode: str, units: num, nav: num, navDate: str } },
    sip: { kind: 'list', fields: { id, name: str, investment: num, rate: num, tenure: num } },
    networth: { kind: 'list', fields: { id, type: str, name: str, category: str, amount: num } },
    insurance: { kind: 'list', fields: { id, name: str, type: str, premium: num, cover: num, frequency: str, renewalDate: str } },
    retirement: {
        kind: 'object',
        fields: { currentAge: num, retirementAge: num, lifeExpectancy: num, expense: num, savings: num, inflation: num, returnRate: num, postReturnRate: num },
    },
    will: { kind: 'object', fields: null }, // free-form document; stored as-is
};

/** Fill legacy fields from the pre-rebuild format so existing users keep their data. */
function upgradeLegacy(type, row) {
    const r = { ...row };
    if ((type === 'income' || type === 'expenses') && (r.inputAmount === undefined || r.inputAmount === '')) {
        if (r.monthlyVal !== undefined && r.monthlyVal !== '') { r.inputAmount = r.monthlyVal; r.frequency = 'Monthly'; }
        else if (r.amount !== undefined) { r.inputAmount = r.amount; r.frequency = r.frequency || 'Monthly'; }
    }
    if ((type === 'income' || type === 'expenses') && !r.frequency) r.frequency = 'Monthly';
    if (type === 'insurance' && !r.frequency) r.frequency = 'Annual';
    if (type === 'investments' && (r.invested === undefined || r.invested === '') && r.amount !== undefined) r.invested = r.amount;
    if (type === 'investments' && (r.current === undefined || r.current === '')) r.current = r.invested;
    return r;
}

function normaliseRow(type, row) {
    const schema = SCHEMAS[type];
    if (!schema || !schema.fields || !row || typeof row !== 'object') return row;
    const src = upgradeLegacy(type, row);
    const out = {};
    for (const [key, coerce] of Object.entries(schema.fields)) {
        if (schema.kind === 'object' && (src[key] === undefined || src[key] === '')) continue;
        out[key] = coerce(src[key]);
    }
    return out;
}

/** Turn whatever was stored (array, object, wrapped object, junk) into the canonical shape. */
export function normalise(type, data) {
    const schema = SCHEMAS[type] || { kind: 'list', fields: null };
    if (schema.kind === 'object') {
        const obj = Array.isArray(data) ? data[0] : data;
        if (!obj || typeof obj !== 'object') return {};
        return schema.fields ? normaliseRow(type, obj) : { ...obj };
    }
    const list = Array.isArray(data) ? data : [];
    return list
        .filter(row => row && typeof row === 'object' && !row.isSystem)
        .map(row => normaliseRow(type, row));
}

function readLocal(type) {
    try {
        const raw = localStorage.getItem(PREFIX + type);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        console.warn(`Ignoring unreadable saved data for ${type}`, e);
        return null;
    }
}

/** The Apps Script backend stores one row per item, so singletons are wrapped (free-form ones as JSON). */
function toRows(type, clean) {
    if (Array.isArray(clean)) return clean;
    return [SCHEMAS[type]?.fields ? clean : { json: JSON.stringify(clean) }];
}

async function postToCloud(payload) {
    const url = StorageService.getSyncUrl();
    if (!url) return null;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids a CORS preflight on Apps Script
        body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Cloud backup responded ${response.status}`);
    return response.json();
}

export const StorageService = {
    types: Object.keys(SCHEMAS),

    /** Read one dataset. Always resolves to an array or object, never null. */
    async load(type) {
        return normalise(type, readLocal(type));
    },

    /** Read several datasets at once: `await loadAll(['income', 'emi'])` → { income, emi }. */
    async loadAll(types = this.types) {
        const entries = await Promise.all(types.map(async t => [t, await this.load(t)]));
        return Object.fromEntries(entries);
    },

    /** Save locally, then back up to the user's own sheet if they set one up. */
    async save(type, data) {
        const clean = normalise(type, data);
        try {
            localStorage.setItem(PREFIX + type, JSON.stringify(clean));
        } catch (e) {
            console.error('Local save failed', e);
            return false;
        }
        if (this.getSyncUrl()) {
            postToCloud({ action: 'SAVE', type, data: toRows(type, clean), timestamp: new Date().toISOString() })
                .catch(e => console.warn('Cloud backup failed; data is saved in this browser.', e));
        }
        return true;
    },

    getSyncUrl() {
        try { return localStorage.getItem(SYNC_URL_KEY) || ''; } catch { return ''; }
    },

    setSyncUrl(url) {
        const trimmed = str(url).trim();
        if (trimmed && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(trimmed)) {
            throw new Error('Paste the Web app URL of your own Apps Script deployment (https://script.google.com/macros/s/…/exec).');
        }
        if (trimmed) localStorage.setItem(SYNC_URL_KEY, trimmed);
        else localStorage.removeItem(SYNC_URL_KEY);
    },

    /** Upload every dataset to the user's sheet. */
    async pushAll() {
        if (!this.getSyncUrl()) throw new Error('No backup sheet connected.');
        for (const type of this.types) {
            const clean = await this.load(type);
            await postToCloud({ action: 'SAVE', type, data: toRows(type, clean), timestamp: new Date().toISOString() });
        }
    },

    /** Replace local data with what is in the user's sheet. Only runs when the user asks. */
    async pullAll() {
        if (!this.getSyncUrl()) throw new Error('No backup sheet connected.');
        for (const type of this.types) {
            const result = await postToCloud({ action: 'GET', type });
            if (!Array.isArray(result)) continue;
            let data = result;
            if (!SCHEMAS[type]?.fields && result[0]?.json) {
                try { data = JSON.parse(result[0].json); } catch { data = {}; }
            }
            localStorage.setItem(PREFIX + type, JSON.stringify(normalise(type, data)));
        }
    },
};
