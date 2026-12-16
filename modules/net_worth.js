import { StorageService } from '../services/storage.js';
import { summarize } from '../services/finance.js';
import { formatCurrency, formatCurrencyCompact, escapeHtml, showToast, syncInputs } from '../services/format.js';

let entries = [];
let derived = [];
let currentType = 'Asset';
let myChart = null;

const assetCategories = ['Real Estate', 'Stocks/MF', 'Bank/Cash', 'Fixed Deposit', 'Vehicle', 'Gold/Jewelry', 'Business', 'Other'];
const liabilityCategories = ['Home Loan', 'Car Loan', 'Personal Loan', 'Credit Card', 'Student Loan', 'Other'];

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-teal-900">Personal Balance Sheet</h1>
                    <p class="text-teal-700 text-sm">Track your Net Worth: Assets vs. Liabilities</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-teal-600 border border-teal-100">
                    <span id="totalItemsBadge">0</span> Entries
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Input Form -->
                <div class="w-full lg:w-4/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-teal-50/50">
                            <h2 class="font-semibold text-teal-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                                Add Entry
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow">
                            <!-- Type Toggle -->
                            <div class="flex justify-center mb-4">
                                <div class="bg-gray-100 p-1 rounded-lg flex w-full">
                                    <button id="btnAsset" class="flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all shadow-sm bg-white text-teal-600">
                                        + Asset
                                    </button>
                                    <button id="btnLiability" class="flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all text-gray-500 hover:text-red-500">
                                        - Liability
                                    </button>
                                </div>
                            </div>

                            <!-- Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Description / Name</label>
                                <input type="text" id="entryName" placeholder="e.g. Apartment, Car Loan" class="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all placeholder-gray-400 text-gray-800">
                            </div>

                            <!-- Category -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Category</label>
                                <select id="categoryInput" class="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none text-gray-800 appearance-none cursor-pointer">
                                    <!-- Options populated by JS -->
                                </select>
                            </div>

                            <!-- Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Value / Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="amountInput" value="100000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-teal-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="amountRange" min="1000" max="10000000" step="10000" value="100000" class="w-full text-teal-600">
                            </div>

                            <!-- Add Button -->
                            <button id="submitBtn" class="w-full mt-4 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2">
                                Add Asset
                            </button>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Lists -->
                <div class="w-full lg:w-8/12 flex flex-col gap-6">
                    
                    <!-- Net Worth Card -->
                    <div class="bg-white rounded-3xl p-6 shadow-lg border border-teal-100 flex flex-col md:flex-row gap-6 items-center justify-between">
                        <div class="flex flex-col justify-center">
                            <p class="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Net Worth</p>
                            <h2 class="text-4xl font-bold text-gray-800" id="netWorthDisplay">₹0</h2>
                            <div class="flex gap-4 mt-2 text-sm">
                                <span class="text-teal-600 font-medium">Assets: <span id="totalAssetsDisplay">₹0</span></span>
                                <span class="text-gray-300">|</span>
                                <span class="text-red-500 font-medium">Liabilities: <span id="totalLiabilitiesDisplay">₹0</span></span>
                            </div>
                        </div>
                        
                        <!-- Mini Chart -->
                        <div class="h-32 w-full md:w-64">
                            <canvas id="balanceChart"></canvas>
                        </div>
                    </div>

                    <!-- Two Columns for Lists -->
                    <div class="flex flex-col md:flex-row gap-6 h-full min-h-[400px]">
                        
                        <!-- Assets List -->
                        <div class="flex-1 glass-panel rounded-3xl flex flex-col bg-white/80 shadow-lg overflow-hidden">
                            <div class="p-4 border-b border-teal-50 bg-teal-50/30 flex justify-between items-center">
                                <h3 class="font-bold text-teal-800 flex items-center gap-2">
                                    <span class="w-2 h-2 rounded-full bg-teal-500"></span> Assets
                                </h3>
                                <span class="text-xs font-bold text-teal-600 bg-teal-100 px-2 py-1 rounded" id="assetCount">0</span>
                            </div>
                            <div id="assetList" class="p-3 space-y-2 overflow-y-auto custom-scroll flex-grow relative">
                                <!-- Empty State -->
                                <div id="emptyAsset" class="absolute inset-0 flex flex-col items-center justify-center text-gray-300">
                                    <p class="text-sm">No assets yet</p>
                                </div>
                            </div>
                        </div>

                        <!-- Liabilities List -->
                        <div class="flex-1 glass-panel rounded-3xl flex flex-col bg-white/80 shadow-lg overflow-hidden">
                            <div class="p-4 border-b border-red-50 bg-red-50/30 flex justify-between items-center">
                                <h3 class="font-bold text-red-800 flex items-center gap-2">
                                    <span class="w-2 h-2 rounded-full bg-red-500"></span> Liabilities
                                </h3>
                                <span class="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded" id="liabilityCount">0</span>
                                <button id="clearAllBtn" class="ml-2 text-[10px] text-gray-400 hover:text-red-600 underline">Reset</button>
                            </div>
                            <div id="liabilityList" class="p-3 space-y-2 overflow-y-auto custom-scroll flex-grow relative">
                                <!-- Empty State -->
                                <div id="emptyLiability" class="absolute inset-0 flex flex-col items-center justify-center text-gray-300">
                                    <p class="text-sm">Debt free!</p>
                                </div>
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
    const state = await StorageService.loadAll(['networth', 'investments', 'emi']);
    entries = state.networth;
    derived = derivedRows(state);

    initChart();
    syncInputs(document.getElementById('amountInput'), document.getElementById('amountRange'));

    document.getElementById('btnAsset').addEventListener('click', () => setEntryType('Asset'));
    document.getElementById('btnLiability').addEventListener('click', () => setEntryType('Liability'));
    document.getElementById('submitBtn').addEventListener('click', addEntry);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    populateCategories();
    refresh();
}

