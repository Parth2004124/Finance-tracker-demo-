import { StorageService } from '../services/storage.js';

let incomes = [];
let profile = {};
let myChart = null;
let currentFrequency = 'Monthly';

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-sky-900">Income Tracker</h1>
                    <p class="text-sky-600 text-sm">Visualize your cash flow and income sources</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-sky-600 border border-sky-100">
                    <span id="sourceCountBadge">0</span> Active Sources
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Income Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-sky-50/50">
                            <h2 class="font-semibold text-sky-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                                Add Income Source
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow">
                            <!-- Source Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Source Name</label>
                                <input type="text" id="sourceName" placeholder="e.g. Salary, Freelance" class="w-full px-4 py-2 bg-sky-50/30 border border-sky-100 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all placeholder-sky-800/30 text-sky-900">
                            </div>

                            <!-- Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="amountInput" value="50000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-sky-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="amountRange" min="1000" max="500000" step="1000" value="50000" class="w-full accent-sky-500">
                            </div>

                            <!-- Frequency Toggle -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Frequency</label>
                                <div class="flex bg-sky-100 rounded-lg p-1 w-full">
                                    <button id="btnMonthly" class="flex-1 py-2 rounded-md text-sm font-semibold shadow-sm bg-white text-sky-600 transition-all">Monthly</button>
                                    <button id="btnYearly" class="flex-1 py-2 rounded-md text-sm font-semibold text-gray-500 hover:text-sky-600 transition-all">Yearly</button>
                                </div>
                            </div>

                            <!-- Preview Current Entry -->
                            <div class="bg-gradient-to-r from-sky-50 to-blue-50 rounded-xl p-4 flex justify-between items-center mt-4 border border-sky-100">
                                <div>
                                    <p class="text-xs text-sky-600 font-semibold uppercase">Annual Impact</p>
                                    <p class="text-lg font-bold text-sky-800" id="previewAnnual">₹0</p>
                                </div>
                                <button id="addIncomeBtn" class="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total Income Card -->
                        <div class="bg-gradient-to-br from-sky-500 to-blue-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-sky-100 text-xs font-bold uppercase tracking-wider mb-1">Total Monthly Income</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalMonthlyDisplay">₹0</h2>
                            
                            <div class="pt-4 border-t border-sky-400/30">
                                 <p class="text-sky-200 text-xs font-bold uppercase tracking-wider mb-1">Total Annual Income</p>
                                 <p class="text-xl font-semibold" id="totalAnnualDisplay">₹0</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Source Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="incomeChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-sky-50/30">
                            <h3 class="font-bold text-gray-700">Income Sources</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="listContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-30 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                <p class="text-sm">Add your income sources to start tracking.</p>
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
    const [incData, profData] = await Promise.all([
        StorageService.load('income') || [],
        StorageService.load('profile') || []
    ]);
    incomes = incData;
    profile = Array.isArray(profData) ? (profData[0] || {}) : profData;

    // 2. Chart
    initChart();

    // 3. UI
    const amountInput = document.getElementById('amountInput');
    const amountRange = document.getElementById('amountRange');

    setupSync(amountInput, amountRange);
    amountInput.addEventListener('input', updatePreview);

    document.getElementById('btnMonthly').addEventListener('click', () => setFrequency('Monthly'));
    document.getElementById('btnYearly').addEventListener('click', () => setFrequency('Yearly'));
    document.getElementById('addIncomeBtn').addEventListener('click', addIncome);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    setFrequency('Monthly');
    renderList();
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

async function save() {
    await StorageService.save('income', incomes);

    // Sync to Profile
    const total = incomes.reduce((sum, item) => {
        const val = Number(item.annualVal);
        return sum + (isNaN(val) ? 0 : val);
    }, 0) / 12; // Monthly average

    // Silent update if profile exists (don't overwrite name/age if null, but if they exist keep them)
    if (profile) {
        profile.monthlyIncome = total; // Add this field
        await StorageService.save('profile', [profile]);
    }

    showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('incomeChart').getContext('2d');

    if (Chart.getChart("incomeChart")) {
        Chart.getChart("incomeChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#0EA5E9', '#38BDF8', '#7DD3FC', '#BAE6FD', '#0284C7'
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right', labels: { boxWidth: 12, font: { family: "'Inter', sans-serif", size: 10 } } },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            let label = ' ' + formatCurrency(context.parsed);
                            let total = context.dataset.data.reduce((a, b) => a + b, 0);
                            let percentage = ((context.parsed / total) * 100).toFixed(1) + '%';
                            return label + ' (' + percentage + ')';
                        }
                    }
                }
            }
        }
    });
}

