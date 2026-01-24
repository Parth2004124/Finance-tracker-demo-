import { StorageService } from '../services/storage.js';

let bequests = [];

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl flex flex-col items-center mx-auto">
            <!-- Disclaimer Banner -->
            <div class="w-full mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded shadow-sm no-print">
                <div class="flex">
                    <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm text-amber-700">
                            <strong class="font-bold">Legal Disclaimer:</strong> This tool generates a basic template. It is not a substitute for professional legal advice. Laws vary by jurisdiction. Please consult an attorney for complex estates.
                        </p>
                    </div>
                </div>
            </div>

            <div class="w-full flex flex-col lg:flex-row gap-6">
                
                <!-- LEFT COLUMN: Inputs -->
                <div class="w-full lg:w-5/12 flex flex-col gap-4 no-print">
                    
                    <div class="glass-panel rounded-2xl shadow-lg overflow-hidden bg-white">
                        <div class="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h2 class="font-bold text-slate-800 flex items-center gap-2">
                                <span class="bg-slate-800 text-white w-6 h-6 rounded flex items-center justify-center text-xs">1</span>
                                Your Details
                            </h2>
                        </div>
                        <div class="p-5 space-y-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Full Name</label>
                                <input type="text" id="fullName" placeholder="John Doe" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Address</label>
                                <input type="text" id="address" placeholder="123 Maple Street, Springfield" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                            </div>
                        </div>
                    </div>

                    <div class="glass-panel rounded-2xl shadow-lg overflow-hidden bg-white">
                        <div class="p-5 border-b border-slate-100 bg-slate-50">
                            <h2 class="font-bold text-slate-800 flex items-center gap-2">
                                <span class="bg-slate-800 text-white w-6 h-6 rounded flex items-center justify-center text-xs">2</span>
                                Executor
                            </h2>
                            <p class="text-xs text-slate-500 mt-1 ml-8">Who will carry out your instructions?</p>
                        </div>
                        <div class="p-5 space-y-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Executor Name</label>
                                <input type="text" id="executorName" placeholder="Jane Doe" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                            </div>
                        </div>
                    </div>

                    <div class="glass-panel rounded-2xl shadow-lg overflow-hidden bg-white">
                        <div class="p-5 border-b border-slate-100 bg-slate-50">
                            <h2 class="font-bold text-slate-800 flex items-center gap-2">
                                <span class="bg-slate-800 text-white w-6 h-6 rounded flex items-center justify-center text-xs">3</span>
                                Asset Distribution
                            </h2>
                            <p class="text-xs text-slate-500 mt-1 ml-8">Add specific gifts (bequests).</p>
                        </div>
                        <div class="p-5 space-y-4">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div class="md:col-span-2">
                                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Asset Description</label>
                                    <input type="text" id="assetDesc" placeholder="e.g., My 2020 Honda Civic" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Beneficiary Name</label>
                                    <input type="text" id="benName" placeholder="e.g., Robert Smith" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Relationship</label>
                                    <input type="text" id="benRel" placeholder="e.g., Brother" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                                </div>
                            </div>
                            <button id="addBequestBtn" class="w-full bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                                Add to Will
                            </button>

                            <!-- List of added bequests -->
                            <div id="bequestList" class="space-y-2 mt-4 max-h-40 overflow-y-auto custom-scroll p-1">
                                <!-- Items injected here -->
                            </div>
                        </div>
                    </div>

                    <div class="glass-panel rounded-2xl shadow-lg overflow-hidden bg-white">
                        <div class="p-5 border-b border-slate-100 bg-slate-50">
                            <h2 class="font-bold text-slate-800 flex items-center gap-2">
                                <span class="bg-slate-800 text-white w-6 h-6 rounded flex items-center justify-center text-xs">4</span>
                                Residuary Estate
                            </h2>
                            <p class="text-xs text-slate-500 mt-1 ml-8">Who gets everything else not listed above?</p>
                        </div>
                        <div class="p-5 space-y-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Residuary Beneficiary</label>
                                <input type="text" id="residuaryName" placeholder="e.g., My Spouse, Mary Doe" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:outline-none transition-all text-slate-700">
                            </div>
                        </div>
                    </div>
                    
                    <button id="saveWillBtn" class="w-full no-print bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-3 rounded-xl font-bold transition-colors">
                        Save Progress
                    </button>

                </div>

                <!-- RIGHT COLUMN: Document Preview -->
                <div class="w-full lg:w-7/12">
                    <div class="sticky top-6">
                        <!-- Toolbar -->
                        <div class="flex justify-between items-center mb-4 no-print">
                            <h2 class="text-xl font-bold text-slate-800 serif-font">Document Preview</h2>
                            <button id="printBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm shadow-md transition-all flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                                Print / Save PDF
                            </button>
                        </div>

                        <!-- The Paper -->
                        <div id="documentPreview" class="legal-paper p-8 md:p-12 rounded-xl text-justify min-h-[800px] relative">
                            
                            <h1 class="text-3xl font-bold text-center mb-8 serif-font uppercase tracking-widest border-b-2 border-black pb-4">Last Will and Testament</h1>

                            <div class="space-y-6 text-sm md:text-base serif-font">
                                
                                <!-- Preamble -->
                                <p>
                                    I, <span class="font-bold underline doc-name">[Full Name]</span>, currently residing at <span class="font-bold underline doc-address">[Address]</span>, being of sound mind and memory, do hereby make, publish, and declare this to be my Last Will and Testament, revoking all prior wills and codicils made by me.
                                </p>

                                <!-- Article 1: Executor -->
                                <div>
                                    <h3 class="font-bold uppercase mb-2">Article I: Appointment of Executor</h3>
                                    <p>
                                        I nominate and appoint <span class="font-bold underline doc-executor">[Executor Name]</span> as the Executor of this Will. I direct that my Executor shall not be required to furnish any bond or security in any jurisdiction.
                                    </p>
                                </div>

                                <!-- Article 2: Specific Bequests -->
                                <div>
                                    <h3 class="font-bold uppercase mb-2">Article II: Specific Bequests</h3>
                                    <p>I give, devise, and bequeath the following property to the designated beneficiaries:</p>
                                    <ol id="docBequestList" class="list-decimal list-inside mt-2 pl-4 space-y-2">
                                        <li class="italic text-slate-400">No specific bequests added yet.</li>
                                    </ol>
                                </div>

                                <!-- Article 3: Residuary -->
                                <div>
                                    <h3 class="font-bold uppercase mb-2">Article III: Residuary Estate</h3>
                                    <p>
                                        All the rest, residue, and remainder of my estate, both real and personal, of whatever nature and wherever situated, I give, devise, and bequeath to <span class="font-bold underline doc-residuary">[Residuary Beneficiary]</span>.
                                    </p>
                                </div>

                                 <!-- Article 4: Powers -->
                                 <div>
                                    <h3 class="font-bold uppercase mb-2">Article IV: Powers of Executor</h3>
                                    <p>
                                        I grant to my Executor all powers conferred on executors under the laws of the jurisdiction in which my estate is probated.
                                    </p>
                                </div>

                                <!-- Signatures -->
                                <div class="mt-12 pt-8 border-t border-slate-300">
                                    <p class="mb-8">
                                        IN WITNESS WHEREOF, I have subscribed my name to this Will on this ______ day of _________________, 20____.
                                    </p>

                                    <div class="mb-12">
                                        <div class="border-b border-black w-64 mb-2"></div>
                                        <p class="font-bold doc-name">[Full Name]</p>
                                        <p class="text-xs uppercase">(Testator)</p>
                                    </div>

                                    <p class="mb-4">
                                        On the date above written, <span class="font-bold doc-name">[Full Name]</span> declared to us that this instrument, consisting of these pages, is their Last Will and Testament and requested us to witness it. We then witnessed the signing of this Will.
                                    </p>

                                    <div class="grid grid-cols-2 gap-12 mt-8">
                                        <div>
                                            <div class="border-b border-black w-full mb-2 h-8"></div>
                                            <p class="text-xs uppercase">Witness Signature 1</p>
                                            <div class="border-b border-black w-full mt-4 mb-2 h-4"></div>
                                            <p class="text-xs uppercase">Printed Name</p>
                                        </div>
                                        <div>
                                            <div class="border-b border-black w-full mb-2 h-8"></div>
                                            <p class="text-xs uppercase">Witness Signature 2</p>
                                            <div class="border-b border-black w-full mt-4 mb-2 h-4"></div>
                                            <p class="text-xs uppercase">Printed Name</p>
                                        </div>
                                    </div>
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
    // 1. Restore
    const savedData = await StorageService.load('will') || {};
    bequests = savedData.bequests || [];

    const fullNameInput = document.getElementById('fullName');
    const addressInput = document.getElementById('address');
    const executorNameInput = document.getElementById('executorName');
    const residuaryNameInput = document.getElementById('residuaryName');

    if (savedData.fullName) fullNameInput.value = savedData.fullName;
    if (savedData.address) addressInput.value = savedData.address;
    if (savedData.executorName) executorNameInput.value = savedData.executorName;
    if (savedData.residuaryName) residuaryNameInput.value = savedData.residuaryName;

    // 2. UI Listeners
    setupAutoUpdate(fullNameInput, '.doc-name', '[Full Name]');
    setupAutoUpdate(addressInput, '.doc-address', '[Address]');
    setupAutoUpdate(executorNameInput, '.doc-executor', '[Executor Name]');
    setupAutoUpdate(residuaryNameInput, '.doc-residuary', '[Residuary Beneficiary]');

    document.getElementById('addBequestBtn').addEventListener('click', addBequest);
    document.getElementById('saveWillBtn').addEventListener('click', save);
    document.getElementById('printBtn').addEventListener('click', () => window.print());

    // Initial Render
    triggerInputs([fullNameInput, addressInput, executorNameInput, residuaryNameInput]);
    renderBequests();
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
        fullName: document.getElementById('fullName').value,
        address: document.getElementById('address').value,
        executorName: document.getElementById('executorName').value,
        residuaryName: document.getElementById('residuaryName').value,
        bequests: bequests
    };
    await StorageService.save('will', data);
    showToast('Will Saved');
}

