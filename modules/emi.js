import { StorageService } from '../services/storage.js';
import { emi, loanSummary, summarize } from '../services/finance.js';
import { LOAN_PRESETS } from '../services/market.js';
import { formatCurrency, formatCurrencyCompact, escapeHtml, showToast, syncInputs } from '../services/format.js';

let loans = [];
let monthlyIncome = 0;
let myChart = null;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-indigo-900">EMI Portfolio</h1>
                    <p class="text-indigo-600 text-sm">Manage multiple loans in one view</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-indigo-600 border border-indigo-100">
                    <span id="loanCountBadge">0</span> Active Loans
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Loan Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-indigo-50/50">
                            <h2 class="font-semibold text-indigo-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                                Add New Loan
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow">
                            <!-- Loan Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Loan Name</label>
                                <input type="text" id="loanName" placeholder="e.g. Home Loan" class="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder-indigo-300 text-indigo-900">
                            </div>

                            <!-- Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="amountInput" value="500000" class="w-28 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="amountRange" min="10000" max="10000000" step="5000" value="500000" class="w-full text-indigo-600">
                            </div>

                            <!-- Interest Rate -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Interest (%)</label>
                                    <input type="number" id="rateInput" value="8.5" step="0.1" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="rateRange" min="1" max="30" step="0.1" value="8.5" class="w-full">
                                <div class="flex flex-wrap gap-2 mt-3">
                                    ${LOAN_PRESETS.map(p => `<button type="button" data-preset="${p.id}" class="rate-preset text-[11px] font-semibold px-2.5 py-1 rounded-full border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100">${escapeHtml(p.label)}</button>`).join('')}
                                </div>
                                <p id="presetNote" class="hidden text-[11px] text-gray-500 mt-2 leading-snug"></p>
                            </div>

                            <!-- Tenure -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tenure (Years)</label>
                                    <input type="number" id="tenureInput" value="5" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="tenureRange" min="1" max="30" step="1" value="5" class="w-full">
                            </div>

                            <!-- Instalments already paid -->
                            <div class="flex justify-between items-end">
                                <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">EMIs Already Paid <span class="normal-case font-normal text-gray-400">(months)</span></label>
                                <input type="number" id="paidInput" value="0" min="0" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                            </div>

                            <!-- Preview Current Entry -->
                            <div class="bg-indigo-50 rounded-xl p-4 flex justify-between items-center mt-4 border border-indigo-100">
                                <div>
                                    <p class="text-xs text-indigo-500 font-semibold uppercase">Current EMI</p>
                                    <p class="text-lg font-bold text-indigo-700" id="previewEMI">₹0</p>
                                </div>
                                <button id="addLoanBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add Loan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total EMI Card -->
                        <div class="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Total Monthly EMI</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalMonthlyEMI">₹0</h2>
                            <div class="flex gap-4 text-sm opacity-90 border-t border-white/20 pt-4">
                                <div>
                                    <span class="block text-xs opacity-70">Total Principal</span>
                                    <span class="font-semibold" id="totalPrincipal">₹0</span>
                                </div>
                                <div class="w-px bg-white opacity-20"></div>
                                <div>
                                    <span class="block text-xs opacity-70">Total Interest</span>
                                    <span class="font-semibold" id="totalInterest">₹0</span>
                                </div>
                                <div class="w-px bg-white opacity-20"></div>
                                <div>
                                    <span class="block text-xs opacity-70">Still Owed</span>
                                    <span class="font-semibold" id="totalOutstanding">₹0</span>
                                </div>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Portfolio Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="portfolioChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active Loans List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50/50">
                            <h3 class="font-bold text-gray-700">Your Loans</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="loanListContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                                <p>No loans added yet.</p>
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
    const state = await StorageService.loadAll(['emi', 'income']);
    loans = state.emi;
    monthlyIncome = summarize(state).monthlyIncome;

    initChart();
    syncInputs(document.getElementById('amountInput'), document.getElementById('amountRange'), updatePreview);
    syncInputs(document.getElementById('rateInput'), document.getElementById('rateRange'), updatePreview);
    syncInputs(document.getElementById('tenureInput'), document.getElementById('tenureRange'), updatePreview);

    document.getElementById('addLoanBtn').addEventListener('click', addLoan);
    document.querySelectorAll('.rate-preset').forEach(btn => btn.addEventListener('click', () => applyPreset(btn.dataset.preset)));
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    updatePreview();
    refresh();
}

async function save() {
    await StorageService.save('emi', loans);
    showToast('Saved');
}

function refresh() {
    renderLoans();
    updateDashboard();
}

function initChart() {
    const canvas = document.getElementById('portfolioChart');
    Chart.getChart(canvas)?.destroy();
    myChart = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: { labels: ['Principal', 'Interest'], datasets: [{ data: [1, 0], backgroundColor: ['#4F46E5', '#A5B4FC'], borderWidth: 0, hoverOffset: 4 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right', labels: { boxWidth: 12, font: { family: "'Inter', sans-serif", size: 10 } } },
                tooltip: { callbacks: { label: (context) => ' ' + formatCurrency(context.parsed) } },
            },
        },
    });
}

