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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    setupEventListeners();
});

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
                          'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                          'text/plain'];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|png|jpg|jpeg|webp|doc|docx|txt)$/i)) {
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

// Send to AI API for analysis
async function sendToAI(base64Data, mimeType, fileName) {
    // Using Claude API for document analysis
    const isImage = mimeType.startsWith('image/');

    // Prepare the message content
    let content = [];

    if (isImage) {
        // For images, send as image content
        const base64Only = base64Data.split(',')[1]; // Remove data:image/xxx;base64, prefix
        content = [
            {
                type: 'image',
                source: {
                    type: 'base64',
                    media_type: mimeType,
                    data: base64Only
                }
            },
            {
                type: 'text',
                text: `Bu rasmni tahlil qiling va undagi barcha muhim ma'lumotlarni o'zbek tilida chiqaring.

Quyidagilarni aniqlang:
- Hujjat turi (guvohnoma, shartnoma, kvitansiya, va h.k.)
- Asosiy ma'lumotlar (ismlar, sanalar, raqamlar, manzillar)
- Muhim tafsilotlar va xulosalar

Javobni tartibli va tushunarli formatda bering.`
            }
        ];
    } else {
        // For documents, extract text first (simplified - in production use proper OCR)
        content = [
            {
                type: 'text',
                text: `Quyidagi hujjatni tahlil qiling (fayl nomi: ${fileName}):

Hujjatdan barcha muhim ma'lumotlarni o'zbek tilida chiqaring:
- Hujjat turi
- Asosiy ma'lumotlar (ismlar, sanalar, raqamlar, manzillar)
- Muhim tafsilotlar va xulosalar

Javobni tartibli formatda bering.

[Hujjat ma'lumotlari: ${base64Data.substring(0, 1000)}...]`
            }
        ];
    }

    // Call Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': AI_API_KEY,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 2048,
            messages: [
                {
                    role: 'user',
                    content: content
                }
            ]
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `API xatosi: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0].text;
}

// Save to Supabase database
async function saveToDatabase(fileName, fileType, analysisResult) {
    const { data, error } = await supabase
        .from('document_analyses')
        .insert([
            {
                file_name: fileName,
                file_type: fileType,
                analysis_result: analysisResult,
                created_at: new Date().toISOString()
            }
        ])
        .select();

    if (error) {
        console.error('Database error:', error);
        // Don't throw error - allow analysis to show even if DB fails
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
        const preview = item.analysis_result?.substring(0, 150) || '';

        return `
            <div class="history-item" onclick="showHistoryItem(${item.id})">
                <div class="history-item-header">
                    <span class="history-item-name">${icon} ${item.file_name || 'Nomsiz'}</span>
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