function setupAutoUpdate(input, selector, placeholder) {
    const update = () => {
        const text = input.value || placeholder;
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => el.innerText = text);
    };
    input.addEventListener('input', update);
}

function triggerInputs(inputs) {
    inputs.forEach(input => {
        const event = new Event('input', { bubbles: true });
        input.dispatchEvent(event);
    });
}

function addBequest() {
    const assetDesc = document.getElementById('assetDesc');
    const benName = document.getElementById('benName');
    const benRel = document.getElementById('benRel');

    const asset = assetDesc.value.trim();
    const ben = benName.value.trim();
    const rel = benRel.value.trim();

    if (!asset || !ben) return;

    const item = {
        id: Date.now(),
        asset,
        beneficiary: ben,
        relationship: rel
    };

    bequests.push(item);

    // Clear inputs
    assetDesc.value = '';
    benName.value = '';
    benRel.value = '';
    assetDesc.focus();

    renderBequests();
}

function deleteBequest(id) {
    bequests = bequests.filter(b => b.id !== id);
    renderBequests();
}

function renderBequests() {
    const uiList = document.getElementById('bequestList');
    const docList = document.getElementById('docBequestList');

    // 1. Render UI List
    uiList.innerHTML = '';
    bequests.forEach(item => {
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center bg-slate-100 p-2 rounded text-sm border border-slate-200';
        div.innerHTML = `
             <div>
                <span class="font-semibold text-slate-700">${item.asset}</span>
                <span class="text-slate-400 mx-1">→</span>
                <span class="text-slate-600">${item.beneficiary}</span>
            </div>
            <button class="text-slate-400 hover:text-red-500 delete-btn">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        `;
        div.querySelector('.delete-btn').addEventListener('click', () => deleteBequest(item.id));
        uiList.appendChild(div);
    });

    // 2. Render Document List
    docList.innerHTML = '';
    if (bequests.length === 0) {
        docList.innerHTML = '<li class="italic text-slate-400">No specific bequests added yet.</li>';
        return;
    }

    bequests.forEach(item => {
        const li = document.createElement('li');
        const relText = item.relationship ? ` (${item.relationship})` : '';
        li.innerHTML = `I give <span class="font-bold underline">${item.asset}</span> to <span class="font-bold underline">${item.beneficiary}</span>${relText}.`;
        docList.appendChild(li);
    });
}
