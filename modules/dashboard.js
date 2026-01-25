import { StorageService } from '../services/storage.js';

let myChart = null;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-gray-900">Financial Overview</h1>
                    <p class="text-gray-500 text-sm">Your financial health at a glance</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-indigo-600 border border-indigo-100">
                    <span id="lastUpdated">Updated just now</span>
                </div>
            </div>

            <!-- Top Row: Key Metrics -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Net Worth Card -->
                <div class="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                    <div class="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
                    <div class="relative z-10">
                        <p class="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-2">Total Net Worth</p>
                        <h2 class="text-3xl lg:text-4xl font-bold mb-1" id="dashNetWorth">₹0</h2>
                        <div class="flex gap-4 mt-4 text-xs opacity-90 border-t border-white/20 pt-3">
                            <div>
                                <span class="block opacity-70">Assets</span>
                                <span class="font-bold" id="dashAssets">₹0</span>
                            </div>
                            <div class="w-px bg-white/20"></div>
                            <div>
                                <span class="block opacity-70">Liabilities</span>
                                <span class="font-bold text-red-100" id="dashLiabilities">₹0</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Monthly Cash Flow -->
                <div class="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 group hover:shadow-xl transition-shadow duration-300">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <p class="text-gray-400 text-xs font-bold uppercase tracking-wider">Monthly Free Cash</p>
                            <h2 class="text-3xl font-bold text-emerald-600 mt-1" id="dashFreeCash">₹0</h2>
                        </div>
                        <div class="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                    </div>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between text-gray-600">
                            <span>Income</span>
                            <span class="font-semibold text-gray-800" id="dashIncome">₹0</span>
                        </div>
                        <div class="flex justify-between text-gray-600">
                            <span>Expenses + EMI</span>
                            <span class="font-semibold text-red-500" id="dashOutflow">₹0</span>
                        </div>
                        <div class="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mt-3">
                            <div class="h-full bg-emerald-500 rounded-full" style="width: 0%" id="cashFlowBar"></div>
                        </div>
                    </div>
                </div>

                <!-- Investment Summary -->
                <div class="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 group hover:shadow-xl transition-shadow duration-300">
                     <div class="flex justify-between items-start mb-4">
                        <div>
                            <p class="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Investments</p>
                            <h2 class="text-3xl font-bold text-purple-600 mt-1" id="dashInvestments">₹0</h2>
                        </div>
                        <div class="bg-purple-50 text-purple-600 p-2 rounded-xl">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-2 mt-4">
                        <div class="p-3 bg-gray-50 rounded-xl">
                            <p class="text-[10px] text-gray-400 font-bold uppercase">SIP / Mo</p>
                            <p class="font-bold text-gray-700" id="dashSIP">₹0</p>
                        </div>
                        <div class="p-3 bg-gray-50 rounded-xl">
                            <p class="text-[10px] text-gray-400 font-bold uppercase">Lumpsum</p>
                            <p class="font-bold text-gray-700" id="dashLumpsum">₹0</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Middle Row: Charts & Alerts -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Asset Allocation Chart -->
                <div class="lg:col-span-2 bg-white rounded-3xl p-6 shadow-lg border border-gray-100">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="font-bold text-gray-800">Asset Allocation</h3>
                         <div class="flex gap-2">
                             <span class="text-xs px-2 py-1 bg-green-50 text-green-700 rounded-lg">Assets</span>
                             <span class="text-xs px-2 py-1 bg-red-50 text-red-700 rounded-lg">Liabilities</span>
                         </div>
                    </div>
                    <div class="h-64 w-full relative">
                        <canvas id="allocationChart"></canvas>
                    </div>
                </div>

                <!-- Quick Alerts/Stats -->
                <div class="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 flex flex-col">
                    <h3 class="font-bold text-gray-800 mb-4">Financial Health</h3>
                    
                    <div class="space-y-4 flex-grow">
                        <!-- Savings Rate -->
                        <div class="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-xs font-bold text-gray-500 uppercase">Savings Rate</span>
                                <span class="text-sm font-bold text-indigo-600" id="savingsRate">0%</span>
                            </div>
                            <div class="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                <div class="bg-indigo-500 h-full" style="width: 0%" id="savingsRateBar"></div>
                            </div>
                            <p class="text-[10px] text-gray-400 mt-2">Recommended: >20%</p>
                        </div>

                        <!-- Debt Load -->
                        <div class="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-xs font-bold text-gray-500 uppercase">debt-to-income</span>
                                <span class="text-sm font-bold text-amber-600" id="dtiRatio">0%</span>
                            </div>
                            <div class="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                <div class="bg-amber-500 h-full" style="width: 0%" id="dtiBar"></div>
                            </div>
                        </div>
                        
                        <!-- Emergency Fund -->
                        <div class="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-xs font-bold text-gray-500 uppercase">Emergency Fund</span>
                                <span class="text-sm font-bold text-teal-600" id="emergencyRatio">0 Mo</span>
                            </div>
                            <div class="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                <div class="bg-teal-500 h-full" style="width: 0%" id="emergencyBar"></div>
                            </div>
                            <p class="text-[10px] text-gray-400 mt-2">Recommended: 6 Months</p>
                        </div>
                    </div>
                    
                     <button onclick="window.location.hash = '#networth'" class="w-full mt-4 py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition-colors">
                        Update Net Worth Details →
                    </button>
                </div>
            </div>
            
            <div id="loadingOverlay" class="hidden absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center">
                 <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        </div>
    `;
}

export async function init() {
    // Show loading
    // document.getElementById('loadingOverlay').classList.remove('hidden');

    try {
        // Parallel Data Fetch
        const [networthData, investmentData, emiData, expenseData, incomeData, sipData, profileData] = await Promise.all([
            StorageService.load('networth'),
            StorageService.load('investments'),
            StorageService.load('emi'),
            StorageService.load('expenses'),
            StorageService.load('income'),
            StorageService.load('sip'),
            StorageService.load('profile')
        ]);

        const profile = Array.isArray(profileData) ? (profileData[0] || {}) : profileData;

        // Display Name
        if (welcomeTitle && profile.name) {
            welcomeTitle.innerText = `Welcome back, ${profile.name.split(' ')[0]}!`;
        }

        // --- 0. Self-Healing Data Sync ---
        // Ensure stale "ghost" system entries in Net Worth match reality
        let dataHealed = false;

        // Helper to safe sum
        const sumList = (list, key) => (list || []).reduce((s, i) => s + (key ? (i[key] || 0) : (i || 0)), 0);

        // Check Loans
        const realTotalLoans = sumList(emiData, 'principal');
        // Relaxed check: Look for name OR isSystem to catch legacy entries
        const nwLoanEntryIdx = Array.isArray(networthData) ? networthData.findIndex(e => e.name === 'Total Outstanding Loans') : -1;

        let nwVal = -1;
        if (nwLoanEntryIdx !== -1) nwVal = networthData[nwLoanEntryIdx].amount;

        if (nwLoanEntryIdx !== -1) nwVal = networthData[nwLoanEntryIdx].amount;

        // ASSET DEBUG
        const assetEntries = Array.isArray(networthData) ? networthData.filter(e => e.type === 'Asset') : [];
        const assetSum = assetEntries.reduce((s, e) => s + (e.amount || 0), 0);
        alert(`ASSET DEBUG:\nTotal Entries: ${networthData ? networthData.length : 'null'}\nAsset Count: ${assetEntries.length}\nAsset Sum: ${assetSum}\nExample: ${JSON.stringify(assetEntries[0] || {})}`);

        // Debugging vars
        let nwLoanVal = 0;

        if (nwLoanEntryIdx !== -1) {
            nwLoanVal = networthData[nwLoanEntryIdx].amount;
            // Entry exists, check mismatch
            if (nwLoanVal !== realTotalLoans) {
                if (realTotalLoans === 0) {
                    networthData.splice(nwLoanEntryIdx, 1); // Delete ghost
                } else {
                    networthData[nwLoanEntryIdx].amount = realTotalLoans; // Update
                }
                dataHealed = true;
            }
        } else if (realTotalLoans > 0 && Array.isArray(networthData)) {
            // Missing entry? Add it (Optional, but good for consistency)
            networthData.push({
                id: 'sys_emi',
                isSystem: true,
                type: 'Liability',
                name: 'Total Outstanding Loans',
                category: 'Personal Loan',
                amount: realTotalLoans
            });
            dataHealed = true;
        }

        // Check Investments (same logic)
        // Note: investmentData uses 'current' property, defaulting to amount if missing
        const sumInv = (investmentData || []).reduce((sum, item) => sum + (item.current || item.amount || 0), 0);

        const nwInvEntryIdx = Array.isArray(networthData) ? networthData.findIndex(e => e.name === 'Investment Portfolio') : -1;

        if (nwInvEntryIdx !== -1) {
            if (networthData[nwInvEntryIdx].amount !== sumInv) {
                if (sumInv === 0) {
                    networthData.splice(nwInvEntryIdx, 1);
                } else {
                    networthData[nwInvEntryIdx].amount = sumInv;
                }
                dataHealed = true;
            }
        }

        // Debug Output
        const debugMsg = `Sync: Loans=${realTotalLoans} | Inv=${sumInv}`;
        const lastUpd = document.getElementById('lastUpdated');
        if (lastUpd) lastUpd.innerText = debugMsg;

        if (dataHealed && Array.isArray(networthData)) {
            console.log("Self-healed Net Worth data mismatch.");
            StorageService.save('networth', networthData);
        }

        // --- Calculation Logic ---

        // Helper to safely parse any value (string/number/null)
        const parseVal = (val) => {
            if (!val) return 0;
            if (typeof val === 'number') return val;
            let str = String(val).replace(/,/g, '').replace(/[^\d.-]/g, ''); // Strip commas and symbols
            const num = Number(str);
            return isNaN(num) ? 0 : num;
        };

        // 1. Net Worth
        let assets = 0, liabilities = 0;
        let liquidAssets = 0; // For Emergency Fund

        if (Array.isArray(networthData)) {
            networthData.forEach(item => {
                const amt = parseVal(item.amount);
                if (item.type === 'Asset') {
                    assets += amt;
                    // Calculate Liquid Assets for Emergency Fund
                    if (['Bank/Cash', 'Details', 'Fixed Deposit', 'Stocks/MF'].includes(item.category) || item.category === 'Bank/Cash') {
                        liquidAssets += amt;
                    }
                } else if (item.type === 'Liability') {
                    liabilities += amt;
                }
            });
        } else if (networthData) {
            // Legacy object fallback (just in case)
            assets = parseVal(networthData.cash) + parseVal(networthData.investments) + parseVal(networthData.property);
            liabilities = parseVal(networthData.loans) + parseVal(networthData.otherLiabilities);
        }

        // Augment with real data if available (Double counting check needed?)
        // The net_worth.js module ALREADY syncs with real loans/investments (lines 439+ in net_worth.js).
        // So `networthData` (storage 'networth') already contains the Granular data as system entries.
        // We do NOT need to add `realLoans` again if they are already in the list.
        // However, if the user hasn't opened Net Worth module, that sync might not have run.
        // But `dashboard.js` just reads.

        // Let's assume `networthData` is the source of truth for Net Worth.
        // If it's empty, we might want to fallback to sum of parts, but `net_worth.js` handles that better.
        // Let's rely on the array calculation above.

        // Remove the extra "realLoans" addition which might double count if net_worth.js has synced.
        // If the user's net worth is showing -545k, they likely have liabilities but 0 assets in the list.
        // The user said "should be 455000", meaning Assets ~ 1M.

        const netWorth = assets - liabilities;

        // 2. Cash Flow
        const sumValues = (arr, key) => (arr || []).reduce((sum, item) => {
            if (!item) return sum;
            return sum + parseVal(item[key]);
        }, 0);

        const monthlyIncome = sumValues(incomeData, 'monthlyVal');
        const monthlyExpense = sumValues(expenseData, 'monthlyVal');
        const monthlyEMI = sumValues(emiData, 'emi');

        const monthlyOutflow = monthlyExpense + monthlyEMI;
        const freeCash = monthlyIncome - monthlyOutflow;

        // 3. Investments
        const lumpsum = (investmentData || []).reduce((sum, item) => sum + item.amount, 0);
        const sipMonthly = (sipData || []).reduce((sum, item) => sum + item.investment, 0);
        const totalInvestmentValue = lumpsum; // Start with manual, SIP value is projected so we might just show flow

        // --- Ratios ---
        const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyOutflow) / monthlyIncome) * 100 : 0;
        const dti = monthlyIncome > 0 ? (monthlyEMI / monthlyIncome) * 100 : 0;

        // --- Update UI ---

        // Net Worth
        document.getElementById('dashNetWorth').innerText = formatCurrencyCompact(netWorth);
        document.getElementById('dashAssets').innerText = formatCurrencyCompact(assets);
        document.getElementById('dashLiabilities').innerText = formatCurrencyCompact(liabilities);

        // Cash Flow
        document.getElementById('dashFreeCash').innerText = formatCurrency(freeCash);
        document.getElementById('dashIncome').innerText = formatCurrency(monthlyIncome);
        document.getElementById('dashOutflow').innerText = formatCurrency(monthlyOutflow);

        const cfPercent = monthlyIncome > 0 ? Math.min(100, (monthlyOutflow / monthlyIncome) * 100) : 0;
        document.getElementById('cashFlowBar').style.width = `${Math.min(100, (freeCash / monthlyIncome) * 100)}%`;

        // Investments
        document.getElementById('dashInvestments').innerText = formatCurrencyCompact(totalInvestmentValue + (sipMonthly * 12)); // Rough annual addition
        document.getElementById('dashLumpsum').innerText = formatCurrencyCompact(lumpsum);
        document.getElementById('dashSIP').innerText = formatCurrency(sipMonthly);

        // Health
        document.getElementById('savingsRate').innerText = `${Math.round(savingsRate)}%`;
        document.getElementById('savingsRateBar').style.width = `${Math.min(100, savingsRate)}%`;
        document.getElementById('dtiRatio').innerText = `${Math.round(dti)}%`;
        document.getElementById('dtiBar').style.width = `${Math.min(100, dti)}%`;

        // Emergency Fund (Cash / Monthly Outflow)
        // Assume "Cash" is typically "Bank/Cash" in Net Worth or just a portion of Assets.
        // For accurate calc, we ideally need liquid assets. Let's approximate using total assets if granular not avail, or search for "Bank" type in Net Worth.
        // Let's deduce Liquid Assets from networth data if possible, else simplified.
        // Emergency Fund (Cash / Monthly Outflow)
        // liquidAssets is calculated in Section 1 (Net Worth Parsing)
        if (liquidAssets === 0 && assets > 0) liquidAssets = assets * 0.2; // Fallback assumption

        const runway = monthlyOutflow > 0 ? (liquidAssets / monthlyOutflow) : 0;
        document.getElementById('emergencyRatio').innerText = `${runway.toFixed(1)} Mo`;
        document.getElementById('emergencyBar').style.width = `${Math.min(100, (runway / 6) * 100)}%`;

        // Color coding
        const eBar = document.getElementById('emergencyBar');
        if (runway < 3) eBar.className = "bg-red-500 h-full";
        else if (runway < 6) eBar.className = "bg-yellow-500 h-full";
        else eBar.className = "bg-green-500 h-full";

        // --- Chart ---
        renderChart(assets, liabilities, monthlyIncome, monthlyOutflow);

    } catch (e) {
        console.error("Dashboard Load Error", e);
        const container = document.querySelector('.max-w-6xl');
        if (container) {
            const errDiv = document.createElement('div');
            errDiv.className = "bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4";
            errDiv.innerHTML = `<strong class="font-bold">Error:</strong> <span class="block sm:inline">${e.message}</span><br/><small>${e.stack}</small>`;
            container.prepend(errDiv);
        }
    }
}

function renderChart(assets, liabilities, income, expense) {
    try {
        const canvas = document.getElementById('allocationChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        if (typeof Chart === 'undefined') {
            console.warn("Chart.js not loaded");
            return;
        }

        if (Chart.getChart("allocationChart")) {
            Chart.getChart("allocationChart").destroy();
        }

        myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Wealth Balance', 'Monthly Cash Flow'],
                datasets: [
                    {
                        label: 'Positive (Assets/Income)',
                        data: [assets, income],
                        backgroundColor: '#4F46E5', // Indigo
                        borderRadius: 6,
                        barPercentage: 0.5
                    },
                    {
                        label: 'Negative (Liabilities/Expense)',
                        data: [liabilities, expense],
                        backgroundColor: '#EF4444', // Red
                        borderRadius: 6,
                        barPercentage: 0.5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 6 } },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return ' ' + formatCurrencyCompact(context.parsed.y);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { display: false },
                        ticks: { callback: (val) => formatCurrencyCompact(val) }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    } catch (e) {
        console.error("Chart render error:", e);
    }
}

function formatCurrency(num) {
    if (isNaN(num) || num === null || num === undefined) return "₹0";
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(num);
}

function formatCurrencyCompact(num) {
    if (isNaN(num) || num === null || num === undefined) return "₹0";
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        maximumFractionDigits: 1
    }).format(num);
}
