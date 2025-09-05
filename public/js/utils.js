// Utility functions
const Utils = {
    formatTime: function(date) {
        const now = new Date();
        const messageDate = new Date(date);
        const diffInHours = (now - messageDate) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            return 'Agora';
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h atrás`;
        } else {
            return messageDate.toLocaleDateString();
        }
    },

    showToast: function(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}; 