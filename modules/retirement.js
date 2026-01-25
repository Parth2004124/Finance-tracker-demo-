import { StorageService } from '../services/storage.js';

let myChart = null;
let savedData = {};
let activeSIP = 0;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-amber-900">Retirement Planner</h1>
                    <p class="text-amber-700 text-sm">Plan your golden years with precision</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-amber-600 border border-amber-100 flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-green-500"></span> Live Calculation
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Inputs -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-amber-50/50">
                            <h2 class="font-semibold text-amber-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Your Details
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow overflow-y-auto custom-scroll" style="max-height: 70vh;">
                            
                            <!-- Ages Row -->
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Current Age</label>
                                    <input type="number" id="currentAgeInput" value="30" class="w-full px-3 py-2 bg-amber-50/30 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-amber-900 font-bold">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Retirement Age</label>
                                    <input type="number" id="retirementAgeInput" value="60" class="w-full px-3 py-2 bg-amber-50/30 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-amber-900 font-bold">
                                </div>
                            </div>

                            <!-- Life Expectancy -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Life Expectancy</label>
                                    <span class="text-xs text-amber-600 font-bold"><span id="lifeExpectancyDisplay">85</span> Years</span>
                                </div>
                                <input type="range" id="lifeExpectancyRange" min="60" max="100" step="1" value="85" class="w-full">
                            </div>

                            <hr class="border-amber-100">

                            <!-- Expenses -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Monthly Expense (Today)</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">₹</span>
                                        <input type="number" id="expenseInput" value="50000" class="w-28 pl-5 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-amber-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="expenseRange" min="10000" max="500000" step="5000" value="50000" class="w-full text-amber-500">
                            </div>

                            <!-- Existing Savings -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Current Savings</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">₹</span>
                                        <input type="number" id="savingsInput" value="500000" class="w-28 pl-5 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-amber-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="savingsRange" min="0" max="10000000" step="50000" value="500000" class="w-full text-amber-500">
                            </div>

                            <hr class="border-amber-100">

                            <!-- Assumptions -->
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <div class="flex justify-between items-end mb-1">
                                        <label class="text-[10px] font-bold text-gray-400 uppercase">Inflation</label>
                                        <span class="text-xs font-bold text-gray-700" id="inflationDisplay">6%</span>
                                    </div>
                                    <input type="range" id="inflationRange" min="2" max="12" step="0.5" value="6" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer">
                                </div>
                                <div>
                                    <div class="flex justify-between items-end mb-1">
                                        <label class="text-[10px] font-bold text-gray-400 uppercase">Expected Return</label>
                                        <span class="text-xs font-bold text-green-600" id="returnDisplay">12%</span>
                                    </div>
                                    <input type="range" id="returnRange" min="5" max="20" step="0.5" value="12" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer">
                                </div>
                            </div>
                            
                            <!-- Save Button (Manual Trigger for cloud sync) -->
                            <button id="savePlannerBtn" class="w-full mt-4 border border-amber-200 text-amber-600 hover:bg-amber-50 px-4 py-2 rounded-xl text-sm font-semibold transition-all">
                                Save Plan
                            </button>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 gap-4">
                        <!-- Main Result Card -->
                        <div class="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
                            
                            <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
                                <div>
                                    <p class="text-amber-100 text-xs font-bold uppercase tracking-wider mb-2">Target Corpus Required</p>
                                    <h2 class="text-4xl lg:text-5xl font-bold mb-1" id="corpusDisplay">₹0</h2>
                                    <p class="text-xs text-amber-200 opacity-90">Needed at age <span id="retAgeDisplay">60</span></p>
                                </div>
                                
                                <div class="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 w-full md:w-auto">
                                    <p class="text-amber-100 text-[10px] font-bold uppercase tracking-wider mb-1">Monthly SIP Required</p>
                                    <h3 class="text-2xl font-bold text-white" id="sipDisplay">₹0</h3>
                                    <p class="text-[10px] text-amber-100">To bridge the gap</p>
                                </div>
                            </div>
                        </div>

                        <!-- Secondary Info -->
                        <div class="grid grid-cols-2 gap-4">
                            <div class="bg-white p-4 rounded-2xl shadow-sm border border-amber-50">
                                <p class="text-gray-400 text-[10px] font-bold uppercase">Monthly Expense at Retirement</p>
                                <p class="text-lg font-bold text-gray-700" id="futureExpenseDisplay">₹0</p>
                                <p class="text-[10px] text-gray-400">Due to Inflation</p>
                            </div>
                            <div class="bg-white p-4 rounded-2xl shadow-sm border border-amber-50">
                                <p class="text-gray-400 text-[10px] font-bold uppercase">Projected Value of Savings</p>
                                <p class="text-lg font-bold text-gray-700" id="futureSavingsDisplay">₹0</p>
                                <p class="text-[10px] text-gray-400">If invested as is</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-5 shadow-lg border border-gray-100 flex flex-col relative flex-grow min-h-[300px]">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-xs font-bold text-gray-400 uppercase">Wealth Glide Path</h3>
                                <div class="flex gap-4 text-[10px]">
                                    <div class="flex items-center gap-1">
                                        <span class="w-2 h-2 rounded-full bg-amber-500"></span> Savings Growth
                                    </div>
                                </div>
                            </div>
                            <div class="relative w-full flex-grow">
                                <canvas id="retirementChart"></canvas>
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
    const [retData, invData, expData, profData, sipData] = await Promise.all([
        StorageService.load('retirement') || {},
        StorageService.load('investments') || [],
        StorageService.load('expenses') || [],
        StorageService.load('profile') || [],
        StorageService.load('sip') || []
    ]);

    // Handle Array (Cloud/New) vs Object (Local/Legacy)
    savedData = Array.isArray(retData) ? (retData[0] || {}) : retData;
    const profile = Array.isArray(profData) ? (profData[0] || {}) : profData;
    const activeSIP = sipData.reduce((sum, s) => sum + s.investment, 0);

    // Auto-calculate defaults from other modules
    const realSavings = invData.reduce((sum, item) => sum + item.current, 0);
    const realMonthlyExpense = expData.reduce((sum, item) => sum + item.monthlyVal, 0);

    // 2. Chart
    initChart();

    // 3. UI
    const currentAgeInput = document.getElementById('currentAgeInput');
    const retirementAgeInput = document.getElementById('retirementAgeInput');
    const lifeExpectancyRange = document.getElementById('lifeExpectancyRange');
    const expenseInput = document.getElementById('expenseInput');
    const expenseRange = document.getElementById('expenseRange');
    const savingsInput = document.getElementById('savingsInput');
    const savingsRange = document.getElementById('savingsRange');
    const inflationRange = document.getElementById('inflationRange');
    const returnRange = document.getElementById('returnRange');

    // Populate data if exists
    if (savedData.currentAge) currentAgeInput.value = savedData.currentAge;
    else if (profile.age) currentAgeInput.value = profile.age;

    if (savedData.retirementAge) retirementAgeInput.value = savedData.retirementAge;
    else if (profile.retirementAge) retirementAgeInput.value = profile.retirementAge;

    if (savedData.lifeExpectancy) lifeExpectancyRange.value = savedData.lifeExpectancy;
    else if (profile.lifeExpectancy) lifeExpectancyRange.value = profile.lifeExpectancy;

    // Smart Defaults (Prioritize saved data, else use real data, else default)
    const defExpense = savedData.expense || (realMonthlyExpense > 0 ? realMonthlyExpense : 50000);
    const defSavings = savedData.savings || (realSavings > 0 ? realSavings : 500000);

    expenseInput.value = defExpense;
    expenseRange.value = defExpense;
    savingsInput.value = defSavings;
    savingsRange.value = defSavings;

    // Show toast if we auto-detected data
    if (!savedData.expense && (realMonthlyExpense > 0 || realSavings > 0)) {
        showToast('Synced with Portfolio & Expenses');
    }
    if (savedData.inflation) inflationRange.value = savedData.inflation;
    if (savedData.returnRate) returnRange.value = savedData.returnRate;

    setupSync(expenseInput, expenseRange);
    setupSync(savingsInput, savingsRange);

    const inputs = [currentAgeInput, retirementAgeInput, lifeExpectancyRange, expenseInput, expenseRange, savingsInput, savingsRange, inflationRange, returnRange];
    inputs.forEach(el => el.addEventListener('input', () => {
        updateLabels();
        calculate();
    }));

    document.getElementById('savePlannerBtn').addEventListener('click', save);

    updateLabels();
    calculate(activeSIP);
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
    const data = {
        currentAge: document.getElementById('currentAgeInput').value,
        retirementAge: document.getElementById('retirementAgeInput').value,
        lifeExpectancy: document.getElementById('lifeExpectancyRange').value,
        expense: document.getElementById('expenseInput').value,
        savings: document.getElementById('savingsInput').value,
        inflation: document.getElementById('inflationRange').value,
        returnRate: document.getElementById('returnRange').value
    };
    await StorageService.save('retirement', [data]);

    // Sync back to Profile
    const [profData] = await Promise.all([StorageService.load('profile') || []]);
    const profile = Array.isArray(profData) ? (profData[0] || {}) : profData;

    if (profile) {
        profile.age = parseInt(data.currentAge);
        profile.retirementAge = parseInt(data.retirementAge);
        profile.lifeExpectancy = parseInt(data.lifeExpectancy);
        await StorageService.save('profile', [profile]);
    }

    showToast('Plan Saved & Profile Updated');
}