function setFrequency(freq) {
    currentFrequency = freq;

    const btnMonthly = document.getElementById('btnMonthly');
    const btnYearly = document.getElementById('btnYearly');

    if (freq === 'Monthly') {
        btnMonthly.classList.add('bg-white', 'text-sky-600', 'shadow-sm');
        btnMonthly.classList.remove('text-gray-500');
        btnYearly.classList.remove('bg-white', 'text-sky-600', 'shadow-sm');
        btnYearly.classList.add('text-gray-500');
    } else {
        btnYearly.classList.add('bg-white', 'text-sky-600', 'shadow-sm');
        btnYearly.classList.remove('text-gray-500');
        btnMonthly.classList.remove('bg-white', 'text-sky-600', 'shadow-sm');
        btnMonthly.classList.add('text-gray-500');
    }
    updatePreview();
}

function updatePreview() {
    const amount = parseFloat(document.getElementById('amountInput').value) || 0;
    let annual = 0;

    if (currentFrequency === 'Monthly') {
        annual = amount * 12;
    } else {
        annual = amount;
    }

    document.getElementById('previewAnnual').innerText = formatCurrencyCompact(annual);
}

function addIncome() {
    const nameInput = document.getElementById('sourceName');
    const amountInput = document.getElementById('amountInput');

    const name = nameInput.value.trim() || `Source ${incomes.length + 1}`;
    const amount = parseFloat(amountInput.value);

    if (!amount) return;

    let monthlyVal = 0;
    let annualVal = 0;

    if (currentFrequency === 'Monthly') {
        monthlyVal = amount;
        annualVal = amount * 12;
    } else {
        monthlyVal = amount / 12;
        annualVal = amount;
    }

    const income = {
        id: Date.now(),
        name,
        inputAmount: amount,
        frequency: currentFrequency,
        monthlyVal,
        annualVal
    };

    incomes.push(income);
    save();

    nameInput.value = "";
    nameInput.focus();

    renderList();
    updateDashboard();
}

function deleteItem(id) {
    incomes = incomes.filter(i => i.id !== id);
    save();
    renderList();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure?')) {
        incomes = [];
        save();
        renderList();
        updateDashboard();
    }
}

function renderList() {
    const container = document.getElementById('listContainer');
    const emptyState = document.getElementById('emptyState');
    const badge = document.getElementById('sourceCountBadge');

    container.innerHTML = '';
    badge.innerText = incomes.length;

    if (incomes.length === 0) {
        container.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...incomes].reverse().forEach(item => {
        const el = document.createElement('div');
        el.className = 'income-item bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-all';
        el.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-lg border border-sky-100">
                    <span class="item-icon">${item.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${item.name}</h4>
                    <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-gray-100 text-gray-500">${item.frequency}</span>
                </div>
            </div>
            
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Amount</p>
                    <p class="font-bold text-sky-600">${formatCurrency(item.inputAmount)}</p>
                </div>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" data-id="${item.id}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;

        el.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item.id));
        container.appendChild(el);
    });
}

function updateDashboard() {
    const totalMonthly = incomes.reduce((sum, item) => sum + item.monthlyVal, 0);
    const totalAnnual = incomes.reduce((sum, item) => sum + item.annualVal, 0);

    document.getElementById('totalMonthlyDisplay').innerText = formatCurrency(totalMonthly);
    document.getElementById('totalAnnualDisplay').innerText = formatCurrencyCompact(totalAnnual);

    if (myChart) {
        if (incomes.length === 0) {
            myChart.data.labels = [];
            myChart.data.datasets[0].data = [];
        } else {
            myChart.data.labels = incomes.map(i => i.name);
            myChart.data.datasets[0].data = incomes.map(i => i.annualVal);
        }
        myChart.update();
    }
}

// Utils
function setupSync(numInput, rngInput) {
    if (!numInput || !rngInput) return;

    numInput.addEventListener('input', () => {
        rngInput.value = numInput.value;
    });
    rngInput.addEventListener('input', () => {
        numInput.value = rngInput.value;
        updatePreview();
    });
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
