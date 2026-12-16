import { StorageService } from '../services/storage.js';
import { investmentSummary, summarize } from '../services/finance.js';
import { formatCurrency, formatCurrencyCompact, escapeHtml, showToast, syncInputs } from '../services/format.js';

let investments = [];
let annualIncome = 0;
let myChart = null;

const typeColors = {
    'Stocks': '#8B5CF6', 'Mutual Fund': '#EC4899', 'Gold': '#F59E0B', 'Real Estate': '#10B981',
    'Fixed Deposit': '#3B82F6', 'Crypto': '#6366F1', 'Other': '#9CA3AF',
};

const typeIcons = {
    'Stocks': '📈', 'Mutual Fund': '📊', 'Gold': '🥇',
    'Real Estate': '🏠', 'Fixed Deposit': '🏦', 'Crypto': '₿', 'Other': '💼',
};

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-violet-900">Investment Portfolio</h1>
                    <p class="text-violet-700 text-sm">Track performance and asset allocation</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-violet-600 border border-violet-100">
                    <span id="investCountBadge">0</span> Holdings
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Investment Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-violet-50/50">
                            <h2 class="font-semibold text-violet-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                                Add Investment
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-5 flex-grow">
                            <!-- Asset Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Asset Name</label>
                                <input type="text" id="assetName" placeholder="e.g. Reliance, Nifty 50 ETF" class="w-full px-4 py-2 bg-violet-50/30 border border-violet-100 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none transition-all placeholder-violet-800/30 text-violet-900">
                            </div>

                            <!-- Type Selection -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Asset Class</label>
                                <div class="grid grid-cols-2 gap-2">
                                    <select id="typeInput" class="col-span-2 w-full px-4 py-2 bg-violet-50/30 border border-violet-100 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none text-violet-900 appearance-none cursor-pointer">
                                        <option value="Stocks">Stocks / Equity</option>
                                        <option value="Mutual Fund">Mutual Fund</option>
                                        <option value="Gold">Gold / Silver</option>
                                        <option value="Real Estate">Real Estate</option>
                                        <option value="Fixed Deposit">Fixed Deposit / Debt</option>
                                        <option value="Crypto">Crypto</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Invested Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Invested Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="investedInput" value="50000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-violet-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="investedRange" min="1000" max="1000000" step="1000" value="50000" class="w-full text-violet-500">
                            </div>

                            <!-- Current Value -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Current Value</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="currentInput" value="55000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-violet-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="currentRange" min="0" max="1500000" step="1000" value="55000" class="w-full text-violet-500">
                            </div>

                            <!-- Preview Gain/Loss -->
                            <div class="bg-violet-50 rounded-xl p-4 flex justify-between items-center mt-2 border border-violet-100">
                                <div>
                                    <p class="text-xs text-violet-400 font-semibold uppercase">P/L Estimate</p>
                                    <p class="text-lg font-bold text-green-500" id="previewPL">+₹0 (0%)</p>
                                </div>
                                <button id="addInvestBtn" class="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add to Portfolio
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Portfolio Value Card -->
                        <div class="bg-gradient-to-br from-violet-600 to-purple-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-violet-200 text-xs font-bold uppercase tracking-wider mb-1">Current Portfolio Value</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalValueDisplay">₹0</h2>
                            
                            <div class="flex justify-between pt-4 border-t border-violet-400/30">
                                 <div>
                                    <p class="text-violet-200 text-[10px] font-bold uppercase tracking-wider">Invested</p>
                                    <p class="text-lg font-semibold" id="totalInvestedDisplay">₹0</p>
                                 </div>
                                 <div class="text-right">
                                    <p class="text-violet-200 text-[10px] font-bold uppercase tracking-wider">Total P/L</p>
                                    <p class="text-lg font-bold text-green-300" id="totalPLDisplay">₹0</p>
                                 </div>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Asset Allocation</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="allocationChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-violet-50/30">
                            <h3 class="font-bold text-gray-700">Your Holdings</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="listContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-30 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                <p class="text-sm">Add assets to track your wealth.</p>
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
    const state = await StorageService.loadAll(['investments', 'income']);
    investments = state.investments;
    annualIncome = summarize(state).monthlyIncome * 12;

    initChart();
    syncInputs(document.getElementById('investedInput'), document.getElementById('investedRange'), updatePreview);
    syncInputs(document.getElementById('currentInput'), document.getElementById('currentRange'), updatePreview);

    document.getElementById('addInvestBtn').addEventListener('click', addInvestment);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    updatePreview();
    refresh();
}