function initChart() {
    const ctx = document.getElementById('retirementChart').getContext('2d');

    if (Chart.getChart("retirementChart")) {
        Chart.getChart("retirementChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Projected Wealth',
                data: [],
                borderColor: '#F59E0B',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return ' ' + formatCurrencyCompact(context.parsed.y);
                        },
                        title: function (context) {
                            return 'Age ' + context[0].label;
                        }
                    }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                y: {
                    position: 'right',
                    grid: { color: '#f3f4f6' },
                    ticks: {
                        callback: (value) => formatCurrencyCompact(value),
                        font: { size: 10 }
                    }
                }
            }
        }
    });
}

function updateLabels() {
    document.getElementById('lifeExpectancyDisplay').innerText = document.getElementById('lifeExpectancyRange').value;
    document.getElementById('inflationDisplay').innerText = document.getElementById('inflationRange').value + '%';
    document.getElementById('returnDisplay').innerText = document.getElementById('returnRange').value + '%';
}

function calculate() {
    // Get Values
    const currentAge = parseInt(document.getElementById('currentAgeInput').value);
    const retirementAge = parseInt(document.getElementById('retirementAgeInput').value);
    const lifeExpectancy = parseInt(document.getElementById('lifeExpectancyRange').value);
    const currentExpense = parseFloat(document.getElementById('expenseInput').value);
    const currentSavings = parseFloat(document.getElementById('savingsInput').value);
    const inflation = parseFloat(document.getElementById('inflationRange').value);
    const roi = parseFloat(document.getElementById('returnRange').value);

    if (retirementAge <= currentAge) return;

    document.getElementById('retAgeDisplay').innerText = retirementAge;

    const yearsToRetirement = retirementAge - currentAge;
    const yearsInRetirement = lifeExpectancy - retirementAge;
    const monthsToRetirement = yearsToRetirement * 12;

    const futureMonthlyExpense = currentExpense * Math.pow(1 + inflation / 100, yearsToRetirement);

    // Corpus Calc
    const postRetROI = Math.max(inflation + 1, 7);
    const realRate = ((1 + postRetROI / 100) / (1 + inflation / 100)) - 1;
    const annualExpenseAtRet = futureMonthlyExpense * 12;

    let corpusNeeded = 0;
    if (realRate === 0) {
        corpusNeeded = annualExpenseAtRet * yearsInRetirement;
    } else {
        corpusNeeded = annualExpenseAtRet * ((1 - Math.pow(1 + realRate, -yearsInRetirement)) / realRate);
    }
    corpusNeeded = corpusNeeded * (1 + realRate);

    // FV Savings
    const fvSavings = currentSavings * Math.pow(1 + roi / 100, yearsToRetirement);

    // Gap
    const gap = Math.max(0, corpusNeeded - fvSavings);

    // SIP
    const i = (roi / 100) / 12;
    let sipRequired = 0;
    if (gap > 0) {
        if (i === 0) {
            sipRequired = gap / monthsToRetirement;
        } else {
            sipRequired = gap * i / ((Math.pow(1 + i, monthsToRetirement) - 1) * (1 + i));
        }
    }

    // UI Updates
    document.getElementById('corpusDisplay').innerText = formatCurrencyCompact(corpusNeeded);

    const sipDisplay = document.getElementById('sipDisplay');
    const extraNeeded = Math.max(0, sipRequired - activeSIP);

    if (activeSIP > 0) {
        // Advanced Display if user has active SIPs
        if (extraNeeded > 0) {
            sipDisplay.innerHTML = `<span class="text-orange-200">${formatCurrency(extraNeeded)}</span> <span class="text-xs text-white/60"> (+${formatCurrencyCompact(activeSIP)} active)</span>`;
            sipDisplay.parentElement.querySelector('p:last-child').innerText = `Add this to your current SIPs`;
        } else {
            sipDisplay.innerHTML = `<span class="text-green-300">Goal Met!</span>`;
            sipDisplay.parentElement.querySelector('p:last-child').innerText = `Your current ${formatCurrencyCompact(activeSIP)} SIP is enough`;
        }
    } else {
        // Standard Display
        sipDisplay.innerText = formatCurrency(sipRequired);
    }

    document.getElementById('futureExpenseDisplay').innerText = formatCurrency(futureMonthlyExpense);
    document.getElementById('futureSavingsDisplay').innerText = formatCurrencyCompact(fvSavings);

    updateChart(currentAge, retirementAge, currentSavings, sipRequired, roi);
}

function updateChart(startAge, endAge, initialWealth, monthlySip, annualRate) {
    const labels = [];
    const data = [];

    let currentWealth = initialWealth;
    const monthlyRate = (annualRate / 100) / 12;

    for (let age = startAge; age <= endAge; age++) {
        labels.push(age);
        data.push(currentWealth);

        for (let m = 0; m < 12; m++) {
            currentWealth = (currentWealth + monthlySip) * (1 + monthlyRate);
        }
    }

    if (myChart) {
        myChart.data.labels = labels;
        myChart.data.datasets[0].data = data;
        myChart.update();
    }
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
