// API Configuration - uses environment or defaults to current origin
const API_BASE_URL = (() => {
    const envApiUrl = localStorage.getItem('API_URL');
    if (envApiUrl) return envApiUrl;
    const urlParams = new URLSearchParams(window.location.search);
    const queryApiUrl = urlParams.get('api');
    if (queryApiUrl) return queryApiUrl;
    return window.location.origin + '/api';
})();

// Global state
let currentUserId = null;
let currentPlan = 'FREE';
let totalRequests = 0;
let messageCount = 0;
let usageChart = null;
const usageData = {
    labels: ['Día 1', 'Día 2', 'Día 3', 'Día 4', 'Día 5', 'Día 6', 'Día 7'],
    datasets: [
        {
            label: 'Tokens Utilizados',
            data: [0, 0, 0, 0, 0, 0, 0],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
        }
    ]
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 AI Proxy Platform - Frontend Inicializado');
    
    // Generate user ID if not present
    if (!document.getElementById('userId').value) {
        currentUserId = 'user-' + Math.random().toString(36).substring(2, 9);
        document.getElementById('userId').value = currentUserId;
    } else {
        currentUserId = document.getElementById('userId').value;
    }
    
    // Initialize chart
    initChart();
    
    // Load initial status
    refreshStatus();
    
    // Set up auto-refresh every 5 seconds
    setInterval(refreshStatus, 5000);
    
    addInfoMessage('✅ Conectado al servidor. Plan: FREE (10 req/min, 50k tokens/mes)');
});

/**
 * Initialize the usage chart
 */
function initChart() {
    const ctx = document.getElementById('usageChart').getContext('2d');
    usageChart = new Chart(ctx, {
        type: 'line',
        data: usageData,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: { cursor: 'pointer', font: { size: 11 } }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { font: { size: 10 } }
                },
                x: {
                    ticks: { font: { size: 10 } }
                }
            }
        }
    });
    
    // Update chart with random data for demo
    updateChart();
}

/**
 * Update the usage chart with demo data
 */
function updateChart() {
    if (usageChart) {
        usageChart.data.datasets[0].data = [
            Math.random() * 5000,
            Math.random() * 5000,
            Math.random() * 5000,
            Math.random() * 5000,
            Math.random() * 5000,
            Math.random() * 5000,
            Math.random() * 5000
        ];
        usageChart.update();
    }
}

/**
 * Generate AI content
 */
async function generateAI() {
    const prompt = document.getElementById('promptInput').value.trim();
    const maxTokens = parseInt(document.getElementById('maxTokens').value) || 100;
    
    if (!prompt) {
        addErrorMessage('Por favor ingresa un prompt');
        return;
    }
    
    // Disable button and show loading
    setLoading(true);
    document.getElementById('generateBtn').disabled = true;
    
    // Add user message
    addUserMessage(`${prompt}\n(Max tokens: ${maxTokens})`);
    
    try {
        const response = await fetch(`${API_BASE_URL}/ai/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: prompt,
                maxTokens: maxTokens,
                userId: currentUserId
            })
        });
        
        // Handle rate limit (429)
        if (response.status === 429) {
            const errorData = await response.json();
            const retryAfter = response.headers.get('Retry-After') || 60;
            addErrorMessage(
                `⚠️ Límite de requests excedido\n` +
                `Plan: ${currentPlan}\n` +
                `Reintentar en: ${retryAfter} segundos`
            );
            return;
        }
        
        // Handle quota exceeded (402)
        if (response.status === 402) {
            const errorData = await response.json();
            addErrorMessage(
                `💳 Cuota de tokens excedida\n` +
                `${errorData.message}\n` +
                `Haz upgrade a un plan superior`
            );
            return;
        }
        
        // Handle other errors
        if (!response.ok) {
            const errorData = await response.json();
            addErrorMessage(`Error: ${errorData.message || 'Error desconocido'}`);
            return;
        }
        
        const data = await response.json();
        
        // Add assistant message
        if (data.success) {
            addAssistantMessage(
                `${data.generatedText}\n\n📊 Tokens utilizados: ${data.tokensUsed}`,
                data.requestId
            );
            totalRequests++;
            updateChart();
        } else {
            addErrorMessage(`Error: ${data.message}`);
        }
        
    } catch (error) {
        console.error('Error:', error);
        addErrorMessage(`❌ Error de conexión: ${error.message}`);
    } finally {
        setLoading(false);
        document.getElementById('generateBtn').disabled = false;
        document.getElementById('promptInput').value = '';
        
        // Refresh status after generation
        setTimeout(refreshStatus, 500);
    }
}

/**
 * Refresh quota status
 */
async function refreshStatus() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/quota/status?userId=${currentUserId}`
        );
        
        if (!response.ok) {
            console.warn('Error al obtener estado de cuota');
            return;
        }
        
        const data = await response.json();
        
        // Update UI with status
        updateQuotaUI(data);
        
    } catch (error) {
        console.error('Error al refrescar estado:', error);
    }
}

/**
 * Update quota UI
 */