function readForm() {
    return {
        principal: parseFloat(document.getElementById('amountInput').value) || 0,
        rate: parseFloat(document.getElementById('rateInput').value) || 0,
        tenure: parseFloat(document.getElementById('tenureInput').value) || 0,
        monthsPaid: parseInt(document.getElementById('paidInput').value, 10) || 0,
    };
}

function updatePreview() {
    const f = readForm();
    document.getElementById('previewEMI').innerText = formatCurrency(emi(f.principal, f.rate, f.tenure));
}

function addLoan() {
    const nameInput = document.getElementById('loanName');
    const f = readForm();
    if (!(f.principal > 0) || !(f.tenure > 0)) return showToast('Enter a loan amount and tenure');
    if (f.monthsPaid < 0 || f.monthsPaid > f.tenure * 12) return showToast('EMIs paid cannot exceed the tenure');

    loans.push({ id: Date.now(), name: nameInput.value.trim() || `Loan ${loans.length + 1}`, ...f });
    save();
    nameInput.value = '';
    nameInput.focus();
    refresh();
}

function deleteLoan(id) {
    loans = loans.filter(l => l.id !== id);
    save();
    refresh();
}

function clearAll() {
    if (!confirm('Remove all loans?')) return;
    loans = [];
    save();
    refresh();
}

function renderLoans() {
    const container = document.getElementById('loanListContainer');
    const emptyState = document.getElementById('emptyState');
    document.getElementById('loanCountBadge').innerText = loans.length;

    container.innerHTML = '';
    if (loans.length === 0) {
        container.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...loans].reverse().forEach(loan => {
        const s = loanSummary(loan);
        const item = document.createElement('div');
        item.className = 'bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-shadow';
        item.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg border border-indigo-100">
                    <span>${escapeHtml(loan.name.charAt(0).toUpperCase())}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${escapeHtml(loan.name)}</h4>
                    <p class="text-xs text-gray-500">${loan.rate}% for ${loan.tenure} years · ${s.monthsLeft} EMIs left</p>
                </div>
            </div>
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Monthly</p>
                    <p class="font-bold text-indigo-600">${formatCurrency(s.emi)}</p>
                </div>
                <div class="text-right hidden sm:block">
                    <p class="text-xs text-gray-400 uppercase">Still Owed</p>
                    <p class="font-semibold text-gray-700">${formatCurrencyCompact(s.outstanding)}</p>
                </div>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" aria-label="Delete ${escapeHtml(loan.name)}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;
        item.querySelector('.delete-btn').addEventListener('click', () => deleteLoan(loan.id));
        container.appendChild(item);
    });
}

function updateDashboard() {
    const rows = loans.map(l => ({ ...l, ...loanSummary(l) }));
    const active = rows.filter(r => r.monthsLeft > 0);
    const totalMonthly = active.reduce((s, r) => s + r.emi, 0);
    const totalPrincipal = rows.reduce((s, r) => s + r.principal, 0);
    const totalInterest = rows.reduce((s, r) => s + r.totalInterest, 0);
    const totalOutstanding = rows.reduce((s, r) => s + r.outstanding, 0);

    document.getElementById('totalMonthlyEMI').innerText = formatCurrency(totalMonthly);
    document.getElementById('totalPrincipal').innerText = formatCurrencyCompact(totalPrincipal);
    document.getElementById('totalInterest').innerText = formatCurrencyCompact(totalInterest);
    document.getElementById('totalOutstanding').innerText = formatCurrencyCompact(totalOutstanding);

    const cardTitle = document.querySelector('.text-indigo-200.text-xs');
    if (cardTitle) {
        if (monthlyIncome > 0 && totalMonthly > 0) {
            const dti = (totalMonthly / monthlyIncome) * 100;
            cardTitle.innerHTML = `Total Monthly EMI <span class="${dti > 40 ? 'text-red-300' : 'text-indigo-200'} ml-2">(${dti.toFixed(1)}% of Income)</span>`;
        } else {
            cardTitle.innerText = 'Total Monthly EMI';
        }
    }

    const ds = myChart.data.datasets[0];
    if (rows.length === 0) {
        ds.data = [1, 0];
        ds.backgroundColor = ['#E5E7EB', '#E5E7EB'];
    } else {
        ds.data = [totalPrincipal, totalInterest];
        ds.backgroundColor = ['#4F46E5', '#C084FC'];
    }
    myChart.update();
}

/** Fill rate and tenure from a lender's published rate and show its source. */
function applyPreset(presetId) {
    const p = LOAN_PRESETS.find(x => x.id === presetId);
    if (!p) return;
    for (const [field, value] of [['rate', p.rate], ['tenure', p.tenure]]) {
        document.getElementById(`${field}Input`).value = value;
        document.getElementById(`${field}Range`).value = value;
    }
    const name = document.getElementById('loanName');
    if (!name.value.trim()) name.value = p.type;
    const note = document.getElementById('presetNote');
    note.innerText = p.note;
    note.classList.remove('hidden');
    updatePreview();
}
