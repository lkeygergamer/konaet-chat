// Main Chat Application
class ChatApp {
    constructor() {
        this.config = {
            userId: null,
            username: null,
            avatar: null,
            token: null
        };
        
        this.state = {
            currentChat: null,
            currentChannel: null,
            chats: [],
            channels: [],
            friends: [],
            notifications: [],
            unreadCount: 0,
            isConnected: false,
            isLoading: false
        };
        
        this.socket = null;
        this.init();
    }
    
    init(config = {}) {
        this.config = { ...this.config, ...config };
        this.bindEvents();
        this.loadInitialData();
        
        // Only initialize socket if user is authenticated
        if (this.config.token && this.config.userId) {
            this.initializeSocket();
        }
    }
    
    bindEvents() {
        // Sidebar events
        document.getElementById('menu-toggle')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('show');
        });
        
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });
        
        // New chat button
        document.getElementById('new-chat-btn')?.addEventListener('click', () => {
            this.showNewChatModal();
        });
        
        // Message input events
        const messageInput = document.getElementById('message-input');
        const sendBtn = document.getElementById('send-btn');
        
        messageInput?.addEventListener('input', (e) => {
            this.handleMessageInput(e.target.value);
        });
        
        messageInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        sendBtn?.addEventListener('click', () => {
            this.sendMessage();
        });
        
        // Attachment button
        document.getElementById('attachment-btn')?.addEventListener('click', () => {
            this.showFileUploadModal();
        });
        
        // User dropdown events
        document.getElementById('user-btn')?.addEventListener('click', () => {
            document.getElementById('user-panel').classList.toggle('show');
        });
        
        // Notification events
        document.getElementById('notification-btn')?.addEventListener('click', () => {
            document.getElementById('notifications-panel').classList.toggle('show');
        });
        
        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            this.logout();
        });
        
        // Global search
        document.getElementById('global-search')?.addEventListener('input', (e) => {
            this.handleGlobalSearch(e.target.value);
        });
        
        // Modal events
        this.bindModalEvents();
        
        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                document.getElementById('user-panel')?.classList.remove('show');
            }
            if (!e.target.closest('.notifications-dropdown')) {
                document.getElementById('notifications-panel')?.classList.remove('show');
            }
        });
    }
    
    bindModalEvents() {
        // New chat modal
        document.getElementById('new-chat-modal-close')?.addEventListener('click', () => {
            this.hideModal('new-chat-modal');
        });
        
        document.getElementById('new-chat-cancel')?.addEventListener('click', () => {
            this.hideModal('new-chat-modal');
        });
        
        document.getElementById('new-chat-create')?.addEventListener('click', () => {
            this.createNewChat();
        });
        
        // File upload modal
        document.getElementById('file-upload-modal-close')?.addEventListener('click', () => {
            this.hideModal('file-upload-modal');
        });
        
        document.getElementById('file-upload-cancel')?.addEventListener('click', () => {
            this.hideModal('file-upload-modal');
        });
        
        document.getElementById('file-upload-send')?.addEventListener('click', () => {
            this.uploadFiles();
        });
        
        // Modal overlay
        document.getElementById('modal-overlay')?.addEventListener('click', () => {
            this.hideAllModals();
        });
    }
    
    async loadInitialData() {
        try {
            // Check if user is authenticated
            if (!this.config.token || !this.config.userId) {
                console.log('User not authenticated, skipping data loading');
                this.setState({ isLoading: false });
                return;
            }
            
            this.setState({ isLoading: true });
            
            // Load chats, channels, friends, and notifications in parallel
            const [chats, channels, friends, notifications] = await Promise.all([
                this.loadChats(),
                this.loadChannels(),
                this.loadFriends(),
                this.loadNotifications()
            ]);
            
            this.setState({
                chats,
                channels,
                friends,
                notifications,
                isLoading: false
            });
            
            this.renderSidebar();
            this.updateNotificationBadge();
            
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showToast('Erro ao carregar dados iniciais', 'error');
            this.setState({ isLoading: false });
        }
    }
    
    async loadChats() {
        try {
            const response = await fetch('/api/chats', {
                headers: {
                    'Authorization': `Bearer ${this.config.token}`
                }
            });
            
            if (!response.ok) throw new Error('Failed to load chats');
            
            const data = await response.json();
            return data.chats || [];
        } catch (error) {
            console.error('Error loading chats:', error);
            return [];
        }
    }
    
    async loadChannels() {
        try {
            const response = await fetch('/api/channels', {
                headers: {
                    'Authorization': `Bearer ${this.config.token}`
                }
            });
            
            if (!response.ok) throw new Error('Failed to load channels');
            
            const data = await response.json();
            return data.channels || [];
        } catch (error) {
            console.error('Error loading channels:', error);
            return [];
        }
    }
    
    async loadFriends() {
        try {
            const response = await fetch('/api/user/friends', {
                headers: {
                    'Authorization': `Bearer ${this.config.token}`
                }
            });
            
            if (!response.ok) throw new Error('Failed to load friends');
            
            const data = await response.json();
            return data.friends || [];
        } catch (error) {
            console.error('Error loading friends:', error);
            return [];
        }
    }
    
    async loadNotifications() {
        try {
            const response = await fetch('/api/notifications', {
                headers: {
                    'Authorization': `Bearer ${this.config.token}`
                }
            });
            
            if (!response.ok) throw new Error('Failed to load notifications');
            
            const data = await response.json();
            return data.notifications || [];
        } catch (error) {
            console.error('Error loading notifications:', error);
            return [];
        }
    }
    
    switchTab(tabName) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update active tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Load data for the selected tab
        switch (tabName) {
            case 'chats':
                this.renderChatList();
                break;
            case 'channels':
                this.renderChannelList();
                break;
            case 'friends':
                this.renderFriendsList();
                break;
        }
    }
    
    renderSidebar() {
        this.renderChatList();
        this.renderChannelList();
        this.renderFriendsList();
    }
    
    renderChatList() {
        const chatList = document.getElementById('chat-list');
        if (!chatList) return;
        
        if (this.state.chats.length === 0) {
            chatList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comments"></i>
                    <h3>Nenhum chat encontrado</h3>
                    <p>Comece uma nova conversa para começar a enviar mensagens</p>
                </div>
            `;
            return;
        }
        
        chatList.innerHTML = this.state.chats.map(chat => `
            <div class="chat-item" data-chat-id="${chat._id}" onclick="ChatApp.selectChat('${chat._id}')">
                <img src="${chat.avatar || '/images/default-avatar.png'}" alt="Avatar" class="chat-item-avatar ${chat.isOnline ? 'online' : ''}">
                <div class="chat-item-content">
                    <div class="chat-item-header">
                        <h4 class="chat-item-name">${chat.name || this.getChatDisplayName(chat)}</h4>
                        <span class="chat-item-time">${this.formatTime(chat.updatedAt)}</span>
                    </div>
                    <p class="chat-item-message">${chat.lastMessage ? chat.lastMessage.content : 'Nenhuma mensagem'}</p>
                </div>
                ${chat.unreadCount > 0 ? `<span class="chat-item-badge">${chat.unreadCount}</span>` : ''}
            </div>
        `).join('');
    }
    
    renderChannelList() {
        const channelList = document.getElementById('channel-list');
        if (!channelList) return;
        
        if (this.state.channels.length === 0) {
            channelList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-hashtag"></i>
                    <h3>Nenhum canal encontrado</h3>
                    <p>Entre em um canal para começar a conversar</p>
                </div>
            `;
            return;
        }
        
        channelList.innerHTML = this.state.channels.map(channel => `
            <div class="channel-item" data-channel-id="${channel._id}" onclick="ChatApp.selectChannel('${channel._id}')">
                <div class="channel-icon">#</div>
                <div class="channel-content">
                    <h4 class="channel-name">${channel.name}</h4>
                    <p class="channel-members">${channel.members?.length || 0} membros</p>
                </div>
            </div>
        `).join('');
    }
    
    renderFriendsList() {
        const friendsList = document.getElementById('friends-list');
        if (!friendsList) return;
        
        if (this.state.friends.length === 0) {
            friendsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>Nenhum amigo encontrado</h3>
                    <p>Adicione amigos para começar conversas privadas</p>
                </div>
            `;
            return;
        }
        
        friendsList.innerHTML = this.state.friends.map(friend => `
            <div class="friend-item" data-friend-id="${friend._id}">
                <img src="${friend.avatar || '/images/default-avatar.png'}" alt="Avatar" class="friend-avatar ${friend.status === 'online' ? 'online' : ''}">
                <div class="friend-content">
                    <h4 class="friend-name">${friend.username}</h4>
                    <p class="friend-status">${this.getStatusText(friend.status)}</p>
                </div>
                <div class="friend-actions">
                    <button class="friend-action" onclick="ChatApp.startChatWithFriend('${friend._id}')" title="Iniciar chat">
                        <i class="fas fa-comment"></i>
                    </button>
                    <button class="friend-action" onclick="ChatApp.removeFriend('${friend._id}')" title="Remover amigo">
                        <i class="fas fa-user-minus"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    async selectChat(chatId) {
        try {
            this.setState({ isLoading: true });
            
            // Update active chat item
            document.querySelectorAll('.chat-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector(`[data-chat-id="${chatId}"]`)?.classList.add('active');
            
            // Load chat details and messages
            const [chat, messages] = await Promise.all([
                this.loadChatDetails(chatId),
                this.loadChatMessages(chatId)
            ]);
            
            this.setState({
                currentChat: chat,
                currentChannel: null
            });
            
            this.showChatInterface(chat, messages);
            this.markChatAsRead(chatId);
            
        } catch (error) {
            console.error('Error selecting chat:', error);
            this.showToast('Erro ao carregar chat', 'error');
        } finally {
            this.setState({ isLoading: false });
        }
    }
    
    async selectChannel(channelId) {
        try {
            this.setState({ isLoading: true });
            
            // Update active channel item
            document.querySelectorAll('.channel-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector(`[data-channel-id="${channelId}"]`)?.classList.add('active');
            
            // Load channel details and messages
            const [channel, messages] = await Promise.all([
                this.loadChannelDetails(channelId),
                this.loadChannelMessages(channelId)
            ]);
            
            this.setState({
                currentChannel: channel,
                currentChat: null
            });
            
            this.showChannelInterface(channel, messages);
            
        } catch (error) {
            console.error('Error selecting channel:', error);
            this.showToast('Erro ao carregar canal', 'error');
        } finally {
            this.setState({ isLoading: false });
        }
    }
    
    showChatInterface(chat, messages) {
        // Hide placeholder and show chat container
        document.getElementById('chat-placeholder').style.display = 'none';
        document.getElementById('chat-container').style.display = 'flex';
        
        // Update chat header
        document.getElementById('chat-avatar').src = chat.avatar || '/images/default-avatar.png';
        document.getElementById('chat-name').textContent = chat.name || this.getChatDisplayName(chat);
        document.getElementById('chat-status').textContent = this.getChatStatus(chat);
        
        // Render messages
        this.renderMessages(messages);
        
        // Enable message input
        document.getElementById('message-input').disabled = false;
        document.getElementById('message-input').placeholder = 'Digite sua mensagem...';
    }
    
    showChannelInterface(channel, messages) {
        // Hide placeholder and show chat container
        document.getElementById('chat-placeholder').style.display = 'none';
        document.getElementById('chat-container').style.display = 'flex';
        
        // Update chat header
        document.getElementById('chat-avatar').src = '/images/channel-icon.png';
        document.getElementById('chat-name').textContent = `#${channel.name}`;
        document.getElementById('chat-status').textContent = `${channel.members?.length || 0} membros`;
        
        // Render messages
        this.renderMessages(messages);
        
        // Enable message input
        document.getElementById('message-input').disabled = false;
        document.getElementById('message-input').placeholder = 'Digite sua mensagem...';
    }
    
    renderMessages(messages) {
        const messagesList = document.getElementById('messages-list');
        if (!messagesList) return;
        
        messagesList.innerHTML = messages.map(message => this.renderMessage(message)).join('');
        this.scrollToBottom();
    }
    
    renderMessage(message) {
        const isOwn = message.sender._id === this.config.userId;
        const messageClass = isOwn ? 'message own' : 'message';
        
        return `
            <div class="${messageClass}" data-message-id="${message._id}">
                <img src="${message.sender.avatar || '/images/default-avatar.png'}" alt="Avatar" class="message-avatar">
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-sender">${message.sender.username}</span>
                        <span class="message-time">${this.formatTime(message.createdAt)}</span>
                    </div>
                    <div class="message-bubble">
                        <div class="message-text">${this.escapeHtml(message.content)}</div>
                        ${message.file ? this.renderFileAttachment(message.file) : ''}
                    </div>
                    <div class="message-actions">
                        ${isOwn ? `
                            <button class="message-action" onclick="ChatApp.editMessage('${message._id}')" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="message-action" onclick="ChatApp.deleteMessage('${message._id}')" title="Deletar">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : `
                            <button class="message-action" onclick="ChatApp.replyToMessage('${message._id}')" title="Responder">
                                <i class="fas fa-reply"></i>
                            </button>
                        `}
                    </div>
                    <div class="message-status">
                        ${this.renderMessageStatus(message)}
                    </div>
                </div>
            </div>
        `;
    }
    
    renderFileAttachment(file) {
        const fileIcon = this.getFileIcon(file.type);
        const fileSize = this.formatFileSize(file.size);
        
        return `
            <div class="message-file">
                <i class="message-file-icon ${fileIcon}"></i>
                <div class="message-file-info">
                    <div class="message-file-name">${file.originalName}</div>
                    <div class="message-file-size">${fileSize}</div>
                </div>
                <a href="${file.url}" target="_blank" class="message-action" title="Download">
                    <i class="fas fa-download"></i>
                </a>
            </div>
        `;
    }
    
    renderMessageStatus(message) {
        if (message.isEdited) {
            return '<i class="fas fa-edit"></i> Editado';
        }
        
        if (message.readBy && message.readBy.length > 0) {
            return '<i class="fas fa-check-double"></i> Lida';
        }
        
        return '<i class="fas fa-check"></i> Enviada';
    }
    
    handleMessageInput(value) {
        const sendBtn = document.getElementById('send-btn');
        sendBtn.disabled = !value.trim();
    }
    
    async sendMessage() {
        const messageInput = document.getElementById('message-input');
        const content = messageInput.value.trim();
        
        if (!content) return;
        
        try {
            const currentChat = this.state.currentChat;
            const currentChannel = this.state.currentChannel;
            
            if (!currentChat && !currentChannel) {
                this.showToast('Nenhuma conversa selecionada', 'error');
                return;
            }
            
            const endpoint = currentChat ? `/api/chats/${currentChat._id}/messages` : `/api/channels/${currentChannel._id}/messages`;
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.token}`
                },
                body: JSON.stringify({ content })
            });
            
            if (!response.ok) throw new Error('Failed to send message');
            
            // Clear input
            messageInput.value = '';
            this.handleMessageInput('');
            
            // Message will be added via Socket.IO
            this.showToast('Mensagem enviada', 'success');
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.showToast('Erro ao enviar mensagem', 'error');
        }
    }
    
    // Utility methods
    setState(newState) {
        this.state = { ...this.state, ...newState };
    }
    
    formatTime(date) {
        const now = new Date();
        const messageDate = new Date(date);
        const diffInHours = (now - messageDate) / (1000 * 60 * 60);
        
        if (diffInHours < 24) {
            return messageDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 48) {
            return 'Ontem';
        } else {
            return messageDate.toLocaleDateString('pt-BR');
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    getFileIcon(type) {
        if (type.startsWith('image/')) return 'fas fa-image';
        if (type.startsWith('video/')) return 'fas fa-video';
        if (type.startsWith('audio/')) return 'fas fa-music';
        if (type.includes('pdf')) return 'fas fa-file-pdf';
        if (type.includes('word')) return 'fas fa-file-word';
        if (type.includes('excel')) return 'fas fa-file-excel';
        return 'fas fa-file';
    }
    
    getStatusText(status) {
        const statusMap = {
            'online': 'Online',
            'away': 'Ausente',
            'busy': 'Ocupado',
            'offline': 'Offline'
        };
        return statusMap[status] || 'Offline';
    }
    
    getChatDisplayName(chat) {
        if (chat.type === 'private') {
            const otherParticipant = chat.participants?.find(p => p._id !== this.config.userId);
            return otherParticipant?.username || 'Usuário';
        }
        return chat.name || 'Chat';
    }
    
    getChatStatus(chat) {
        if (chat.type === 'private') {
            const otherParticipant = chat.participants?.find(p => p._id !== this.config.userId);
            return this.getStatusText(otherParticipant?.status);
        }
        return `${chat.participants?.length || 0} participantes`;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('messages-container');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }
    
    showToast(message, type = 'info') {
        if (typeof showToast === 'function') {
            showToast(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    showModal(modalId) {
        document.getElementById('modal-overlay').classList.add('show');
        document.getElementById(modalId).classList.add('show');
    }
    
    hideModal(modalId) {
        document.getElementById('modal-overlay').classList.remove('show');
        document.getElementById(modalId).classList.remove('show');
    }
    
    hideAllModals() {
        document.getElementById('modal-overlay').classList.remove('show');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
    }
    
    async logout() {
        try {
            await fetch('/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.config.token}`
                }
            });
            
            window.location.href = '/auth/login';
        } catch (error) {
            console.error('Error logging out:', error);
            window.location.href = '/auth/login';
        }
    }
    
    // Placeholder methods for future implementation
    showNewChatModal() {
        this.showModal('new-chat-modal');
    }
    
    showFileUploadModal() {
        this.showModal('file-upload-modal');
    }
    
    async createNewChat() {
        // Implementation for creating new chat
        console.log('Creating new chat...');
    }
    
    async uploadFiles() {
        // Implementation for file upload
        console.log('Uploading files...');
    }
    
    async loadChatDetails(chatId) {
        // Implementation for loading chat details
        return {};
    }
    
    async loadChatMessages(chatId) {
        // Implementation for loading chat messages
        return [];
    }
    
    async loadChannelDetails(channelId) {
        // Implementation for loading channel details
        return {};
    }
    
    async loadChannelMessages(channelId) {
        // Implementation for loading channel messages
        return [];
    }
    
    async markChatAsRead(chatId) {
        // Implementation for marking chat as read
    }
    
    async startChatWithFriend(friendId) {
        // Implementation for starting chat with friend
    }
    
    async removeFriend(friendId) {
        // Implementation for removing friend
    }
    
    async editMessage(messageId) {
        // Implementation for editing message
    }
    
    async deleteMessage(messageId) {
        // Implementation for deleting message
    }
    
    async replyToMessage(messageId) {
        // Implementation for replying to message
    }
    
    handleGlobalSearch(query) {
        // Implementation for global search
    }
    
    updateNotificationBadge() {
        // Implementation for updating notification badge
    }
    
    initializeSocket() {
        // Implementation for Socket.IO connection
        if (typeof SocketManager !== 'undefined') {
            SocketManager.init(this.config.token);
        }
    }
}

// Initialize the application
window.ChatApp = new ChatApp(); 