/** Read-only rows computed from other pages; they are shown here but never saved. */
function derivedRows(state) {
    const s = summarize({ investments: state.investments, emi: state.emi });
    const rows = [];
    if (s.investmentsCurrent > 0) rows.push({ id: 'sys_inv', isSystem: true, type: 'Asset', name: 'Investment Portfolio', category: 'From Investments', amount: s.investmentsCurrent });
    if (s.loansOutstanding > 0) rows.push({ id: 'sys_emi', isSystem: true, type: 'Liability', name: 'Outstanding Loans', category: 'From EMI Portfolio', amount: s.loansOutstanding });
    return rows;
}

const allRows = () => [...entries, ...derived];

async function save() {
    await StorageService.save('networth', entries);
    showToast('Saved');
}

function refresh() {
    renderLists();
    updateDashboard();
}

function initChart() {
    const canvas = document.getElementById('balanceChart');
    Chart.getChart(canvas)?.destroy();
    myChart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: { labels: ['Assets', 'Liabilities'], datasets: [{ label: 'Value', data: [0, 0], backgroundColor: ['#14B8A6', '#EF4444'], borderRadius: 6, barThickness: 40 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => ' ' + formatCurrency(context.parsed.x) } } },
            scales: {
                x: { beginAtZero: true, grid: { display: false }, ticks: { callback: (value) => formatCurrencyCompact(value), font: { size: 10 } } },
                y: { grid: { display: false }, ticks: { font: { size: 11, weight: 'bold' } } },
            },
        },
    });
}

function setEntryType(type) {
    currentType = type;
    const btnAsset = document.getElementById('btnAsset');
    const btnLiability = document.getElementById('btnLiability');
    const submitBtn = document.getElementById('submitBtn');
    const base = 'w-full mt-4 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2';
    if (type === 'Asset') {
        btnAsset.className = 'flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all shadow-sm bg-white text-teal-600';
        btnLiability.className = 'flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all text-gray-500 hover:text-red-500';
        submitBtn.innerText = 'Add Asset';
        submitBtn.className = `${base} bg-teal-600 hover:bg-teal-700`;
    } else {
        btnLiability.className = 'flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all shadow-sm bg-white text-red-500';
        btnAsset.className = 'flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all text-gray-500 hover:text-teal-600';
        submitBtn.innerText = 'Add Liability';
        submitBtn.className = `${base} bg-red-500 hover:bg-red-600`;
    }
    populateCategories();
}

