import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../services/market.js';
import { sipFutureValue } from '../services/finance.js';

test('small-savings card carries its period, source and the Q3 FY27 rates', () => {
    const r = Object.fromEntries(M.SMALL_SAVINGS.rates.map(x => [x.scheme, x.rate]));
    assert.deepEqual(r, { PPF: 7.1, SCSS: 8.2, SSY: 8.2, NSC: 7.7, KVP: 7.5 });
    assert.match(M.SMALL_SAVINGS.period, /Oct.Dec 2026/);
    assert.ok(M.SMALL_SAVINGS.source.length > 0);
});

test('presets state where their rate comes from', () => {
    for (const p of [...M.LOAN_PRESETS, ...M.SIP_PRESETS]) {
        assert.ok(p.rate > 0 && p.rate < 30, p.id);
        assert.ok(p.note.length > 20, `${p.id} needs a source note`);
    }
});

test('SIP preset matches the fund NAVs it quotes', () => {
    const years = (Date.UTC(2026, 11, 16) - Date.UTC(2021, 11, 1)) / (365.25 * 864e5);
    const cagr = (Math.pow(180.8088 / 115.3965, 1 / years) - 1) * 100;
    assert.ok(Math.abs(cagr - M.SIP_PRESETS[0].rate) < 0.05, `CAGR ${cagr.toFixed(2)}`);
    assert.ok(sipFutureValue(10000, 9.3, 10) < sipFutureValue(10000, 12, 10));
});

test('mfapi date and latest-NAV parsing', () => {
    assert.equal(M.mfapiDateToIso('17-12-2026'), '2026-12-17');
    assert.equal(M.mfapiDateToIso('2026/12/17'), '');
    const p = M.parseMfapiLatest({
        meta: { scheme_code: 120716, scheme_name: 'UTI Nifty 50 Index Fund - Growth Option- Direct' },
        data: [{ date: '17-12-2026', nav: '180.76240' }],
        status: 'SUCCESS',
    });
    assert.equal(p.nav, 180.7624);
    assert.equal(p.date, '2026-12-17');
    assert.throws(() => M.parseMfapiLatest({ data: [] }), /No NAV/);
    assert.throws(() => M.parseMfapiLatest({ data: [{ date: '01-01-2026', nav: 'N.A.' }] }), /No NAV/);
});

test('fetchLatestNav validates the code and surfaces HTTP errors', async () => {
    await assert.rejects(M.fetchLatestNav('12a'), /must be a number/);
    await assert.rejects(M.fetchLatestNav(1, async () => ({ ok: false, status: 503 })), /503/);
    let url = '';
    const p = await M.fetchLatestNav(120716, async (u) => { url = u; return { ok: true, json: async () => ({ data: [{ date: '17-12-2026', nav: '180.7624' }] }) }; });
    assert.equal(url, 'https://api.mfapi.in/mf/120716/latest');
    assert.equal(p.nav, 180.7624);
});

test('markToMarket rounds to the paisa', () => {
    assert.equal(M.markToMarket(553.15, 180.7624), 99988.72);
    assert.equal(M.markToMarket('x', 10), 0);
});
