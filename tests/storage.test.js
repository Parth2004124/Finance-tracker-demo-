import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: k => mem.delete(k),
};
let fetchCalls = [];
globalThis.fetch = async (url, opts) => { fetchCalls.push({ url, body: JSON.parse(opts.body) }); return { ok: true, json: async () => [] }; };

const { StorageService, normalise } = await import('../services/storage.js');

beforeEach(() => { mem.clear(); fetchCalls = []; });

test('first visit returns empty shapes, never null', async () => {
    assert.deepEqual(await StorageService.load('income'), []);
    assert.deepEqual(await StorageService.load('profile'), {});
    const all = await StorageService.loadAll(['emi', 'retirement']);
    assert.deepEqual(all, { emi: [], retirement: {} });
});

test('corrupt saved data is ignored instead of crashing', async () => {
    mem.set('fin_app_income', '{not json');
    assert.deepEqual(await StorageService.load('income'), []);
});

test('legacy rows are upgraded and system rows dropped', () => {
    const out = normalise('income', [
        { id: 1, name: 'Salary', monthlyVal: '85,000', annualVal: 1020000 },
        { id: 'sys', isSystem: true, name: 'ghost' },
    ]);
    assert.deepEqual(out, [{ id: 1, name: 'Salary', inputAmount: 85000, frequency: 'Monthly' }]);
    const nw = normalise('networth', [{ id: 'sys_inv', isSystem: true, type: 'Asset', amount: 5 }]);
    assert.deepEqual(nw, []);
});

test('singletons accept the wrapped array form the sheet returns', () => {
    assert.deepEqual(normalise('profile', [{ name: 'A', age: '31' }]), { name: 'A', age: 31 });
});

test('nothing is sent anywhere unless the user connects their own sheet', async () => {
    await StorageService.save('income', [{ id: 1, name: 'x', inputAmount: 1, frequency: 'Monthly' }]);
    assert.equal(fetchCalls.length, 0);
    assert.throws(() => StorageService.setSyncUrl('https://evil.example.com/collect'));
    StorageService.setSyncUrl('https://script.google.com/macros/s/ABC_123-x/exec');
    await StorageService.save('profile', { name: 'A' });
    await new Promise(r => setTimeout(r, 0));
    assert.equal(fetchCalls.length, 1);
    assert.deepEqual(fetchCalls[0].body.data, [{ name: 'A' }]);
});

test('free-form will document round-trips through the sheet as JSON', async () => {
    StorageService.setSyncUrl('https://script.google.com/macros/s/ABC/exec');
    await StorageService.save('will', { testator: 'A', bequests: [{ to: 'B' }] });
    await new Promise(r => setTimeout(r, 0));
    assert.deepEqual(JSON.parse(fetchCalls[0].body.data[0].json), { testator: 'A', bequests: [{ to: 'B' }] });
});

test('a fund holding keeps its scheme code, units and NAV date; plain holdings get empty NAV fields', () => {
    const [fund, stock] = normalise('investments', [
        { id: 1, name: 'UTI Nifty 50', type: 'Mutual Fund', invested: 90000, current: '99988.72', schemeCode: 120716, units: '553.15', nav: '180.7624', navDate: '2026-12-17' },
        { id: 2, name: 'Reliance', type: 'Stocks', invested: 10000, current: 12000 },
    ]);
    assert.equal(fund.schemeCode, '120716');
    assert.equal(fund.units, 553.15);
    assert.equal(fund.nav, 180.7624);
    assert.equal(fund.navDate, '2026-12-17');
    assert.equal(fund.current, 99988.72);
    assert.equal(stock.schemeCode, '');
    assert.equal(stock.units, 0);
});
