// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const fileIcon = document.getElementById('fileIcon');
const removeBtn = document.getElementById('removeBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const resultContent = document.getElementById('resultContent');
const resultDate = document.getElementById('resultDate');
const historyList = document.getElementById('historyList');
const loadingOverlay = document.getElementById('loadingOverlay');
const toast = document.getElementById('toast');

// State
let selectedFile = null;

// File type icons
const fileIcons = {
    'pdf': '📕',
    'png': '🖼️',
    'jpg': '🖼️',
    'jpeg': '🖼️',
    'webp': '🖼️',
    'doc': '📘',
    'docx': '📘',
    'txt': '📝'
};

// Initialize (history is loaded by auth.js once the user is signed in)
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

// Called by auth.js after login
function onSignedIn() {
    loadHistory();
}

// Called by auth.js after logout: clear the previous user's data from the screen
function onSignedOut() {
    clearFile();
    resultsSection.style.display = 'none';
    resultContent.textContent = '';
    renderHistory([]);
}

// Event Listeners
function setupEventListeners() {
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    });

    // Click to upload
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });

    // Remove file
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearFile();
    });

    // Analyze button
    analyzeBtn.addEventListener('click', analyzeDocument);
}

// Handle file selection
function handleFileSelect(file) {
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp',
                          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                          'text/plain'];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|png|jpg|jpeg|webp|docx|txt)$/i)) {
        showToast('Bu fayl turi qo\'llab-quvvatlanmaydi', 'error');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showToast('Fayl hajmi 10MB dan oshmasligi kerak', 'error');
        return;
    }

    selectedFile = file;

    // Update UI
    const ext = file.name.split('.').pop().toLowerCase();
    fileIcon.textContent = fileIcons[ext] || '📄';
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);

    uploadArea.style.display = 'none';
    filePreview.style.display = 'block';
    analyzeBtn.disabled = false;
}

// Clear file
function clearFile() {
    selectedFile = null;
    fileInput.value = '';
    uploadArea.style.display = 'block';
    filePreview.style.display = 'none';
    analyzeBtn.disabled = true;
}

// Format file size
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// Analyze document
async function analyzeDocument() {
    if (!selectedFile) return;

    showLoading(true);

    try {
        // Convert file to base64
        const base64Data = await fileToBase64(selectedFile);

        // Send to AI for analysis
        const analysisResult = await sendToAI(base64Data, selectedFile.type, selectedFile.name);

        // Save to Supabase
        const savedRecord = await saveToDatabase(selectedFile.name, selectedFile.type, analysisResult);

        // Display result
        displayResult(analysisResult);

        // Refresh history
        await loadHistory();

        // Clear file
        clearFile();

        showToast('Tahlil muvaffaqiyatli yakunlandi!', 'success');
    } catch (error) {
        console.error('Analysis error:', error);
        showToast('Xatolik yuz berdi: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

// Convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Instruction sent to Gemini with every file
const ANALYSIS_PROMPT = `Ushbu hujjat yoki rasmni tahlil qiling va undagi barcha muhim ma'lumotlarni o'zbek tilida chiqaring.

Quyidagilarni aniqlang:
- Hujjat turi (pasport, guvohnoma, shartnoma, kvitansiya, hisob-faktura va h.k.)
- Asosiy ma'lumotlar (ismlar, sanalar, raqamlar, summalar, manzillar)
- Muhim tafsilotlar
- Qisqa xulosa

Javobni tartibli va tushunarli formatda bering. Markdown belgilarini (**, #) ishlatmang.`;

// Send file to Gemini API for analysis
async function sendToAI(base64Data, mimeType, fileName) {
    if (!AI_API_KEY) {
        throw new Error('Gemini API kaliti topilmadi (secrets.js faylini tekshiring)');
    }

    const ext = fileName.split('.').pop().toLowerCase();
    const parts = [];

    if (ext === 'docx') {
        // Gemini can't read DOCX directly, so extract plain text first
        const arrayBuffer = await selectedFile.arrayBuffer();
        const { value: text } = await mammoth.extractRawText({ arrayBuffer });
        if (!text.trim()) throw new Error('DOCX fayldan matn topilmadi');
        parts.push({ text: `Hujjat matni (${fileName}):\n\n${text}` });
    } else {
        // PDF, images and TXT are sent as-is; Gemini reads them natively
        const fallbackTypes = { pdf: 'application/pdf', txt: 'text/plain', png: 'image/png',
                                jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };
        parts.push({
            inline_data: {
                mime_type: mimeType || fallbackTypes[ext],
                data: base64Data.split(',')[1] // strip "data:...;base64," prefix
            }
        });
    }
    parts.push({ text: ANALYSIS_PROMPT });

    // Try each model in order; move to the next one if a model is overloaded
    let data = null;
    let lastError = '';
    for (const model of AI_MODELS) {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': AI_API_KEY
                },
                body: JSON.stringify({ contents: [{ parts }] })
            }
        );

        if (response.ok) {
            data = await response.json();
            break;
        }

        const errorData = await response.json().catch(() => ({}));
        lastError = errorData.error?.message || `API xatosi: ${response.status}`;
        // Only fall back on "busy" / "rate limited" errors; anything else is a real problem
        if (response.status !== 503 && response.status !== 429) break;
    }
    if (!data) throw new Error(lastError);

    const text = (data.candidates?.[0]?.content?.parts || [])
        .map(p => p.text || '')
        .join('')
        .trim();
    if (!text) throw new Error('AI bo\'sh javob qaytardi');
    return text;
}

