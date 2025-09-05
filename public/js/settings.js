// Settings Page JavaScript
class SettingsManager {
    constructor() {
        this.currentSettings = {};
        this.init();
    }

    async init() {
        await this.loadSettings();
        this.setupEventListeners();
        this.setupFormHandlers();
        this.updateSystemInfo();
    }

    async loadSettings() {
        try {
            const response = await fetch('/api/settings', {
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                this.currentSettings = data.data;
                this.populateForms();
            } else {
                console.error('Erro ao carregar configurações');
            }
        } catch (error) {
            console.error('Erro ao carregar configurações:', error);
        }
    }

    populateForms() {
        // Preencher formulário de perfil
        if (this.currentSettings.profile) {
            document.getElementById('firstName').value = this.currentSettings.profile.firstName || '';
            document.getElementById('lastName').value = this.currentSettings.profile.lastName || '';
            document.getElementById('username').value = this.currentSettings.profile.username || '';
            document.getElementById('bio').value = this.currentSettings.profile.bio || '';
            document.getElementById('status').value = this.currentSettings.profile.status || 'online';
        }

        // Preencher configurações de notificações
        if (this.currentSettings.notifications) {
            document.getElementById('notify-messages').checked = this.currentSettings.notifications.messages ?? true;
            document.getElementById('notify-mentions').checked = this.currentSettings.notifications.mentions ?? true;
            document.getElementById('notify-friend-requests').checked = this.currentSettings.notifications.friendRequests ?? true;
            document.getElementById('notify-sound').checked = this.currentSettings.notifications.sound ?? true;
            document.getElementById('notify-desktop').checked = this.currentSettings.notifications.desktop ?? true;
            document.getElementById('notification-sound').value = this.currentSettings.notifications.soundType || 'default';
        }

        // Preencher configurações de privacidade
        if (this.currentSettings.privacy) {
            document.getElementById('profile-visibility').value = this.currentSettings.privacy.profileVisibility || 'public';
            document.getElementById('online-status').value = this.currentSettings.privacy.onlineStatus || 'everyone';
            document.getElementById('show-last-seen').checked = this.currentSettings.privacy.showLastSeen ?? true;
            document.getElementById('allow-friend-requests').checked = this.currentSettings.privacy.allowFriendRequests ?? true;
            document.getElementById('show-typing-indicator').checked = this.currentSettings.privacy.showTypingIndicator ?? true;
        }

        // Preencher configurações de aparência
        if (this.currentSettings.appearance) {
            document.getElementById('theme').value = this.currentSettings.appearance.theme || 'light';
            document.getElementById('font-size').value = this.currentSettings.appearance.fontSize || 'medium';
            document.getElementById('accent-color').value = this.currentSettings.appearance.accentColor || '#6366f1';
            document.getElementById('compact-mode').checked = this.currentSettings.appearance.compactMode ?? false;
            document.getElementById('show-avatars').checked = this.currentSettings.appearance.showAvatars ?? true;
            
            // Atualizar preview da cor
            document.getElementById('color-preview').style.backgroundColor = this.currentSettings.appearance.accentColor || '#6366f1';
        }

        // Preencher configurações avançadas
        if (this.currentSettings.advanced) {
            document.getElementById('language').value = this.currentSettings.advanced.language || 'pt-BR';
            document.getElementById('timezone').value = this.currentSettings.advanced.timezone || 'America/Sao_Paulo';
            document.getElementById('debug-mode').checked = this.currentSettings.advanced.debugMode ?? false;
            document.getElementById('analytics').checked = this.currentSettings.advanced.analytics ?? true;
        }
    }

    setupEventListeners() {
        // Navegação entre painéis
        const navItems = document.querySelectorAll('.nav-item');
        const panels = document.querySelectorAll('.settings-panel');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetTab = item.dataset.tab;
                
                navItems.forEach(nav => nav.classList.remove('active'));
                panels.forEach(panel => panel.classList.remove('active'));
                
                item.classList.add('active');
                document.getElementById(`${targetTab}-panel`).classList.add('active');
            });
        });

        // Upload de avatar
        const avatarInput = document.getElementById('avatar-input');
        const avatarPreview = document.getElementById('avatar-preview');
        const changeAvatarBtn = document.getElementById('change-avatar-btn');

        changeAvatarBtn.addEventListener('click', () => {
            avatarInput.click();
        });

        avatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleAvatarUpload(file);
            }
        });

        // Color picker
        const accentColor = document.getElementById('accent-color');
        const colorPreview = document.getElementById('color-preview');
        
        accentColor.addEventListener('change', (e) => {
            colorPreview.style.backgroundColor = e.target.value;
        });
    }

    setupFormHandlers() {
        // Formulário de perfil
        const profileForm = document.getElementById('profile-form');
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile();
        });

        // Formulário de conta
        const accountForm = document.getElementById('account-form');
        accountForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updatePassword();
        });

        // Botões de ação
        document.getElementById('save-notifications-btn').addEventListener('click', () => {
            this.updateNotifications();
        });

        document.getElementById('save-privacy-btn').addEventListener('click', () => {
            this.updatePrivacy();
        });

        document.getElementById('save-appearance-btn').addEventListener('click', () => {
            this.updateAppearance();
        });

        document.getElementById('save-advanced-btn').addEventListener('click', () => {
            this.updateAdvanced();
        });

        // Botão de excluir conta
        document.getElementById('delete-account-btn').addEventListener('click', () => {
            this.deleteAccount();
        });

        // Botões de exportar/importar
        document.getElementById('export-settings-btn').addEventListener('click', () => {
            this.exportSettings();
        });

        document.getElementById('import-settings-btn').addEventListener('click', () => {
            this.importSettings();
        });
    }

    async updateProfile() {
        const formData = new FormData(document.getElementById('profile-form'));
        const data = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            username: formData.get('username'),
            bio: formData.get('bio'),
            status: formData.get('status')
        };

        try {
            const response = await fetch('/api/settings/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Perfil atualizado com sucesso!', 'success');
                this.currentSettings.profile = { ...this.currentSettings.profile, ...data };
            } else {
                this.showToast(result.message || 'Erro ao atualizar perfil', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            this.showToast('Erro ao atualizar perfil', 'error');
        }
    }

    async updatePassword() {
        const formData = new FormData(document.getElementById('account-form'));
        const newPassword = formData.get('newPassword');
        const confirmPassword = formData.get('confirmPassword');
        
        if (newPassword && newPassword !== confirmPassword) {
            this.showToast('As senhas não coincidem!', 'error');
            return;
        }

        const data = {
            currentPassword: formData.get('currentPassword'),
            newPassword: newPassword
        };

        try {
            const response = await fetch('/api/settings/password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Senha atualizada com sucesso!', 'success');
                document.getElementById('account-form').reset();
            } else {
                this.showToast(result.message || 'Erro ao atualizar senha', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar senha:', error);
            this.showToast('Erro ao atualizar senha', 'error');
        }
    }

    async updateNotifications() {
        const data = {
            messages: document.getElementById('notify-messages').checked,
            mentions: document.getElementById('notify-mentions').checked,
            friendRequests: document.getElementById('notify-friend-requests').checked,
            sound: document.getElementById('notify-sound').checked,
            desktop: document.getElementById('notify-desktop').checked,
            soundType: document.getElementById('notification-sound').value
        };

        try {
            const response = await fetch('/api/settings/notifications', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Preferências de notificação salvas!', 'success');
                this.currentSettings.notifications = { ...this.currentSettings.notifications, ...data };
            } else {
                this.showToast(result.message || 'Erro ao salvar notificações', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar notificações:', error);
            this.showToast('Erro ao salvar notificações', 'error');
        }
    }

    async updatePrivacy() {
        const data = {
            profileVisibility: document.getElementById('profile-visibility').value,
            onlineStatus: document.getElementById('online-status').value,
            showLastSeen: document.getElementById('show-last-seen').checked,
            allowFriendRequests: document.getElementById('allow-friend-requests').checked,
            showTypingIndicator: document.getElementById('show-typing-indicator').checked
        };

        try {
            const response = await fetch('/api/settings/privacy', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Configurações de privacidade salvas!', 'success');
                this.currentSettings.privacy = { ...this.currentSettings.privacy, ...data };
            } else {
                this.showToast(result.message || 'Erro ao salvar privacidade', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar privacidade:', error);
            this.showToast('Erro ao salvar privacidade', 'error');
        }
    }

    async updateAppearance() {
        const data = {
            theme: document.getElementById('theme').value,
            fontSize: document.getElementById('font-size').value,
            accentColor: document.getElementById('accent-color').value,
            compactMode: document.getElementById('compact-mode').checked,
            showAvatars: document.getElementById('show-avatars').checked
        };

        try {
            const response = await fetch('/api/settings/appearance', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Configurações de aparência aplicadas!', 'success');
                this.currentSettings.appearance = { ...this.currentSettings.appearance, ...data };
                this.applyAppearanceSettings(data);
            } else {
                this.showToast(result.message || 'Erro ao aplicar aparência', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar aparência:', error);
            this.showToast('Erro ao aplicar aparência', 'error');
        }
    }

    async updateAdvanced() {
        const data = {
            language: document.getElementById('language').value,
            timezone: document.getElementById('timezone').value,
            debugMode: document.getElementById('debug-mode').checked,
            analytics: document.getElementById('analytics').checked
        };

        try {
            const response = await fetch('/api/settings/advanced', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Configurações avançadas salvas!', 'success');
                this.currentSettings.advanced = { ...this.currentSettings.advanced, ...data };
            } else {
                this.showToast(result.message || 'Erro ao salvar configurações avançadas', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar configurações avançadas:', error);
            this.showToast('Erro ao salvar configurações avançadas', 'error');
        }
    }

    async handleAvatarUpload(file) {
        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const response = await fetch('/api/settings/avatar', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                document.getElementById('avatar-preview').src = result.data.avatar;
                this.showToast('Avatar atualizado com sucesso!', 'success');
            } else {
                this.showToast(result.message || 'Erro ao atualizar avatar', 'error');
            }
        } catch (error) {
            console.error('Erro ao fazer upload do avatar:', error);
            this.showToast('Erro ao atualizar avatar', 'error');
        }
    }

    async deleteAccount() {
        const password = prompt('Digite sua senha para confirmar a exclusão da conta:');
        if (!password) return;

        try {
            const response = await fetch('/api/settings/account', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify({ password })
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Conta excluída com sucesso!', 'success');
                setTimeout(() => {
                    window.location.href = '/auth/login';
                }, 2000);
            } else {
                this.showToast(result.message || 'Erro ao excluir conta', 'error');
            }
        } catch (error) {
            console.error('Erro ao excluir conta:', error);
            this.showToast('Erro ao excluir conta', 'error');
        }
    }

    async exportSettings() {
        try {
            const response = await fetch('/api/settings/export', {
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`
                }
            });

            const result = await response.json();
            
            if (result.success) {
                const dataStr = JSON.stringify(result.data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                
                const link = document.createElement('a');
                link.href = URL.createObjectURL(dataBlob);
                link.download = `settings-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
                
                this.showToast('Configurações exportadas com sucesso!', 'success');
            } else {
                this.showToast(result.message || 'Erro ao exportar configurações', 'error');
            }
        } catch (error) {
            console.error('Erro ao exportar configurações:', error);
            this.showToast('Erro ao exportar configurações', 'error');
        }
    }

    async importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const text = await file.text();
                const settings = JSON.parse(text);

                const response = await fetch('/api/settings/import', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.getToken()}`
                    },
                    body: JSON.stringify(settings)
                });

                const result = await response.json();
                
                if (result.success) {
                    this.showToast('Configurações importadas com sucesso!', 'success');
                    await this.loadSettings(); // Recarregar configurações
                } else {
                    this.showToast(result.message || 'Erro ao importar configurações', 'error');
                }
            } catch (error) {
                console.error('Erro ao importar configurações:', error);
                this.showToast('Erro ao importar configurações', 'error');
            }
        };

        input.click();
    }

    applyAppearanceSettings(settings) {
        // Aplicar tema
        document.documentElement.setAttribute('data-theme', settings.theme);
        
        // Aplicar cor de destaque
        document.documentElement.style.setProperty('--primary-color', settings.accentColor);
        
        // Aplicar tamanho da fonte
        document.documentElement.style.setProperty('--font-size-base', 
            settings.fontSize === 'small' ? '0.875rem' : 
            settings.fontSize === 'large' ? '1.125rem' : '1rem'
        );
        
        // Aplicar modo compacto
        if (settings.compactMode) {
            document.body.classList.add('compact-mode');
        } else {
            document.body.classList.remove('compact-mode');
        }
    }

    updateSystemInfo() {
        document.getElementById('browser-info').textContent = navigator.userAgent;
        document.getElementById('os-info').textContent = navigator.platform;
        document.getElementById('resolution-info').textContent = `${screen.width}x${screen.height}`;
    }

    getToken() {
        return localStorage.getItem('token') || sessionStorage.getItem('token');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-header">
                <span class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</span>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-message">${message}</div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
        
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        });
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new SettingsManager();
}); 