function updateQuotaUI(data) {
    // Update plan
    currentPlan = data.plan;
    document.getElementById('currentPlan').textContent = data.plan;
    document.getElementById('planSelector').value = data.plan;
    
    // Update quota progress
    const quotaPercent = (data.tokensUsedThisMonth / data.monthlyLimit) * 100;
    const quotaBar = document.getElementById('quotaProgress');
    quotaBar.style.width = quotaPercent + '%';
    quotaBar.textContent = Math.round(quotaPercent) + '%';
    
    const quotaText = `${data.tokensUsedThisMonth.toLocaleString()} / ${data.monthlyLimit.toLocaleString()} tokens`;
    document.getElementById('quotaText').textContent = quotaText;
    
    // Update rate limit progress
    const rateLimitPercent = (data.requestsThisMinute / data.minuteLimit) * 100;
    const rateLimitBar = document.getElementById('rateLimitProgress');
    rateLimitBar.style.width = rateLimitPercent + '%';
    rateLimitBar.textContent = `${data.requestsThisMinute}/${data.minuteLimit}`;
    
    document.getElementById('rateLimitText').textContent = 
        `${data.remainingRequests} requests disponibles`;
    
    // Update statistics
    document.getElementById('totalTokensUsed').textContent = data.tokensUsedThisMonth.toLocaleString();
    document.getElementById('lastUsage').textContent = new Date().toLocaleTimeString('es-ES');
    
    // Change color based on usage
    if (quotaPercent > 80) {
        quotaBar.classList.add('progress-bar-danger');
    } else if (quotaPercent > 50) {
        quotaBar.classList.add('progress-bar-warning');
    } else {
        quotaBar.classList.remove('progress-bar-danger', 'progress-bar-warning');
    }
    
    // Disable generate button if no requests left
    const generateBtn = document.getElementById('generateBtn');
    if (data.remainingRequests <= 0) {
        generateBtn.disabled = true;
        addErrorMessage('⛔ Has excedido el límite de requests. Intenta más tarde.');
    } else if (data.remainingTokens <= 0) {
        generateBtn.disabled = true;
        addErrorMessage('💳 Has excedido tu cuota mensual. Haz upgrade para continuar.');
    } else {
        generateBtn.disabled = false;
    }
}

/**
 * Upgrade plan
 */
async function upgradePlan() {
    const newPlan = document.getElementById('planSelector').value;
    
    if (newPlan === currentPlan) {
        addInfoMessage(`Ya estás en el plan ${newPlan}`);
        return;
    }
    
    setLoading(true);
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/quota/upgrade?userId=${currentUserId}&newPlan=${newPlan}`,
            { method: 'POST' }
        );
        
        if (response.ok) {
            const data = await response.json();
            addInfoMessage(
                `✅ Plan actualizado a ${newPlan}\n` +
                `Requests/min: ${data.requestsPerMinute}\n` +
                `Tokens/mes: ${data.tokensPerMonth.toLocaleString()}`
            );
            
            // Show modal
            document.getElementById('upgradeMessage').textContent = 
                `Plan actualizado exitosamente a ${newPlan}`;
            new bootstrap.Modal(document.getElementById('upgradeModal')).show();
            
            // Refresh status
            setTimeout(refreshStatus, 500);
        } else {
            addErrorMessage('Error al actualizar el plan');
        }
    } catch (error) {
        console.error('Error:', error);
        addErrorMessage(`Error: ${error.message}`);
    } finally {
        setLoading(false);
    }
}

/**
 * Add user message to chat
 */
function addUserMessage(text) {
    const container = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    messageDiv.innerHTML = `
        <div>${escapeHtml(text)}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    container.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Add assistant message to chat
 */
function addAssistantMessage(text, requestId) {
    const container = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.innerHTML = `
        <div>${escapeHtml(text)}</div>
        <div class="message-meta">
            <small>ID: ${requestId.substring(0, 8)}...</small>
        </div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    container.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Add error message
 */
function addErrorMessage(text) {
    const container = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message error';
    messageDiv.innerHTML = `
        <div>${escapeHtml(text)}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    container.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Add info message
 */
function addInfoMessage(text) {
    const container = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message info';
    messageDiv.innerHTML = `
        <div>${escapeHtml(text)}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    container.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Scroll to bottom of messages
 */
function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    container.scrollTop = container.scrollHeight;
}

/**
 * Set loading state
 */
function setLoading(isLoading) {
    const spinner = document.getElementById('loadingSpinner');
    const statusMsg = document.getElementById('statusMessage');
    
    if (isLoading) {
        spinner.classList.add('show');
        statusMsg.textContent = '⏳ Generando... (esto puede demorarse 1.2 segundos)';
    } else {
        spinner.classList.remove('show');
        statusMsg.textContent = '';
    }
}

/**
 * Get current time
 */
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Handle user ID change
 */
document.addEventListener('change', function(e) {
    if (e.target.id === 'userId') {
        currentUserId = e.target.value || 'user-' + Math.random().toString(36).substring(2, 9);
        document.getElementById('userId').value = currentUserId;
        refreshStatus();
        addInfoMessage(`✅ Usuario cambiado a: ${currentUserId}`);
    }
});

// Prevent form submission on Enter
document.getElementById('promptInput')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.ctrlKey) {
        generateAI();
    }
});

console.log('🎨 AI Proxy Platform - Frontend JS Cargado');
console.log('📝 API URL:', API_BASE_URL);