async function save() {
    await StorageService.save('investments', investments);
    showToast('Saved');
}

function refresh() {
    renderList();
    updateDashboard();
}

function initChart() {
    const canvas = document.getElementById('allocationChart');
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
                tooltip: { callbacks: { label: (context) => ' ' + formatCurrency(context.parsed) } },
            },
        },
    });
}

function plText(diff, percent, compact = true) {
    const sign = diff >= 0 ? '+' : '';
    return `${sign}${compact ? formatCurrencyCompact(diff) : formatCurrency(diff)} (${sign}${percent.toFixed(1)}%)`;
}

function updatePreview() {
    const s = investmentSummary({
        invested: parseFloat(document.getElementById('investedInput').value) || 0,
        current: parseFloat(document.getElementById('currentInput').value) || 0,
    });
    const el = document.getElementById('previewPL');
    el.className = `text-lg font-bold ${s.diff >= 0 ? 'text-green-500' : 'text-red-500'}`;
    el.innerText = plText(s.diff, s.percent);
}

function addInvestment() {
    const nameInput = document.getElementById('assetName');
    const invested = parseFloat(document.getElementById('investedInput').value);
    const current = parseFloat(document.getElementById('currentInput').value);
    if (!(invested >= 0) || !(current >= 0)) return showToast('Enter invested and current values');

    investments.push({
        id: Date.now(),
        name: nameInput.value.trim() || `Asset ${investments.length + 1}`,
        type: document.getElementById('typeInput').value,
        invested,
        current,
    });
    save();
    nameInput.value = '';
    nameInput.focus();
    refresh();
}

function deleteItem(id) {
    investments = investments.filter(i => i.id !== id);
    save();
    refresh();
}

function clearAll() {
    if (!confirm('Remove all investments?')) return;
    investments = [];
    save();
    refresh();
}

function renderList() {
    const listContainer = document.getElementById('listContainer');
    const emptyState = document.getElementById('emptyState');
    document.getElementById('investCountBadge').innerText = investments.length;

    listContainer.innerHTML = '';
    if (investments.length === 0) {
        listContainer.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...investments].reverse().forEach(item => {
        const s = investmentSummary(item);
        const div = document.createElement('div');
        div.className = 'bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-shadow';
        div.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-bold text-lg border border-violet-100">
                    <span class="text-sm">${typeIcons[item.type] || '💼'}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${escapeHtml(item.name)}</h4>
                    <div class="flex gap-2 text-[10px] font-bold uppercase tracking-wide mt-1">
                        <span class="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-500">${escapeHtml(item.type)}</span>
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Current Value</p>
                    <p class="font-bold text-gray-800">${formatCurrency(s.current)}</p>
                </div>
                <div class="text-right w-20">
                    <p class="text-xs text-gray-400 uppercase">Return</p>
                    <p class="font-bold ${s.diff >= 0 ? 'text-green-500' : 'text-red-500'}">${s.diff >= 0 ? '+' : ''}${s.percent.toFixed(1)}%</p>
                </div>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" aria-label="Delete ${escapeHtml(item.name)}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;
        div.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item.id));
        listContainer.appendChild(div);
    });
}

function updateDashboard() {
    const totals = investmentSummary({
        invested: investments.reduce((s, i) => s + i.invested, 0),
        current: investments.reduce((s, i) => s + i.current, 0),
    });

    document.getElementById('totalValueDisplay').innerText = formatCurrency(totals.current);
    document.getElementById('totalInvestedDisplay').innerText = formatCurrencyCompact(totals.invested);

    const subtext = document.querySelector('.text-violet-200.text-xs');
    if (subtext) {
        subtext.innerHTML = annualIncome > 0
            ? `Current Portfolio Value <span class="opacity-75">(${(totals.current / annualIncome).toFixed(1)}x Annual Income)</span>`
            : 'Current Portfolio Value';
    }

    const plDisplay = document.getElementById('totalPLDisplay');
    plDisplay.innerText = plText(totals.diff, totals.percent);
    plDisplay.className = `text-lg font-bold ${totals.diff >= 0 ? 'text-green-300' : 'text-red-300'}`;

    const typeTotals = {};
    investments.forEach(i => { typeTotals[i.type] = (typeTotals[i.type] || 0) + i.current; });
    const labels = Object.keys(typeTotals);
    myChart.data.labels = labels;
    myChart.data.datasets[0].data = Object.values(typeTotals);
    myChart.data.datasets[0].backgroundColor = labels.map(t => typeColors[t] || '#ccc');
    myChart.update();
}
