/**
 * Finance engine: every calculation the app shows lives here.
 *
 * All functions are pure (no DOM, no storage), so they can be unit-tested in
 * Node (`node --test tests/`) and reused by every module. Rates are annual
 * percentages (12 means 12% a year) unless a name says otherwise.
 */

/** Coerce anything a form, localStorage or a Google Sheet can hand us into a finite number. */
export function toNumber(value, fallback = 0) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
    if (value === null || value === undefined || value === '') return fallback;
    const cleaned = String(value).replace(/,/g, '').replace(/[^\d.eE+-]/g, '');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : fallback;
}

const sum = (list, pick) => (list || []).reduce((total, item) => total + toNumber(pick(item)), 0);

// ---------------------------------------------------------------------------
// Frequencies
// ---------------------------------------------------------------------------

export const PERIODS_PER_YEAR = {
    'Monthly': 12,
    'Quarterly': 4,
    'Half-Yearly': 2,
    'Yearly': 1,
    'Annually': 1,
    'Annual': 1,
};

export function toAnnual(amount, frequency = 'Monthly') {
    const periods = PERIODS_PER_YEAR[frequency] ?? 12;
    return toNumber(amount) * periods;
}

export function toMonthly(amount, frequency = 'Monthly') {
    return toAnnual(amount, frequency) / 12;
}

// ---------------------------------------------------------------------------
// Loans
// ---------------------------------------------------------------------------

/** Equated monthly instalment for a fully amortising loan. */
export function emi(principal, annualRatePct, years) {
    const p = toNumber(principal);
    const n = Math.round(toNumber(years) * 12);
    if (p <= 0 || n <= 0) return 0;
    const r = toNumber(annualRatePct) / 12 / 100;
    if (r === 0) return p / n;
    const growth = Math.pow(1 + r, n);
    return (p * r * growth) / (growth - 1);
}

/** Balance still owed after `monthsPaid` instalments. */
export function outstandingBalance(principal, annualRatePct, years, monthsPaid = 0) {
    const p = toNumber(principal);
    const n = Math.round(toNumber(years) * 12);
    const k = Math.min(Math.max(Math.round(toNumber(monthsPaid)), 0), n);
    if (p <= 0 || n <= 0) return 0;
    if (k >= n) return 0;
    const r = toNumber(annualRatePct) / 12 / 100;
    if (r === 0) return p * (1 - k / n);
    const payment = emi(p, annualRatePct, years);
    const growth = Math.pow(1 + r, k);
    return Math.max(0, p * growth - payment * ((growth - 1) / r));
}

/** Full summary of one loan record, derived from its inputs only. */
export function loanSummary(loan) {
    const principal = toNumber(loan.principal);
    const rate = toNumber(loan.rate);
    const tenure = toNumber(loan.tenure);
    const monthsPaid = toNumber(loan.monthsPaid);
    const payment = emi(principal, rate, tenure);
    const totalPayment = payment * Math.round(tenure * 12);
    return {
        emi: payment,
        totalPayment,
        totalInterest: Math.max(0, totalPayment - principal),
        outstanding: outstandingBalance(principal, rate, tenure, monthsPaid),
        monthsLeft: Math.max(0, Math.round(tenure * 12) - Math.round(monthsPaid)),
    };
}

// ---------------------------------------------------------------------------
// Growth
// ---------------------------------------------------------------------------

/** Future value of a monthly SIP, contributions at the start of each month. */
export function sipFutureValue(monthly, annualRatePct, years) {
    const p = toNumber(monthly);
    const n = Math.round(toNumber(years) * 12);
    if (p <= 0 || n <= 0) return 0;
    const i = toNumber(annualRatePct) / 12 / 100;
    if (i === 0) return p * n;
    return p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
}

export function sipSummary(sip) {
    const monthly = toNumber(sip.investment);
    const years = toNumber(sip.tenure);
    const maturity = sipFutureValue(monthly, sip.rate, years);
    const totalInvested = monthly * Math.round(years * 12);
    return { maturity, totalInvested, gain: maturity - totalInvested };
}

export function lumpsumFutureValue(amount, annualRatePct, years) {
    return toNumber(amount) * Math.pow(1 + toNumber(annualRatePct) / 100, toNumber(years));
}

/** Monthly SIP (start-of-month) needed to accumulate `target` in `months`. */
export function requiredMonthlySip(target, annualRatePct, months) {
    const t = toNumber(target);
    const n = Math.round(toNumber(months));
    if (t <= 0 || n <= 0) return 0;
    const i = toNumber(annualRatePct) / 12 / 100;
    if (i === 0) return t / n;
    return (t * i) / ((Math.pow(1 + i, n) - 1) * (1 + i));
}

// ---------------------------------------------------------------------------
// Investments
// ---------------------------------------------------------------------------

export function investmentSummary(item) {
    const invested = toNumber(item.invested);
    const current = toNumber(item.current);
    const diff = current - invested;
    return { invested, current, diff, percent: invested > 0 ? (diff / invested) * 100 : 0 };
}

// ---------------------------------------------------------------------------
// Retirement
// ---------------------------------------------------------------------------

/**
 * Retirement corpus and the monthly saving needed to reach it.
 *
 * The corpus is the present value, at retirement, of inflation-rising annual
 * expenses drawn at the start of each year and invested at `postReturnPct`.
 * Existing SIPs are credited at their projected value rather than rupee for rupee.
 */