// Save to Supabase database
async function saveToDatabase(fileName, fileType, analysisResult) {
    const { data, error } = await supabase
        .from('document_analyses')
        .insert([
            {
                file_name: fileName,
                file_type: fileType,
                analysis_result: analysisResult
                // user_id and created_at are filled in by the database
            }
        ])
        .select();

    if (error) {
        console.error('Database error:', error);
        // Still show the analysis, but tell the user it wasn't saved
        showToast('Bazaga saqlanmadi: ' + error.message, 'error');
        return null;
    }

    return data[0];
}

// Display result
function displayResult(result) {
    resultContent.textContent = result;
    resultDate.textContent = formatDate(new Date());
    resultsSection.style.display = 'block';

    // Scroll to result
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Load history from Supabase
async function loadHistory() {
    try {
        const { data, error } = await supabase
            .from('document_analyses')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10);

        if (error) {
            console.error('History load error:', error);
            return;
        }

        renderHistory(data || []);
    } catch (error) {
        console.error('History error:', error);
    }
}

// Render history list
function renderHistory(items) {
    if (!items || items.length === 0) {
        historyList.innerHTML = '<p class="empty-state">Hali hech qanday tahlil qilinmagan</p>';
        return;
    }

    historyList.innerHTML = items.map(item => {
        const ext = item.file_name?.split('.').pop().toLowerCase() || 'txt';
        const icon = fileIcons[ext] || '📄';
        const preview = escapeHtml(item.analysis_result?.substring(0, 150) || '');
        const name = escapeHtml(item.file_name || 'Nomsiz');

        return `
            <div class="history-item" onclick="showHistoryItem(${Number(item.id)})">
                <div class="history-item-header">
                    <span class="history-item-name">${icon} ${name}</span>
                    <span class="history-item-date">${formatDate(new Date(item.created_at))}</span>
                </div>
                <p class="history-item-preview">${preview}...</p>
            </div>
        `;
    }).join('');
}

// Show history item details
async function showHistoryItem(id) {
    try {
        const { data, error } = await supabase
            .from('document_analyses')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            showToast('Ma\'lumot topilmadi', 'error');
            return;
        }

        displayResult(data.analysis_result);
    } catch (error) {
        console.error('Error:', error);
    }
}

// Escape text before inserting it as HTML (file names come from users)
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// Format date
function formatDate(date) {
    return date.toLocaleDateString('uz-UZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show/hide loading
function showLoading(show) {
    loadingOverlay.style.display = show ? 'flex' : 'none';
    analyzeBtn.disabled = show;

    const btnText = analyzeBtn.querySelector('.btn-text');
    const btnLoading = analyzeBtn.querySelector('.btn-loading');
    btnText.style.display = show ? 'none' : 'inline';
    btnLoading.style.display = show ? 'inline' : 'none';
}

// Show toast notification
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Make showHistoryItem globally accessible
window.showHistoryItem = showHistoryItem;
