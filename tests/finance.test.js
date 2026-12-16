import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../services/finance.js';

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('toNumber handles sheet strings and junk', () => {
    assert.equal(F.toNumber('1,20,000'), 120000);
    assert.equal(F.toNumber('₹ 5,000.50'), 5000.5);
    assert.equal(F.toNumber(null), 0);
    assert.equal(F.toNumber('abc'), 0);
    assert.equal(F.toNumber(NaN), 0);
});

test('frequency conversion', () => {
    assert.equal(F.toMonthly(120000, 'Yearly'), 10000);
    assert.equal(F.toAnnual(5000, 'Quarterly'), 20000);
    assert.equal(F.toAnnual(1000, 'Monthly'), 12000);
});

test('EMI matches the standard formula', () => {
    close(F.emi(1000000, 10, 10), 13215.07);
    close(F.emi(120000, 0, 1), 10000);
    assert.equal(F.emi(0, 10, 10), 0);
});

test('outstanding balance runs from principal to zero', () => {
    close(F.outstandingBalance(1000000, 10, 10, 0), 1000000);
    assert.equal(F.outstandingBalance(1000000, 10, 10, 120), 0);
    const mid = F.outstandingBalance(1000000, 10, 10, 60);
    assert.ok(mid > 500000 && mid < 1000000, 'interest-heavy early payments leave more than half after half the term');
    // Cross-check against a month-by-month simulation.
    let bal = 1000000; const p = F.emi(1000000, 10, 10);
    for (let m = 0; m < 60; m++) bal = bal * (1 + 0.1 / 12) - p;
    close(mid, bal, 0.5);
});

test('SIP future value (start-of-month contributions)', () => {
    close(F.sipFutureValue(10000, 12, 10), 2323390.76, 1);
    assert.equal(F.sipFutureValue(1000, 0, 1), 12000);
    const s = F.sipSummary({ investment: 10000, rate: 12, tenure: 10 });
    assert.equal(s.totalInvested, 1200000);
    close(s.gain, s.maturity - 1200000);
});

test('required SIP inverts SIP future value', () => {
    const target = F.sipFutureValue(7500, 11, 15);
    close(F.requiredMonthlySip(target, 11, 180), 7500);
});

test('retirement plan validates ages and credits active SIPs at projected value', () => {
    assert.equal(F.retirementPlan({ currentAge: 40, retirementAge: 40, lifeExpectancy: 85 }).valid, false);
    assert.equal(F.retirementPlan({ currentAge: 30, retirementAge: 60, lifeExpectancy: 55 }).valid, false);
    const base = { currentAge: 30, retirementAge: 60, lifeExpectancy: 85, monthlyExpense: 50000, savings: 500000, inflationPct: 6, preReturnPct: 12, postReturnPct: 7 };
    const a = F.retirementPlan(base);
    const b = F.retirementPlan({ ...base, activeMonthlySip: 5000 });
    assert.ok(a.valid && b.valid);
    close(a.futureMonthlyExpense, 50000 * Math.pow(1.06, 30));
    close(b.gap, Math.max(0, a.gap - F.sipFutureValue(5000, 12, 30)), 1);
    assert.equal(a.projection[0].wealth, 500000);
    assert.equal(a.projection.length, 31);
    // With the computed extra SIP the path should land on the corpus.
    close(a.projection.at(-1).wealth, a.corpusNeeded, a.corpusNeeded * 0.001);
});

test('summary derives investments and loan balances instead of copying them', () => {
    const state = {
        networth: [
            { type: 'Asset', category: 'Bank/Cash', amount: 200000 },
            { type: 'Asset', category: 'Real Estate', amount: 3000000 },
            { type: 'Liability', category: 'Credit Card', amount: 20000 },
        ],
        investments: [{ type: 'Mutual Fund', invested: 100000, current: 125000 }],
        emi: [{ principal: 1000000, rate: 10, tenure: 10, monthsPaid: 0 }],
        income: [{ inputAmount: 100000, frequency: 'Monthly' }, { inputAmount: 120000, frequency: 'Yearly' }],
        expenses: [{ inputAmount: 30000, frequency: 'Monthly' }],
        sip: [{ investment: 5000 }],
        insurance: [{ premium: 1000, frequency: 'Monthly', cover: 10000000 }],
    };
    const s = F.summarize(state);
    assert.equal(s.assets, 3325000);
    close(s.liabilities, 1020000);
    close(s.netWorth, 2305000);
    assert.equal(s.liquidAssets, 325000);
    assert.equal(s.monthlyIncome, 110000);
    close(s.monthlyEmi, 13215.07);
    close(s.freeCash, 110000 - 30000 - 13215.07);
    assert.equal(s.annualPremium, 12000);
    assert.equal(s.sipMonthly, 5000);
});

test('summary of an empty profile has no fabricated numbers', () => {
    const s = F.summarize({});
    assert.equal(s.netWorth, 0);
    assert.equal(s.savingsRate, null);
    assert.equal(s.emergencyMonths, null);
});

test('paid-off loans stop counting toward EMI outflow', () => {
    const s = F.summarize({ emi: [{ principal: 100000, rate: 9, tenure: 1, monthsPaid: 12 }] });
    assert.equal(s.monthlyEmi, 0);
    assert.equal(s.loansOutstanding, 0);
});
