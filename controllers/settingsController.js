const bcrypt = require('bcryptjs');

// Sistema de usuários em memória (temporário)
let users = [];

// Função para obter usuário por ID
const getUserById = (userId) => {
    return users.find(user => user._id === userId);
};

// Função para atualizar usuário
const updateUser = (userId, updates) => {
    const userIndex = users.findIndex(user => user._id === userId);
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        return users[userIndex];
    }
    return null;
};

// Obter configurações do usuário
const getUserSettings = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = getUserById(userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Retornar configurações do usuário
        const settings = {
            profile: {
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                bio: user.bio || '',
                status: user.status || 'online'
            },
            notifications: {
                messages: user.notifications?.messages ?? true,
                mentions: user.notifications?.mentions ?? true,
                friendRequests: user.notifications?.friendRequests ?? true,
                sound: user.notifications?.sound ?? true,
                desktop: user.notifications?.desktop ?? true,
                soundType: user.notifications?.soundType || 'default'
            },
            privacy: {
                profileVisibility: user.privacy?.profileVisibility || 'public',
                onlineStatus: user.privacy?.onlineStatus || 'everyone',
                showLastSeen: user.privacy?.showLastSeen ?? true,
                allowFriendRequests: user.privacy?.allowFriendRequests ?? true,
                showTypingIndicator: user.privacy?.showTypingIndicator ?? true
            },
            appearance: {
                theme: user.appearance?.theme || 'light',
                fontSize: user.appearance?.fontSize || 'medium',
                accentColor: user.appearance?.accentColor || '#6366f1',
                compactMode: user.appearance?.compactMode ?? false,
                showAvatars: user.appearance?.showAvatars ?? true
            },
            advanced: {
                language: user.advanced?.language || 'pt-BR',
                timezone: user.advanced?.timezone || 'America/Sao_Paulo',
                debugMode: user.advanced?.debugMode ?? false,
                analytics: user.advanced?.analytics ?? true
            }
        };

        res.json({
            success: true,
            data: settings
        });

    } catch (error) {
        console.error('Erro ao obter configurações:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar perfil do usuário
const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { firstName, lastName, username, bio, status } = req.body;

        // Validações
        if (!firstName || !lastName || !username) {
            return res.status(400).json({
                success: false,
                message: 'Nome, sobrenome e nome de usuário são obrigatórios'
            });
        }

        // Verificar se o username já existe (exceto para o usuário atual)
        const existingUser = users.find(u => u.username === username && u._id !== userId);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Nome de usuário já está em uso'
            });
        }

        // Atualizar usuário
        const updatedUser = updateUser(userId, {
            firstName,
            lastName,
            username,
            bio: bio || '',
            status: status || 'online',
            updatedAt: new Date()
        });

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Perfil atualizado com sucesso',
            data: {
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                username: updatedUser.username,
                bio: updatedUser.bio,
                status: updatedUser.status
            }
        });

    } catch (error) {
        console.error('Erro ao atualizar perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar senha
const updatePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword } = req.body;

        // Validações
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Senha atual e nova senha são obrigatórias'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'A nova senha deve ter pelo menos 6 caracteres'
            });
        }

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Verificar senha atual
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Senha atual incorreta'
            });
        }

        // Criptografar nova senha
        const hashedNewPassword = await bcrypt.hash(newPassword, 12);

        // Atualizar senha
        updateUser(userId, {
            password: hashedNewPassword,
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Senha atualizada com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar senha:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar configurações de notificações
const updateNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        const notificationSettings = req.body;

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar configurações de notificações
        updateUser(userId, {
            notifications: {
                ...user.notifications,
                ...notificationSettings
            },
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Configurações de notificação atualizadas com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar notificações:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar configurações de privacidade
const updatePrivacy = async (req, res) => {
    try {
        const userId = req.user._id;
        const privacySettings = req.body;

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar configurações de privacidade
        updateUser(userId, {
            privacy: {
                ...user.privacy,
                ...privacySettings
            },
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Configurações de privacidade atualizadas com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar privacidade:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar configurações de aparência
const updateAppearance = async (req, res) => {
    try {
        const userId = req.user._id;
        const appearanceSettings = req.body;

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar configurações de aparência
        updateUser(userId, {
            appearance: {
                ...user.appearance,
                ...appearanceSettings
            },
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Configurações de aparência atualizadas com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar aparência:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Atualizar configurações avançadas
const updateAdvanced = async (req, res) => {
    try {
        const userId = req.user._id;
        const advancedSettings = req.body;

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar configurações avançadas
        updateUser(userId, {
            advanced: {
                ...user.advanced,
                ...advancedSettings
            },
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Configurações avançadas atualizadas com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar configurações avançadas:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Upload de avatar
const uploadAvatar = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Aqui você implementaria a lógica de upload de arquivo
        // Por enquanto, vamos simular um upload bem-sucedido
        
        const avatarUrl = '/uploads/avatars/' + Date.now() + '.jpg';
        
        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar avatar
        updateUser(userId, {
            avatar: avatarUrl,
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Avatar atualizado com sucesso',
            data: {
                avatar: avatarUrl
            }
        });

    } catch (error) {
        console.error('Erro ao fazer upload do avatar:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Excluir conta
const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Senha é obrigatória para excluir a conta'
            });
        }

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Verificar senha
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Senha incorreta'
            });
        }

        // Remover usuário do array
        users = users.filter(u => u._id !== userId);

        res.json({
            success: true,
            message: 'Conta excluída com sucesso'
        });

    } catch (error) {
        console.error('Erro ao excluir conta:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Exportar configurações
const exportSettings = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = getUserById(userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const settings = {
            profile: {
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                email: user.email,
                bio: user.bio
            },
            notifications: user.notifications || {},
            privacy: user.privacy || {},
            appearance: user.appearance || {},
            advanced: user.advanced || {},
            exportedAt: new Date().toISOString()
        };

        res.json({
            success: true,
            data: settings
        });

    } catch (error) {
        console.error('Erro ao exportar configurações:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

// Importar configurações
const importSettings = async (req, res) => {
    try {
        const userId = req.user._id;
        const settings = req.body;

        const user = getUserById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Atualizar configurações
        updateUser(userId, {
            notifications: settings.notifications || user.notifications,
            privacy: settings.privacy || user.privacy,
            appearance: settings.appearance || user.appearance,
            advanced: settings.advanced || user.advanced,
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Configurações importadas com sucesso'
        });

    } catch (error) {
        console.error('Erro ao importar configurações:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
};

module.exports = {
    getUserSettings,
    updateProfile,
    updatePassword,
    updateNotifications,
    updatePrivacy,
    updateAppearance,
    updateAdvanced,
    uploadAvatar,
    deleteAccount,
    exportSettings,
    importSettings
}; 