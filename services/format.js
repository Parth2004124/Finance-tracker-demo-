/** Shared display helpers so every page formats money the same way and never injects raw user text. */
import { toNumber } from './finance.js';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inrCompact = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 });

export const formatCurrency = (n) => inr.format(toNumber(n));
export const formatCurrencyCompact = (n) => inrCompact.format(toNumber(n));
export const formatPercent = (n, digits = 0) => (n === null || n === undefined || !Number.isFinite(n) ? '—' : `${n.toFixed(digits)}%`);

export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = msg;
    toast.classList.remove('translate-y-20');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add('translate-y-20'), 2000);
}

/** Keep a number box and its slider in step; `onChange` runs after either moves. */
export function syncInputs(numInput, rangeInput, onChange) {
    if (!numInput || !rangeInput) return;
    numInput.addEventListener('input', () => { rangeInput.value = numInput.value; onChange?.(); });
    rangeInput.addEventListener('input', () => { numInput.value = rangeInput.value; onChange?.(); });
}
