// UI Components
const Components = {
    init: function() {
        this.initDropdowns();
        this.initModals();
    },

    initDropdowns: function() {
        // Initialize dropdown functionality
        const dropdowns = document.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            const toggle = dropdown.querySelector('.dropdown-toggle');
            if (toggle) {
                toggle.addEventListener('click', () => {
                    dropdown.classList.toggle('active');
                });
            }
        });
    },

    initModals: function() {
        // Initialize modal functionality
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    modal.classList.remove('active');
                });
            }
        });
    }
};

// Initialize components when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    Components.init();
});

// Componentes do Chat Moderno

// Auto-resize textarea
function autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
}

// Formatar mensagem com markdown
function formatMessageContent(content) {
    return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

// Mostrar toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-message">${message}</div>
    `;
    
    const container = document.getElementById('toast-container') || document.body;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Copiar texto para clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copiado para a área de transferência!', 'success');
    } catch (error) {
        showToast('Erro ao copiar texto', 'error');
    }
}

// Exportar componentes globais
window.ChatComponents = {
    autoResizeTextarea,
    formatMessageContent,
    showToast,
    copyToClipboard
}; 