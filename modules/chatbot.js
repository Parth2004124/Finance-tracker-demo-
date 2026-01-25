import { StorageService } from '../services/storage.js';

export const Chatbot = {
    isOpen: false,
    lastContext: null, // Track conversation state

    // --- Heuristics and Rules ---
    rules: [
        {
            id: 'low_savings',
            test: (data) => data.savingsRate < 20,
            msg: "Your savings rate is below 20%.",
            followUp: "To improve this, track your 'Wants' in the Expense Tracker. Aim to save at least 20% of your income before spending on luxuries."
        },
        {
            id: 'high_debt',
            test: (data) => data.debtToIncome > 40,
            msg: "Your Debt-to-Income ratio is high (>40%).",
            followUp: "Focus on the 'Snowball Method': Pay off the smallest loan first to build momentum, or the 'Avalanche Method': Pay off the highest interest loan first to save money."
        },
        {
            id: 'no_investments',
            test: (data) => data.investments === 0 && data.savings > 50000,
            msg: "You have cash but no investments.",
            followUp: "Inflation reduces the value of idle cash. Start a small SIP of ₹500/month in an Index Fund to beat inflation over the long term."
        },
        {
            id: 'no_insurance',
            test: (data) => data.insurance === 0,
            msg: "I don't see any insurance records.",
            followUp: "A medical emergency could wipe out your savings. Prioritize getting a Health Insurance policy with at least ₹5L coverage immediately."
        }
    ],

    async init() {
        this.injectStyles();
        this.renderFloater();
        this.renderWindow();
        this.attachListeners();
    },

    injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            #finBotFloater {
                position: fixed;
                bottom: 24px;
                right: 24px;
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #4f46e5, #9333ea);
                border-radius: 50%;
                box-shadow: 0 10px 25px rgba(79, 70, 229, 0.4);
                cursor: pointer;
                transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
            }
            #finBotFloater:hover { transform: scale(1.1) rotate(-5deg); }
            #finBotFloater:active { transform: scale(0.95); }

            #finBotWindow {
                position: fixed;
                bottom: 100px;
                right: 24px;
                width: 350px;
                height: 500px;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(12px);
                border-radius: 20px;
                box-shadow: 0 20px 50px rgba(0,0,0,0.15);
                display: flex;
                flex-direction: column;
                z-index: 9999;
                opacity: 0;
                transform: translateY(20px) scale(0.95);
                pointer-events: none;
                transition: all 0.3s ease;
                border: 1px solid rgba(255,255,255,0.5);
                overflow: hidden;
            }
            #finBotWindow.open {
                opacity: 1;
                transform: translateY(0) scale(1);
                pointer-events: all;
            }

            .bot-message { align-self: flex-start; background: #f3f4f6; color: #1f2937; border-radius: 12px 12px 12px 2px; padding: 10px 14px; margin: 4px; max-width: 85%; font-size: 14px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
            .user-message { align-self: flex-end; background: #4f46e5; color: white; border-radius: 12px 12px 2px 12px; padding: 10px 14px; margin: 4px; max-width: 85%; font-size: 14px; box-shadow: 0 2px 5px rgba(79, 70, 229, 0.3); }
            
            .typing-indicator span {
                display: inline-block; width: 6px; height: 6px; background-color: #9ca3af; border-radius: 50%; animation: bounce 1.4s infinite ease-in-out; margin-right: 2px;
            }
            .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
            .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
            
            @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

            @media (max-width: 640px) {
                #finBotWindow { width: 92%; right: 4%; bottom: 90px; height: 60vh; }
            }
        `;
        document.head.appendChild(style);
    },

    renderFloater() {
        const btn = document.createElement('div');
        btn.id = 'finBotFloater';
        btn.innerHTML = `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>`;
        document.body.appendChild(btn);
    },

    renderWindow() {
        const win = document.createElement('div');
        win.id = 'finBotWindow';
        win.innerHTML = `
            <!-- Header -->
            <div class="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white/50">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                        FA
                    </div>
                    <div>
                        <h3 class="font-bold text-gray-800 text-sm">FinAssist</h3>
                        <p class="text-[10px] text-green-500 font-medium">● Online</p>
                    </div>
                </div>
                <button id="closeBotBtn" class="text-gray-400 hover:text-gray-600"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>

            <!-- Chat Area -->
            <div id="botChatArea" class="flex-grow overflow-y-auto p-4 flex flex-col gap-2 custom-scroll bg-white/30">
                <div class="bot-message">
                    👋 Hi there! I'm your personal financial assistant. I analyze your data to give you insights.
                </div>
                <div class="bot-message">
                    Try asking: "How am I doing?", "Give me advice", or "Show my net worth".
                </div>
            </div>

            <!-- Input Area -->
            <div class="p-3 bg-white border-t border-gray-100">
                <div class="flex gap-2 mb-2 overflow-x-auto pb-1 no-scrollbar">
                    <button class="quick-chip text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100 hover:bg-indigo-100 transition whitespace-nowrap">Summary</button>
                    <button class="quick-chip text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100 hover:bg-indigo-100 transition whitespace-nowrap">Advice</button>
                    <button class="quick-chip text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100 hover:bg-indigo-100 transition whitespace-nowrap">Net Worth</button>
                </div>
                <div class="flex gap-2">
                    <input type="text" id="botInput" placeholder="Type a message..." class="flex-grow px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:border-indigo-500 transition-colors">
                    <button id="botSendBtn" class="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition shadow-md">
                        <svg class="w-4 h-4 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(win);
    },

    attachListeners() {
        const floater = document.getElementById('finBotFloater');
        const win = document.getElementById('finBotWindow');
        const closeBtn = document.getElementById('closeBotBtn');
        const input = document.getElementById('botInput');
        const sendBtn = document.getElementById('botSendBtn');
        const chips = document.querySelectorAll('.quick-chip');

        const toggle = () => {
            this.isOpen = !this.isOpen;
            if (this.isOpen) {
                win.classList.add('open');
                input.focus();
            } else {
                win.classList.remove('open');
            }
        };

        floater.addEventListener('click', toggle);
        closeBtn.addEventListener('click', toggle);

        const sendMessage = () => {
            const text = input.value.trim();
            if (!text) return;

            this.addMessage(text, 'user');
            input.value = '';

            this.processQuery(text);
        };

        sendBtn.addEventListener('click', sendMessage);
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                const text = chip.innerText;
                this.addMessage(text, 'user');
                this.processQuery(text);
            });
        });
    },

    addMessage(text, sender) {
        const chatArea = document.getElementById('botChatArea');
        const div = document.createElement('div');
        div.className = sender === 'user' ? 'user-message' : 'bot-message';
        div.innerHTML = text; // Allow Basic HTML
        chatArea.appendChild(div);
        chatArea.scrollTop = chatArea.scrollHeight;
    },

    showTyping() {
        const chatArea = document.getElementById('botChatArea');
        const div = document.createElement('div');
        div.className = 'bot-message typing-indicator';
        div.id = 'botTyping';
        div.innerHTML = '<span></span><span></span><span></span>';
        chatArea.appendChild(div);
        chatArea.scrollTop = chatArea.scrollHeight;
    },

    hideTyping() {
        const el = document.getElementById('botTyping');
        if (el) el.remove();
    },

    async processQuery(query) {
        this.showTyping();
        const response = await this.generateResponse(query.toLowerCase());

        // Fake delay for realism
        setTimeout(() => {
            this.hideTyping();
            this.addMessage(response, 'bot');
        }, 600);
    },

    async generateResponse(query) {
        // Fetch fresh data
        const data = await this.aggregateData();

        // 1. Check for Contextual Follow-up
        if (this.lastContext && (query.includes('how') || query.includes('why') || query.includes('more') || query.includes('fix') || query.includes('help'))) {
            const rule = this.rules.find(r => r.id === this.lastContext);
            if (rule && rule.followUp) {
                this.lastContext = null; // Clear context after answering
                return rule.followUp;
            }
        }

        // 2. Summary Logic
        if (query.includes('summary') || query.includes('how am i')) {
            this.lastContext = null;
            return `
                <strong>Financial Snapshot:</strong><br>
                💰 Net Worth: <b>${this.format(data.netWorth)}</b><br>
                📉 Monthly Expense: <b>${this.format(data.totalExpense)}</b><br>
                💵 Free Cash Flow: <b>${this.format(data.freeCash)}</b><br>
                ${data.freeCash > 0 ? "✅ You are cash flow positive!" : "⚠️ You are spending more than you earn."}
            `;
        }

        // 3. Advice Logic (Sets Context)
        if (query.includes('advice') || query.includes('suggest')) {
            const issues = this.rules.filter(rule => rule.test(data));

            if (issues.length === 0) {
                this.lastContext = null;
                return "🌟 Great job! Your financials look healthy. Consider increasing your SIP amount to accelerate wealth creation.";
            }

            // Return the first major issue and set context
            const majorIssue = issues[0];
            this.lastContext = majorIssue.id;

            let msg = "Here is an area to focus on:<br><br>" + majorIssue.msg;
            msg += "<br><br><i>(Ask 'How do I fix this?' for actionable steps)</i>";
            return msg;
        }

        // 4. Specific Metrics
        if (query.includes('net worth')) {
            this.lastContext = null;
            return `Your calculated Net Worth is <strong>${this.format(data.netWorth)}</strong>. <br><span style="font-size:12px; color:#6b7280">Assets: ${this.format(data.assets)} | Liabilities: ${this.format(data.liabilities)}</span>`;
        }

        // Default
        return "I can help you with a <b>Summary</b>, <b>Advice</b>, or specific metrics like <b>Net Worth</b>. Try clicking the chips above!";
    },

    async aggregateData() {
        const [nw, inv, emi, exp, inc, ins] = await Promise.all([
            StorageService.load('networth'),
            StorageService.load('investments'),
            StorageService.load('emi'),
            StorageService.load('expenses'),
            StorageService.load('income'),
            StorageService.load('insurance')
        ]);

        let assets = 0, liabilities = 0;
        if (nw) {
            assets = (parseFloat(nw.cash) || 0) + (parseFloat(nw.investments) || 0) + (parseFloat(nw.property) || 0);
            liabilities = (parseFloat(nw.loans) || 0) + (parseFloat(nw.otherLiabilities) || 0);
        }

        const safeSum = (arr, key) => (arr || []).reduce((s, i) => {
            const v = Number(i[key]);
            return s + (isNaN(v) ? 0 : v);
        }, 0);

        const monthlyInc = safeSum(inc, 'monthlyVal');
        const monthlyExp = safeSum(exp, 'monthlyVal');
        const monthlyEmi = safeSum(emi, 'emi');
        const totalExp = monthlyExp + monthlyEmi;

        return {
            netWorth: assets - liabilities,
            assets,
            liabilities,
            income: monthlyInc,
            totalExpense: totalExp,
            freeCash: monthlyInc - totalExp,
            savings: (parseFloat(nw?.cash) || 0),
            investments: (inv || []).length,
            insurance: (ins || []).length,
            savingsRate: monthlyInc > 0 ? ((monthlyInc - totalExp) / monthlyInc) * 100 : 0,
            debtToIncome: monthlyInc > 0 ? (monthlyEmi / monthlyInc) * 100 : 0
        };
    },

    format(num) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(num);
    }
};
