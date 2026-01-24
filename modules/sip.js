import { StorageService } from '../services/storage.js';

let sips = [];
let myChart = null;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-emerald-900">Wealth Builder</h1>
                    <p class="text-emerald-600 text-sm">Plan your SIPs and track projected growth</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-emerald-600 border border-emerald-100">
                    <span id="sipCountBadge">0</span> Active Goals
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New SIP Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-emerald-50/30">
                            <h2 class="font-semibold text-emerald-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                                Add Investment Goal
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow">
                            <!-- Goal Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Goal Name</label>
                                <input type="text" id="goalName" placeholder="e.g. Retirement, Dream Home" class="w-full px-4 py-2 bg-emerald-50/20 border border-emerald-100 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all placeholder-emerald-800/30 text-emerald-900">
                            </div>

                            <!-- Monthly Investment -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Monthly Investment</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="investmentInput" value="5000" class="w-28 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-emerald-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="investmentRange" min="500" max="100000" step="500" value="5000" class="w-full text-emerald-500">
                            </div>

                            <!-- Expected Return Rate -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Expected Return (%)</label>
                                    <input type="number" id="rateInput" value="12" step="0.5" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-emerald-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="rateRange" min="1" max="30" step="0.5" value="12" class="w-full text-emerald-500">
                            </div>

                            <!-- Tenure -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Time Period (Years)</label>
                                    <input type="number" id="tenureInput" value="10" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-emerald-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="tenureRange" min="1" max="40" step="1" value="10" class="w-full text-emerald-500">
                            </div>

                            <!-- Preview Current Entry -->
                            <div class="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 flex justify-between items-center mt-4 border border-emerald-100">
                                <div>
                                    <p class="text-xs text-emerald-600 font-semibold uppercase">Projected Value</p>
                                    <p class="text-lg font-bold text-emerald-800" id="previewMaturity">₹0</p>
                                </div>
                                <button id="addSipBtn" class="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add Goal
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total Wealth Card -->
                        <div class="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">Total Projected Wealth</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalMaturityValue">₹0</h2>
                            
                            <div class="pt-4 border-t border-emerald-500/30">
                                 <p class="text-emerald-200 text-xs font-bold uppercase tracking-wider mb-1">Total Monthly Investment</p>
                                 <p class="text-xl font-semibold" id="totalMonthlyInvestment">₹0</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Growth Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="portfolioChart"></canvas>
                            </div>
                            <div class="flex justify-center gap-4 w-full mt-2">
                                 <div class="text-center">
                                     <div class="text-xs text-gray-400 uppercase">Invested</div>
                                     <div class="font-bold text-gray-700 text-sm" id="chartLabelInvested">₹0</div>
                                 </div>
                                 <div class="text-center">
                                     <div class="text-xs text-gray-400 uppercase">Returns</div>
                                     <div class="font-bold text-emerald-600 text-sm" id="chartLabelReturns">₹0</div>
                                 </div>
                            </div>
                        </div>
                    </div>

                    <!-- Active SIPs List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50/20">
                            <h3 class="font-bold text-gray-700">Your Goals</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="sipListContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-30 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                <p class="text-sm">Start adding your investment goals.</p>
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
    // 1. Restore
    sips = await StorageService.load('sip') || [];

    // 2. Chart
    initChart();

    // 3. UI logic
    const investmentInput = document.getElementById('investmentInput');
    const investmentRange = document.getElementById('investmentRange');
    const rateInput = document.getElementById('rateInput');
    const rateRange = document.getElementById('rateRange');
    const tenureInput = document.getElementById('tenureInput');
    const tenureRange = document.getElementById('tenureRange');

    setupSync(investmentInput, investmentRange);
    setupSync(rateInput, rateRange);
    setupSync(tenureInput, tenureRange);

    [investmentInput, rateInput, tenureInput].forEach(el => {
        el.addEventListener('input', updatePreview);
    });

    document.getElementById('addSipBtn').addEventListener('click', addSIP);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    updatePreview();
    renderSIPs();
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
    await StorageService.save('sip', sips);
    showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('portfolioChart').getContext('2d');

    if (Chart.getChart("portfolioChart")) {
        Chart.getChart("portfolioChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Invested Amount', 'Est. Returns'],
            datasets: [{
                data: [0, 1], // Start empty
                backgroundColor: ['#D1D5DB', '#F3F4F6'], // Grey placeholder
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
                            return ' ' + formatCurrency(context.parsed);
                        }
                    }
                }
            }
        }
    });
}

