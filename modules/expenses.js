import { StorageService } from '../services/storage.js';
import { toMonthly, toAnnual, summarize } from '../services/finance.js';
import { formatCurrency, formatCurrencyCompact, escapeHtml, showToast, syncInputs } from '../services/format.js';

let expenses = [];
let monthlyIncome = 0;
let monthlyEmi = 0;
let myChart = null;
let currentFrequency = 'Monthly';

const categoryColors = {
    'Housing': '#E11D48', 'Food': '#F43F5E', 'Transport': '#FB7185', 'Utilities': '#FDA4AF',
    'Health': '#FECDD3', 'Entertainment': '#DB2777', 'Shopping': '#BE185D', 'Other': '#9F1239', 'Loan EMIs': '#881337',
};

const categoryIcons = {
    'Housing': '🏠', 'Food': '🍔', 'Transport': '🚗', 'Utilities': '💡',
    'Health': '💊', 'Entertainment': '🎬', 'Shopping': '🛍️', 'Other': '📝', 'Loan EMIs': '🏦',
};

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-rose-900">Expense Tracker</h1>
                    <p class="text-rose-600 text-sm">Track spending and spot budget leaks</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-rose-600 border border-rose-100">
                    <span id="expenseCountBadge">0</span> Active Items
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Expense Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-rose-50/50">
                            <h2 class="font-semibold text-rose-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Add New Expense
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-5 flex-grow">
                            <!-- Expense Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Expense Name</label>
                                <input type="text" id="expenseName" placeholder="e.g. Rent, Groceries" class="w-full px-4 py-2 bg-rose-50/30 border border-rose-100 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all placeholder-rose-800/30 text-rose-900">
                            </div>

                            <!-- Category Selection -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Category</label>
                                <div class="grid grid-cols-2 gap-2">
                                    <select id="categoryInput" class="col-span-2 w-full px-4 py-2 bg-rose-50/30 border border-rose-100 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none text-rose-900 appearance-none cursor-pointer">
                                        <option value="Housing">Housing</option>
                                        <option value="Food">Food & Dining</option>
                                        <option value="Transport">Transport</option>
                                        <option value="Utilities">Utilities</option>
                                        <option value="Health">Health & Fitness</option>
                                        <option value="Entertainment">Entertainment</option>
                                        <option value="Shopping">Shopping</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="amountInput" value="5000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-rose-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="amountRange" min="100" max="100000" step="100" value="5000" class="w-full accent-rose-500">
                            </div>

                            <!-- Frequency Toggle -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Frequency</label>
                                <div class="flex bg-rose-100 rounded-lg p-1 w-full">
                                    <button id="btnMonthly" class="flex-1 py-2 rounded-md text-sm font-semibold shadow-sm bg-white text-rose-600 transition-all">Monthly</button>
                                    <button id="btnYearly" class="flex-1 py-2 rounded-md text-sm font-semibold text-gray-500 hover:text-rose-600 transition-all">Yearly</button>
                                </div>
                            </div>

                            <!-- Preview Current Entry -->
                            <div class="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-4 flex justify-between items-center mt-2 border border-rose-100">
                                <div>
                                    <p class="text-xs text-rose-600 font-semibold uppercase">Annual Cost</p>
                                    <p class="text-lg font-bold text-rose-800" id="previewAnnual">₹0</p>
                                </div>
                                <button id="addExpenseBtn" class="bg-rose-600 hover:bg-rose-700 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add Expense
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total Expense Card -->
                        <div class="bg-gradient-to-br from-rose-600 to-pink-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-rose-100 text-xs font-bold uppercase tracking-wider mb-1">Total Monthly Spending</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalMonthlyDisplay">₹0</h2>
                            
                            <div class="pt-4 border-t border-rose-400/30">
                                 <p class="text-rose-200 text-xs font-bold uppercase tracking-wider mb-1">Total Annual Spending</p>
                                 <p class="text-xl font-semibold" id="totalAnnualDisplay">₹0</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Category Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="expenseChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-rose-50/30">
                            <h3 class="font-bold text-gray-700">Recent Expenses</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="listContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-30 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                <p class="text-sm">No expenses added yet.</p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            
            <div id="toast" class="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-20 transition-transform duration-300 z-50">
                Saved to cloud
            </div>
        </div>
    `;
}

export async function init() {
    const state = await StorageService.loadAll(['expenses', 'income', 'emi']);
    expenses = state.expenses;
    const summary = summarize(state);
    monthlyIncome = summary.monthlyIncome;
    monthlyEmi = summary.monthlyEmi; // shown as a read-only row, never saved

    initChart();
    syncInputs(document.getElementById('amountInput'), document.getElementById('amountRange'), updatePreview);

    document.getElementById('btnMonthly').addEventListener('click', () => setFrequency('Monthly'));
    document.getElementById('btnYearly').addEventListener('click', () => setFrequency('Yearly'));
    document.getElementById('addExpenseBtn').addEventListener('click', addExpense);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    setFrequency('Monthly');
    refresh();
}

/** User expenses plus the derived EMI row from the EMI Portfolio. */
function rows() {
    const list = [...expenses];
    if (monthlyEmi > 0) {
        list.push({ id: 'sys_emi', isSystem: true, name: 'Loan EMIs (from EMI Portfolio)', category: 'Loan EMIs', inputAmount: monthlyEmi, frequency: 'Monthly' });
    }
    return list;
}

async function save() {
    await StorageService.save('expenses', expenses);
    showToast('Saved');
}

function refresh() {
    renderList();
    updateDashboard();
}

function initChart() {
    const canvas = document.getElementById('expenseChart');
    Chart.getChart(canvas)?.destroy();
    myChart = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderWidth: 0, hoverOffset: 4 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right', labels: { boxWidth: 12, font: { family: "'Inter', sans-serif", size: 10 } } },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            return ` ${formatCurrency(context.parsed)} (${((context.parsed / total) * 100).toFixed(1)}%)`;
                        },
                    },
                },
            },
        },
    });
}

function setFrequency(freq) {
    currentFrequency = freq;
    const on = ['bg-white', 'text-rose-600', 'shadow-sm'];
    const [active, inactive] = freq === 'Monthly'
        ? [document.getElementById('btnMonthly'), document.getElementById('btnYearly')]
        : [document.getElementById('btnYearly'), document.getElementById('btnMonthly')];
    active.classList.add(...on); active.classList.remove('text-gray-500');
    inactive.classList.remove(...on); inactive.classList.add('text-gray-500');
    updatePreview();
}

function updatePreview() {
    const amount = parseFloat(document.getElementById('amountInput').value) || 0;
    document.getElementById('previewAnnual').innerText = formatCurrencyCompact(toAnnual(amount, currentFrequency));
}

function addExpense() {
    const nameInput = document.getElementById('expenseName');
    const amount = parseFloat(document.getElementById('amountInput').value);
    if (!(amount > 0)) return showToast('Enter an amount above zero');

    expenses.push({
        id: Date.now(),
        name: nameInput.value.trim() || `Item ${expenses.length + 1}`,
        category: document.getElementById('categoryInput').value,
        inputAmount: amount,
        frequency: currentFrequency,
    });
    save();
    nameInput.value = '';
    nameInput.focus();
    refresh();
}

function deleteItem(id) {
    expenses = expenses.filter(i => i.id !== id);
    save();
    refresh();
}

function clearAll() {
    if (!confirm('Remove all expenses?')) return;
    expenses = [];
    save();
    refresh();
}

function renderList() {
    const container = document.getElementById('listContainer');
    const emptyState = document.getElementById('emptyState');
    const list = rows();
    document.getElementById('expenseCountBadge').innerText = expenses.length;

    container.innerHTML = '';
    if (list.length === 0) {
        container.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...list].reverse().forEach(item => {
        const el = document.createElement('div');
        el.className = 'expense-item bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-all';
        el.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg border border-rose-100">
                    <span class="text-sm">${categoryIcons[item.category] || '💸'}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${escapeHtml(item.name)}</h4>
                    <div class="flex gap-2 text-[10px] font-bold uppercase tracking-wide">
                        <span class="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-500">${escapeHtml(item.category)}</span>
                        <span class="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-400">${escapeHtml(item.frequency)}</span>
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Amount</p>
                    <p class="font-bold text-rose-600">${formatCurrency(item.inputAmount)}</p>
                </div>
                ${item.isSystem
                    ? '<span class="text-xs font-bold text-rose-400 bg-rose-50 px-2 py-1 rounded">Synced</span>'
                    : `<button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" aria-label="Delete ${escapeHtml(item.name)}">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>`}
            </div>
        `;
        el.querySelector('.delete-btn')?.addEventListener('click', () => deleteItem(item.id));
        container.appendChild(el);
    });
}

function updateDashboard() {
    const list = rows();
    const totalMonthly = list.reduce((s, i) => s + toMonthly(i.inputAmount, i.frequency), 0);
    const totalAnnual = totalMonthly * 12;

    const cardTitle = document.querySelector('.text-rose-100');
    if (cardTitle && monthlyIncome > 0) {
        const percent = (totalMonthly / monthlyIncome) * 100;
        cardTitle.innerHTML = `Spending <span class="${percent > 100 ? 'text-red-200' : 'text-rose-100'}">${percent.toFixed(1)}%</span> of Income`;
    }
    document.getElementById('totalMonthlyDisplay').innerText = formatCurrency(totalMonthly);
    document.getElementById('totalAnnualDisplay').innerText = formatCurrencyCompact(totalAnnual);

    const catTotals = {};
    list.forEach(i => { catTotals[i.category] = (catTotals[i.category] || 0) + toAnnual(i.inputAmount, i.frequency); });
    const labels = Object.keys(catTotals);
    myChart.data.labels = labels;
    myChart.data.datasets[0].data = Object.values(catTotals);
    myChart.data.datasets[0].backgroundColor = labels.map(c => categoryColors[c] || '#ccc');
    myChart.update();
}
