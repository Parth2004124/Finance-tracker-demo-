import { StorageService } from '../services/storage.js';

let entries = [];
let currentType = 'Asset';
let myChart = null;

// Categories
const assetCategories = ['Real Estate', 'Stocks/MF', 'Bank/Cash', 'Vehicle', 'Gold/Jewelry', 'Business', 'Other'];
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
    // 1. Restore & Interconnect
    const [nwData, invData, emiData] = await Promise.all([
        StorageService.load('networth') || [],
        StorageService.load('investments') || [],
        StorageService.load('emi') || []
    ]);
    entries = nwData;

    // Auto-Sync External Data
    syncExternalData(invData, emiData);

    // 2. Chart
    initChart();

    // 3. UI logic
    const amountInput = document.getElementById('amountInput');
    const amountRange = document.getElementById('amountRange');

    setupSync(amountInput, amountRange);

    document.getElementById('btnAsset').addEventListener('click', () => setEntryType('Asset'));
    document.getElementById('btnLiability').addEventListener('click', () => setEntryType('Liability'));
    document.getElementById('submitBtn').addEventListener('click', addEntry);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    populateCategories();
    renderLists();
    updateDashboard();
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = msg;
        toast.classList.remove('translate-y-20');
        setTimeout(() => toast.classList.add('translate-y-20'), 2000);
    }
}

async function save(silent = false) {
    await StorageService.save('networth', entries);
    if (!silent) showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('balanceChart').getContext('2d');

    if (Chart.getChart("balanceChart")) {
        Chart.getChart("balanceChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Assets', 'Liabilities'],
            datasets: [{
                label: 'Value',
                data: [0, 0],
                backgroundColor: [
                    '#14B8A6', // Teal 500
                    '#EF4444'  // Red 500
                ],
                borderRadius: 6,
                barThickness: 40
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y', // Horizontal bar
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return ' ' + formatCurrency(context.parsed.x);
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { callback: (value) => formatCurrencyCompact(value), font: { size: 10 } }
                },
                y: {
                    grid: { display: false },
                    ticks: { font: { size: 11, weight: 'bold' } }
                }
            }
        }
    });
}

function setEntryType(type) {
    currentType = type;

    const btnAsset = document.getElementById('btnAsset');
    const btnLiability = document.getElementById('btnLiability');
    const submitBtn = document.getElementById('submitBtn');

    if (type === 'Asset') {
        btnAsset.className = "flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all shadow-sm bg-white text-teal-600";
        btnLiability.className = "flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all text-gray-500 hover:text-red-500";
        submitBtn.innerText = "Add Asset";
        submitBtn.className = "w-full mt-4 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2";
    } else {
        btnLiability.className = "flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all shadow-sm bg-white text-red-500";
        btnAsset.className = "flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all text-gray-500 hover:text-teal-600";
        submitBtn.innerText = "Add Liability";
        submitBtn.className = "w-full mt-4 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2";
    }

    populateCategories();
}

function populateCategories() {
    const categoryInput = document.getElementById('categoryInput');
    categoryInput.innerHTML = '';
    const cats = currentType === 'Asset' ? assetCategories : liabilityCategories;
    cats.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.innerText = cat;
        categoryInput.appendChild(opt);
    });
}

function addEntry() {
    const entryNameInput = document.getElementById('entryName');
    const amountInput = document.getElementById('amountInput');
    const categoryInput = document.getElementById('categoryInput');

    const name = entryNameInput.value.trim() || `${currentType} ${entries.length + 1}`;
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;

    if (!amount) return;

    const entry = {
        id: Date.now(),
        type: currentType,
        name,
        category,
        amount
    };

    entries.push(entry);
    save();

    // Reset
    entryNameInput.value = "";
    entryNameInput.focus();

    renderLists();
    updateDashboard();
}

function deleteEntry(id) {
    entries = entries.filter(e => e.id !== id);
    save();
    renderLists();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure you want to reset all Net worth data?')) {
        entries = [];
        save();
        renderLists();
        updateDashboard();
    }
}