function populateCategories() {
    const select = document.getElementById('categoryInput');
    select.innerHTML = '';
    (currentType === 'Asset' ? assetCategories : liabilityCategories).forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.innerText = cat;
        select.appendChild(opt);
    });
}

function addEntry() {
    const nameInput = document.getElementById('entryName');
    const amount = parseFloat(document.getElementById('amountInput').value);
    if (!(amount > 0)) return showToast('Enter an amount above zero');

    entries.push({
        id: Date.now(),
        type: currentType,
        name: nameInput.value.trim() || `${currentType} ${entries.length + 1}`,
        category: document.getElementById('categoryInput').value,
        amount,
    });
    save();
    nameInput.value = '';
    nameInput.focus();
    refresh();
}

function deleteEntry(id) {
    entries = entries.filter(e => e.id !== id);
    save();
    refresh();
}

function clearAll() {
    if (!confirm('Remove all manually added assets and liabilities? Investments and loans stay on their own pages.')) return;
    entries = [];
    save();
    refresh();
}

function rowHtml(item, tone) {
    const amountClass = tone === 'asset' ? 'text-teal-600' : 'text-red-500';
    if (item.isSystem) {
        const nameClass = tone === 'asset' ? 'text-teal-800' : 'text-red-800';
        const subClass = tone === 'asset' ? 'text-teal-500' : 'text-red-400';
        return `
            <div class="flex flex-col">
                <span class="font-bold ${nameClass} text-sm">${escapeHtml(item.name)}</span>
                <span class="text-[10px] ${subClass} uppercase font-semibold">Synced · ${escapeHtml(item.category)}</span>
            </div>
            <span class="font-bold text-sm ${amountClass}">${formatCurrency(item.amount)}</span>`;
    }
    return `
        <div class="flex flex-col">
            <span class="font-bold text-gray-700 text-sm">${escapeHtml(item.name)}</span>
            <span class="text-[10px] text-gray-400 uppercase font-semibold">${escapeHtml(item.category)}</span>
        </div>
        <div class="flex items-center gap-3">
            <span class="font-bold text-sm ${amountClass}">${formatCurrency(item.amount)}</span>
            <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors" aria-label="Delete ${escapeHtml(item.name)}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>`;
}

function renderLists() {
    const rows = allRows();
    const groups = [
        { type: 'Asset', list: document.getElementById('assetList'), empty: document.getElementById('emptyAsset'), count: 'assetCount', tone: 'asset' },
        { type: 'Liability', list: document.getElementById('liabilityList'), empty: document.getElementById('emptyLiability'), count: 'liabilityCount', tone: 'liability' },
    ];
    document.getElementById('totalItemsBadge').innerText = rows.length;

    for (const g of groups) {
        const items = rows.filter(r => r.type === g.type);
        g.list.innerHTML = '';
        g.list.appendChild(g.empty);
        g.empty.style.display = items.length ? 'none' : 'flex';
        document.getElementById(g.count).innerText = items.length;
        [...items].reverse().forEach(item => {
            const div = document.createElement('div');
            div.className = 'list-item bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center gap-3 group';
            div.innerHTML = rowHtml(item, g.tone);
            div.querySelector('.delete-btn')?.addEventListener('click', () => deleteEntry(item.id));
            g.list.appendChild(div);
        });
    }
}

function updateDashboard() {
    const rows = allRows();
    const totalAssets = rows.filter(e => e.type === 'Asset').reduce((s, e) => s + e.amount, 0);
    const totalLiabilities = rows.filter(e => e.type === 'Liability').reduce((s, e) => s + e.amount, 0);
    const netWorth = totalAssets - totalLiabilities;

    document.getElementById('totalAssetsDisplay').innerText = formatCurrencyCompact(totalAssets);
    document.getElementById('totalLiabilitiesDisplay').innerText = formatCurrencyCompact(totalLiabilities);
    const nwDisplay = document.getElementById('netWorthDisplay');
    nwDisplay.innerText = formatCurrency(netWorth);
    nwDisplay.className = `text-4xl font-bold ${netWorth >= 0 ? 'text-teal-700' : 'text-red-600'}`;

    myChart.data.datasets[0].data = [totalAssets, totalLiabilities];
    myChart.update();
}
