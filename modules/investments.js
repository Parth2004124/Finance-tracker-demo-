import { StorageService } from '../services/storage.js';

let investments = [];
let annualIncome = 0; // Cached
let myChart = null;

// Colors & Icons
const typeColors = {
    'Stocks': '#8B5CF6',       // Violet 500
    'Mutual Fund': '#EC4899',  // Pink 500
    'Gold': '#F59E0B',         // Amber 500
    'Real Estate': '#10B981',  // Emerald 500
    'Fixed Deposit': '#3B82F6',// Blue 500
    'Crypto': '#6366F1',       // Indigo 500
    'Other': '#9CA3AF'         // Gray 400
};

const typeIcons = {
    'Stocks': '📈', 'Mutual Fund': '📊', 'Gold': '🥇',
    'Real Estate': '🏠', 'Fixed Deposit': '🏦', 'Crypto': '₿', 'Other': '💼'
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
    // 1. Restore & Interconnect
    const [invData, incData, sipData] = await Promise.all([
        StorageService.load('investments') || [],
        StorageService.load('income') || [],
        StorageService.load('sip') || []
    ]);
    investments = invData;
    annualIncome = incData.reduce((sum, item) => sum + item.amount, 0) * 12;

    // Auto-Add SIP Portfolio (Runtime Only)
    // We treat the "Total Invested" as the cost basis, and "Total Maturity" as the current value?
    // Actually no, SIP maturity is FUTURE value. 
    // For "Current Portfolio", we should probably mostly care about "Monthly Investment".
    // But to show it in the chart, let's show the "Projected" or just the "Running Monthly" flow?
    // User asked "synced with investments". Usually, SIPs are investments. 
    // Let's add a placeholder for "Active SIPs" effectively showing the committed monthly amount x 12 (annual) or just the accumulated value?
    // Let's use the SIP module's "Total Invested" field which represents the full tenure amount? No.
    // Let's adhere to "Investments" usually meaning "Assets held". 
    // Since we don't track "how long SIP has run", we can't know current value. 
    // We will show "SIP Commitment (Annual)" or something?
    // Better: Show "SIP Goals Portfolio" as a projection.
    // WAIT: Use the primitive logic: Invested = Monthly * 12 (Annualized flow), Current = Invested.
    // OR: Just don't show it as an asset, but show it in the list?
    // Let's show: Invested = 0, Current = 0? No that's useless.
    // Let's show: Invested = Monthly * 12. Current = Monthly * 12. Just to represent the flow in the pie chart.
    const monthlySIP = sipData.reduce((sum, s) => sum + s.investment, 0);
    if (monthlySIP > 0) {
        investments = investments.filter(i => !i.isSystem);
        investments.push({
            id: 'sys_sip',
            isSystem: true,
            name: 'SIP Portfolio (Annualized)',
            type: 'Mutual Fund',
            invested: monthlySIP * 12,
            current: monthlySIP * 12, // Placeholder
            diff: 0,
            percent: 0
        });
    }

    // 2. Chart
    initChart();

    // 3. UI
    const investedInput = document.getElementById('investedInput');
    if (!investedInput) return; // Stop if view switched (Async race condition fix)

    const investedRange = document.getElementById('investedRange');
    const currentInput = document.getElementById('currentInput');
    const currentRange = document.getElementById('currentRange');

    setupSync(investedInput, investedRange);
    setupSync(currentInput, currentRange);

    [investedInput, currentInput].forEach(el => {
        el.addEventListener('input', updatePreview);
    });

    // Safe Event Binding Helper
    const bind = (id, event, handler) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, handler);
    };

    bind('addInvestBtn', 'click', addInvestment);
    bind('clearAllBtn', 'click', clearAll);

    updatePreview();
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
    const dataToSave = investments.filter(i => !i.isSystem);
    await StorageService.save('investments', dataToSave);
    showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('allocationChart').getContext('2d');

    if (Chart.getChart("allocationChart")) {
        Chart.getChart("allocationChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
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

function updatePreview() {
    const invested = parseFloat(document.getElementById('investedInput').value) || 0;
    const current = parseFloat(document.getElementById('currentInput').value) || 0;

    const diff = current - invested;
    const percent = invested > 0 ? ((diff / invested) * 100).toFixed(1) : 0;

    let colorClass = diff >= 0 ? 'text-green-500' : 'text-red-500';
    let sign = diff >= 0 ? '+' : '';

    const previewPL = document.getElementById('previewPL');
    previewPL.className = `text-lg font-bold ${colorClass}`;
    previewPL.innerText = `${sign}${formatCurrencyCompact(diff)} (${sign}${percent}%)`;
}

function addInvestment() {
    const assetNameInput = document.getElementById('assetName');
    const investedInput = document.getElementById('investedInput');
    const currentInput = document.getElementById('currentInput');
    const typeInput = document.getElementById('typeInput');

    const name = assetNameInput.value.trim() || `Asset ${investments.length + 1}`;
    const invested = parseFloat(investedInput.value);
    const current = parseFloat(currentInput.value);
    const type = typeInput.value;

    if (isNaN(invested) || isNaN(current)) return;

    const diff = current - invested;
    const percent = invested > 0 ? (diff / invested) * 100 : 0;

    const investment = {
        id: Date.now(),
        name,
        type,
        invested,
        current,
        diff,
        percent
    };

    investments.push(investment);
    save();

    assetNameInput.value = "";
    assetNameInput.focus();

    renderList();
    updateDashboard();
}

function deleteItem(id) {
    investments = investments.filter(i => i.id !== id);
    save();
    renderList();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure?')) {
        investments = [];
        save();
        renderList();
        updateDashboard();
    }
}

function renderList() {
    const listContainer = document.getElementById('listContainer');
    const emptyState = document.getElementById('emptyState');
    const badge = document.getElementById('investCountBadge');

    listContainer.innerHTML = '';
    badge.innerText = investments.length;

    if (investments.length === 0) {
        listContainer.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    [...investments].reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = 'bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-shadow';

        const sign = item.diff >= 0 ? '+' : '';
        const plClass = item.diff >= 0 ? 'text-green-500' : 'text-red-500';
        const plText = `${sign}${item.percent.toFixed(1)}%`;

        div.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-bold text-lg border border-violet-100">
                    <span class="text-sm">${typeIcons[item.type] || '💼'}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${item.name}</h4>
                    <div class="flex gap-2 text-[10px] font-bold uppercase tracking-wide mt-1">
                        <span class="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-500">${item.type}</span>
                    </div>
                </div>
            </div>
            
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Current Value</p>
                    <p class="font-bold text-gray-800">${formatCurrency(item.current)}</p>
                </div>
                <div class="text-right w-20">
                    <p class="text-xs text-gray-400 uppercase">Return</p>
                    <p class="font-bold ${plClass}">${plText}</p>
                </div>
                
                ${item.isSystem ?
                `<span class="text-xs font-bold text-violet-400 bg-violet-50 px-2 py-1 rounded">Synced</span>` :
                `<button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" data-id="${item.id}">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>`
            }
            </div>
        `;

        const delBtn = div.querySelector('.delete-btn');
        if (delBtn) {
            delBtn.addEventListener('click', () => deleteItem(item.id));
        }
        listContainer.appendChild(div);
    });
}

function updateDashboard() {
    const totalInvested = investments.reduce((sum, item) => sum + item.invested, 0);
    const totalValue = investments.reduce((sum, item) => sum + item.current, 0);
    const totalDiff = totalValue - totalInvested;
    const totalPercent = totalInvested > 0 ? (totalDiff / totalInvested) * 100 : 0;

    document.getElementById('totalValueDisplay').innerText = formatCurrency(totalValue);

    // Dynamic Income Benchmark
    if (annualIncome > 0) {
        const ratio = (totalValue / annualIncome).toFixed(1);
        const subtext = document.querySelector('.text-violet-200.text-xs');
        if (subtext) subtext.innerHTML = `Portfolio Value <span class="opacity-75">(${ratio}x Annual Income)</span>`;
    }
    document.getElementById('totalInvestedDisplay').innerText = formatCurrencyCompact(totalInvested);

    const plDisplay = document.getElementById('totalPLDisplay');
    const sign = totalDiff >= 0 ? '+' : '';
    plDisplay.innerText = `${sign}${formatCurrencyCompact(totalDiff)} (${sign}${totalPercent.toFixed(1)}%)`;
    plDisplay.className = totalDiff >= 0 ? "text-lg font-bold text-green-300" : "text-lg font-bold text-red-300";

    const typeTotals = {};
    investments.forEach(item => {
        typeTotals[item.type] = (typeTotals[item.type] || 0) + item.current;
    });

    const labels = Object.keys(typeTotals);
    const data = Object.values(typeTotals);
    const bgColors = labels.map(t => typeColors[t] || '#ccc');

    if (myChart) {
        if (investments.length === 0) {
            myChart.data.labels = [];
            myChart.data.datasets[0].data = [];
        } else {
            myChart.data.labels = labels;
            myChart.data.datasets[0].data = data;
            myChart.data.datasets[0].backgroundColor = bgColors;
        }
        myChart.update();
    }
}

// Utils
function setupSync(numInput, rngInput) {
    if (!numInput || !rngInput) return;

    numInput.addEventListener('input', () => {
        rngInput.value = numInput.value;
        updatePreview();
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