function renderLists() {
    const assetList = document.getElementById('assetList');
    const liabilityList = document.getElementById('liabilityList');
    const emptyAsset = document.getElementById('emptyAsset');
    const emptyLiability = document.getElementById('emptyLiability');

    assetList.innerHTML = '';
    assetList.appendChild(emptyAsset);
    liabilityList.innerHTML = '';
    liabilityList.appendChild(emptyLiability);

    const assets = entries.filter(e => e.type === 'Asset');
    const liabilities = entries.filter(e => e.type === 'Liability');

    document.getElementById('totalItemsBadge').innerText = entries.length;
    document.getElementById('assetCount').innerText = assets.length;
    document.getElementById('liabilityCount').innerText = liabilities.length;

    if (assets.length > 0) emptyAsset.style.display = 'none';
    else emptyAsset.style.display = 'flex';

    if (liabilities.length > 0) emptyLiability.style.display = 'none';
    else emptyLiability.style.display = 'flex';

    assets.reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = 'list-item bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center gap-3 group';
        if (item.isSystem) {
            div.innerHTML = `
                <div class="flex flex-col">
                    <span class="font-bold text-teal-800 text-sm flex items-center gap-1">
                        ${item.name} 
                        <svg class="w-3 h-3 text-teal-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                    </span>
                    <span class="text-[10px] text-teal-500 uppercase font-semibold">Synced Automatically</span>
                </div>
                <div class="flex items-center gap-3">
                    <span class="font-bold text-sm text-teal-600">${formatCurrency(item.amount)}</span>
                </div>
            `;
        } else {
            div.innerHTML = `
            <div class="flex flex-col">
                <span class="font-bold text-gray-700 text-sm">${item.name}</span>
                <span class="text-[10px] text-gray-400 uppercase font-semibold">${item.category}</span>
            </div>
            <div class="flex items-center gap-3">
                <span class="font-bold text-sm text-teal-600">${formatCurrency(item.amount)}</span>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            `;
            div.querySelector('.delete-btn').addEventListener('click', () => deleteEntry(item.id));
        }
        assetList.appendChild(div);
    });

    liabilities.reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = 'list-item bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center gap-3 group';
        if (item.isSystem) {
            div.innerHTML = `
                <div class="flex flex-col">
                    <span class="font-bold text-red-800 text-sm flex items-center gap-1">
                        ${item.name}
                        <svg class="w-3 h-3 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                    </span>
                    <span class="text-[10px] text-red-400 uppercase font-semibold">Synced Automatically</span>
                </div>
                <div class="flex items-center gap-3">
                    <span class="font-bold text-sm text-red-500">${formatCurrency(item.amount)}</span>
                </div>
            `;
        } else {
            div.innerHTML = `
            <div class="flex flex-col">
                <span class="font-bold text-gray-700 text-sm">${item.name}</span>
                <span class="text-[10px] text-gray-400 uppercase font-semibold">${item.category}</span>
            </div>
            <div class="flex items-center gap-3">
                <span class="font-bold text-sm text-red-500">${formatCurrency(item.amount)}</span>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            `;
            div.querySelector('.delete-btn').addEventListener('click', () => deleteEntry(item.id));
        }
        liabilityList.appendChild(div);
    });
}

function updateDashboard() {
    const totalAssets = entries.filter(e => e.type === 'Asset').reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const totalLiabilities = entries.filter(e => e.type === 'Liability').reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const netWorth = totalAssets - totalLiabilities;

    document.getElementById('totalAssetsDisplay').innerText = formatCurrencyCompact(totalAssets);
    document.getElementById('totalLiabilitiesDisplay').innerText = formatCurrencyCompact(totalLiabilities);

    const nwDisplay = document.getElementById('netWorthDisplay');
    nwDisplay.innerText = formatCurrency(netWorth);
    if (netWorth >= 0) nwDisplay.className = "text-4xl font-bold text-teal-700";
    else nwDisplay.className = "text-4xl font-bold text-red-600";

    // Update Chart
    if (myChart) {
        myChart.data.datasets[0].data = [totalAssets, totalLiabilities];
        myChart.update();
    }
}

function syncExternalData(invData, emiData) {
    let modified = false;

    // 1. Sync Investments (Assets)
    const totalInv = (invData || []).reduce((sum, item) => sum + (Number(item.current) || Number(item.amount) || 0), 0);
    const invIdx = entries.findIndex(e => e.isSystem && e.name === 'Investment Portfolio');

    if (totalInv > 0) {
        if (invIdx >= 0) {
            if (entries[invIdx].amount !== totalInv) {
                entries[invIdx].amount = totalInv;
                modified = true;
            }
        } else {
            entries.push({
                id: 'sys_inv',
                isSystem: true,
                type: 'Asset',
                name: 'Investment Portfolio',
                category: 'Stocks/MF',
                amount: totalInv
            });
            modified = true;
        }
    } else {
        // Remove if exists and is now 0
        if (invIdx >= 0) {
            entries.splice(invIdx, 1);
            modified = true;
        }
    }

    // 2. Sync Loans (Liabilities)
    const totalLoans = (emiData || []).reduce((sum, item) => sum + (Number(item.principal) || 0), 0);
    // Note: Re-find index because splice above might have shifted it (rare but possible if index order matters)
    // Actually safe to just findIndex again.
    const loanIdx = entries.findIndex(e => e.isSystem && e.name === 'Total Outstanding Loans');

    if (totalLoans > 0) {
        if (loanIdx >= 0) {
            if (entries[loanIdx].amount !== totalLoans) {
                entries[loanIdx].amount = totalLoans;
                modified = true;
            }
        } else {
            entries.push({
                id: 'sys_emi',
                isSystem: true,
                type: 'Liability',
                name: 'Total Outstanding Loans',
                category: 'Personal Loan',
                amount: totalLoans
            });
            modified = true;
        }
    } else {
        // Remove if exists and is now 0 (Loan Deleted)
        if (loanIdx >= 0) {
            entries.splice(loanIdx, 1);
            modified = true;
        }
    }

    if (modified) save(true); // Save silently
}

// Utils

function setupSync(numInput, rngInput) {
    numInput.addEventListener('input', () => rngInput.value = numInput.value);
    rngInput.addEventListener('input', () => numInput.value = rngInput.value);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(num);
}

function formatCurrencyCompact(num) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        maximumFractionDigits: 1
    }).format(num);
}