export function retirementPlan({
    currentAge, retirementAge, lifeExpectancy,
    monthlyExpense, savings, inflationPct, preReturnPct, postReturnPct = 7, activeMonthlySip = 0,
}) {
    const age = toNumber(currentAge);
    const retAge = toNumber(retirementAge);
    const lifeAge = toNumber(lifeExpectancy);
    if (!(retAge > age)) return { valid: false, reason: 'Retirement age must be after current age.' };
    if (!(lifeAge > retAge)) return { valid: false, reason: 'Life expectancy must be after retirement age.' };

    const inflation = toNumber(inflationPct) / 100;
    const yearsToRetirement = retAge - age;
    const yearsInRetirement = lifeAge - retAge;
    const months = yearsToRetirement * 12;

    const futureMonthlyExpense = toNumber(monthlyExpense) * Math.pow(1 + inflation, yearsToRetirement);
    const annualExpenseAtRetirement = futureMonthlyExpense * 12;

    const realRate = (1 + toNumber(postReturnPct) / 100) / (1 + inflation) - 1;
    let corpusNeeded;
    if (Math.abs(realRate) < 1e-12) {
        corpusNeeded = annualExpenseAtRetirement * yearsInRetirement;
    } else {
        corpusNeeded = annualExpenseAtRetirement * ((1 - Math.pow(1 + realRate, -yearsInRetirement)) / realRate) * (1 + realRate);
    }

    const fvSavings = lumpsumFutureValue(savings, preReturnPct, yearsToRetirement);
    const fvActiveSip = sipFutureValue(activeMonthlySip, preReturnPct, yearsToRetirement);
    const gap = Math.max(0, corpusNeeded - fvSavings - fvActiveSip);
    const additionalSip = requiredMonthlySip(gap, preReturnPct, months);

    // Year-by-year wealth path if the user keeps active SIPs and adds the extra amount.
    // Lump sums compound yearly and SIPs monthly, matching the formulas above.
    const monthlyContribution = toNumber(activeMonthlySip) + additionalSip;
    const projection = [];
    for (let y = 0; y <= yearsToRetirement; y++) {
        const wealth = lumpsumFutureValue(savings, preReturnPct, y) + sipFutureValue(monthlyContribution, preReturnPct, y);
        projection.push({ age: age + y, wealth });
    }


    return {
        valid: true,
        yearsToRetirement, yearsInRetirement,
        futureMonthlyExpense, corpusNeeded, fvSavings, fvActiveSip, gap,
        additionalSip, onTrack: gap === 0, projection,
    };
}

// ---------------------------------------------------------------------------
// Insurance
// ---------------------------------------------------------------------------

export function daysUntil(dateStr, today = new Date()) {
    if (!dateStr) return null;
    const target = new Date(dateStr);
    if (Number.isNaN(target.getTime())) return null;
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);
    return Math.round((target - start) / 86400000);
}

// ---------------------------------------------------------------------------
// Whole-household summary
// ---------------------------------------------------------------------------

export const LIQUID_NETWORTH_CATEGORIES = ['Bank/Cash', 'Fixed Deposit', 'Stocks/MF'];
export const LIQUID_INVESTMENT_TYPES = ['Stocks', 'Mutual Fund', 'Fixed Deposit'];

/**
 * One consistent picture of the user's finances, computed from raw records.
 * Investments and loan balances are derived live, never copied into Net Worth,
 * so pages can no longer disagree with each other.
 */
export function summarize(state) {
    const networth = state.networth || [];
    const investments = state.investments || [];
    const loans = state.emi || [];
    const income = state.income || [];
    const expenses = state.expenses || [];
    const sips = state.sip || [];
    const policies = state.insurance || [];

    const manualAssets = networth.filter(e => e.type === 'Asset');
    const manualLiabilities = networth.filter(e => e.type === 'Liability');
    const loanRows = loans.map(l => ({ ...l, ...loanSummary(l) }));

    const investmentsCurrent = sum(investments, i => i.current);
    const investmentsInvested = sum(investments, i => i.invested);
    const loansOutstanding = sum(loanRows, l => l.outstanding);

    const assets = sum(manualAssets, e => e.amount) + investmentsCurrent;
    const liabilities = sum(manualLiabilities, e => e.amount) + loansOutstanding;

    const liquidAssets =
        sum(manualAssets.filter(e => LIQUID_NETWORTH_CATEGORIES.includes(e.category)), e => e.amount) +
        sum(investments.filter(i => LIQUID_INVESTMENT_TYPES.includes(i.type)), i => i.current);

    const monthlyIncome = sum(income, i => toMonthly(i.inputAmount, i.frequency));
    const monthlyExpenses = sum(expenses, e => toMonthly(e.inputAmount, e.frequency));
    const monthlyEmi = sum(loanRows, l => (l.monthsLeft > 0 ? l.emi : 0));
    const monthlyOutflow = monthlyExpenses + monthlyEmi;
    const freeCash = monthlyIncome - monthlyOutflow;

    return {
        assets, liabilities, netWorth: assets - liabilities,
        manualAssets: sum(manualAssets, e => e.amount),
        manualLiabilities: sum(manualLiabilities, e => e.amount),
        investmentsCurrent, investmentsInvested, loansOutstanding, liquidAssets,
        monthlyIncome, monthlyExpenses, monthlyEmi, monthlyOutflow, freeCash,
        savingsRate: monthlyIncome > 0 ? (freeCash / monthlyIncome) * 100 : null,
        debtToIncome: monthlyIncome > 0 ? (monthlyEmi / monthlyIncome) * 100 : null,
        emergencyMonths: monthlyOutflow > 0 ? liquidAssets / monthlyOutflow : null,
        sipMonthly: sum(sips, s => s.investment),
        totalCover: sum(policies, p => p.cover),
        annualPremium: sum(policies, p => toAnnual(p.premium, p.frequency)),
        counts: {
            investments: investments.length, loans: loans.length, policies: policies.length,
            income: income.length, expenses: expenses.length, sips: sips.length,
        },
    };
}