function calculateSIP(p, r, n_years) {
    let n_months = n_years * 12;
    let i = (r / 100) / 12;

    if (i === 0) return p * n_months;

    let fv = p * ((Math.pow(1 + i, n_months) - 1) / i) * (1 + i);
    return fv;
}

function updatePreview() {
    const p = parseFloat(document.getElementById('investmentInput').value) || 0;
    const r = parseFloat(document.getElementById('rateInput').value) || 0;
    const n = parseFloat(document.getElementById('tenureInput').value) || 0;

    const previewMaturity = document.getElementById('previewMaturity');

    if (p > 0 && n > 0) {
        const maturity = calculateSIP(p, r, n);
        previewMaturity.innerText = formatCurrency(maturity);
    } else {
        previewMaturity.innerText = "₹0";
    }
}

function addSIP() {
    const goalNameInput = document.getElementById('goalName');
    const investmentInput = document.getElementById('investmentInput');
    const rateInput = document.getElementById('rateInput');
    const tenureInput = document.getElementById('tenureInput');

    const name = goalNameInput.value.trim() || `Goal ${sips.length + 1}`;
    const p = parseFloat(investmentInput.value);
    const r = parseFloat(rateInput.value);
    const n = parseFloat(tenureInput.value);

    if (!p || !n) return;

    const maturity = calculateSIP(p, r, n);
    const totalInvested = p * (n * 12);
    const gain = maturity - totalInvested;

    const sip = {
        id: Date.now(),
        name,
        investment: p,
        rate: r,
        tenure: n,
        maturity,
        totalInvested,
        gain
    };

    sips.push(sip);
    save();

    goalNameInput.value = "";
    goalNameInput.focus();

    renderSIPs();
    updateDashboard();
}

function deleteSIP(id) {
    sips = sips.filter(s => s.id !== id);
    save();
    renderSIPs();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure you want to clear all goals?')) {
        sips = [];
        save();
        renderSIPs();
        updateDashboard();
    }
}

function renderSIPs() {
    const sipListContainer = document.getElementById('sipListContainer');
    const emptyState = document.getElementById('emptyState');

    sipListContainer.innerHTML = '';
    document.getElementById('sipCountBadge').innerText = sips.length;

    if (sips.length === 0) {
        sipListContainer.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...sips].reverse().forEach(sip => {
        const div = document.createElement('div');
        div.className = 'sip-item bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group';
        div.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg border border-emerald-100">
                    <span class="sip-icon">${sip.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800 sip-name">${sip.name}</h4>
                    <p class="text-xs text-gray-500">
                        <span class="font-medium text-emerald-700">${formatCurrency(sip.investment)}</span>/mo @ ${sip.rate}% for ${sip.tenure} yrs
                    </p>
                </div>
            </div>
            
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Projected Value</p>
                    <p class="font-bold text-emerald-600">${formatCurrencyCompact(sip.maturity)}</p>
                </div>
                <div class="text-right hidden sm:block">
                    <p class="text-xs text-gray-400 uppercase">Gain</p>
                    <p class="font-semibold text-gray-700 text-xs">+${formatCurrencyCompact(sip.gain)}</p>
                </div>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" data-id="${sip.id}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;

        div.querySelector('.delete-btn').addEventListener('click', () => deleteSIP(sip.id));
        sipListContainer.appendChild(div);
    });
}

function updateDashboard() {
    const totalInvested = sips.reduce((sum, sip) => sum + sip.totalInvested, 0);
    const totalReturns = sips.reduce((sum, sip) => sum + sip.gain, 0);
    const totalMaturity = totalInvested + totalReturns;
    const totalMonthly = sips.reduce((sum, sip) => sum + sip.investment, 0);

    // Update numbers
    document.getElementById('totalMaturityValue').innerText = formatCurrency(totalMaturity);
    document.getElementById('totalMonthlyInvestment').innerText = formatCurrency(totalMonthly);

    document.getElementById('chartLabelInvested').innerText = formatCurrencyCompact(totalInvested);
    document.getElementById('chartLabelReturns').innerText = formatCurrencyCompact(totalReturns);

    // Update Chart
    if (myChart) {
        if (sips.length === 0) {
            myChart.data.datasets[0].data = [0, 1];
            myChart.data.datasets[0].backgroundColor = ['#E5E7EB', '#E5E7EB'];
        } else {
            myChart.data.datasets[0].data = [totalInvested, totalReturns];
            myChart.data.datasets[0].backgroundColor = ['#374151', '#10B981'];
        }
        myChart.update();
    }
}

// Utils
function setupSync(numInput, rngInput) {
    numInput.addEventListener('input', () => {
        rngInput.value = numInput.value;
    });
    rngInput.addEventListener('input', () => {
        numInput.value = rngInput.value;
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
