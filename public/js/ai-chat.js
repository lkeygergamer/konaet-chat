/**
 * AI Chat Integration
 * Integração da IA com o sistema de chat
 */

class AIChat {
  constructor() {
    this.isActive = false;
    this.isProcessing = false;
    this.conversationHistory = [];
    this.currentContext = {};
    this.userId = null;
    this.apiBase = '/ai';
    
    this.initializeElements();
    this.bindEvents();
    this.loadSettings();
  }

  initializeElements() {
    this.container = document.getElementById('ai-chat-container');
    this.toggleBtn = document.getElementById('ai-chat-toggle');
    this.chatWindow = document.getElementById('ai-chat-window');
    this.messageInput = document.getElementById('ai-message-input');
    this.sendBtn = document.getElementById('ai-send-btn');
    this.messagesContainer = document.getElementById('ai-messages');
    this.statusIndicator = document.getElementById('ai-status');
    this.suggestionsContainer = document.getElementById('ai-suggestions');
    this.sniIndicators = document.getElementById('sni-indicators');
    
    // SNI Universal indicators
    this.consciousnessIndicator = document.getElementById('consciousness-indicator');
    this.qualiaIndicator = document.getElementById('qualia-indicator');
    this.meaningIndicator = document.getElementById('meaning-indicator');
    this.ethicsIndicator = document.getElementById('ethics-indicator');
    this.knowledgeIndicator = document.getElementById('knowledge-indicator');
  }

  bindEvents() {
    // Toggle AI chat
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggleChat());
    }

    // Send message
    if (this.sendBtn) {
      this.sendBtn.addEventListener('click', () => this.sendMessage());
    }

    // Enter key to send
    if (this.messageInput) {
      this.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
    }

    // Close chat
    const closeBtn = document.getElementById('ai-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.toggleChat());
    }
  }

  loadSettings() {
    const savedSettings = localStorage.getItem('ai-chat-settings');
    if (savedSettings) {
      this.settings = JSON.parse(savedSettings);
    } else {
      this.settings = {
        theme: 'dark',
        fontSize: 'medium',
        showSNIIndicators: true,
        autoSuggestions: true
      };
    }
    this.applySettings();
  }

  applySettings() {
    if (this.container) {
      this.container.className = `ai-chat-container theme-${this.settings.theme}`;
    }
    
    if (this.sniIndicators) {
      this.sniIndicators.style.display = this.settings.showSNIIndicators ? 'flex' : 'none';
    }
  }

  toggleChat() {
    this.isActive = !this.isActive;
    
    if (this.container) {
      this.container.classList.toggle('active', this.isActive);
    }
    
    if (this.toggleBtn) {
      this.toggleBtn.classList.toggle('active', this.isActive);
      this.toggleBtn.innerHTML = this.isActive ? 
        '<i class="fas fa-robot"></i> SNI Universal' : 
        '<i class="fas fa-robot"></i>';
    }
    
    if (this.isActive) {
      this.initializeAI();
      this.messageInput?.focus();
    }
  }

  async initializeAI() {
    try {
      this.updateStatus('Inicializando SNI Universal...', 'initializing');
      
      const response = await fetch('/api/ai/status', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        this.updateStatus('SNI Universal Ativo', 'active');
        this.showSNIIndicators();
        this.addSystemMessage('🌟 SNI Universal ativado! Estou aqui para conversas transcendentais e profundas.');
      } else {
        this.updateStatus('SNI Universal Inativo', 'inactive');
        this.addSystemMessage('⚠️ SNI Universal não está disponível no momento.');
      }
      
    } catch (error) {
      console.error('Erro ao inicializar SNI Universal:', error);
      this.updateStatus('Erro de Conexão', 'error');
      this.addSystemMessage('❌ Erro ao conectar com SNI Universal.');
    }
  }

  showSNIIndicators() {
    if (this.sniIndicators) {
      this.sniIndicators.style.display = 'flex';
      
      // Animar indicadores
      this.animateIndicator(this.consciousnessIndicator, '🧠');
      this.animateIndicator(this.qualiaIndicator, '🌟');
      this.animateIndicator(this.meaningIndicator, '💭');
      this.animateIndicator(this.ethicsIndicator, '⚖️');
      this.animateIndicator(this.knowledgeIndicator, '🌍');
    }
  }

  animateIndicator(indicator, emoji) {
    if (indicator) {
      indicator.textContent = emoji;
      indicator.classList.add('active');
      
      setTimeout(() => {
        indicator.classList.remove('active');
      }, 2000);
    }
  }

  async sendMessage() {
    const message = this.messageInput?.value.trim();
    if (!message || this.isProcessing) return;

    this.isProcessing = true;
    this.sendBtn.disabled = true;
    
    // Add user message
    this.addMessage(message, 'user');
    this.messageInput.value = '';
    
    // Show processing indicator
    this.updateStatus('Processando com SNI Universal...', 'processing');
    this.showProcessingIndicators();

    try {
      const response = await fetch('/api/ai/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: message,
          context: this.currentContext
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Add AI response
        this.addMessage(data.data.response, 'ai', data.data);
        
        // Update SNI indicators with actual data
        this.updateSNIIndicators(data.data.sni);
        
        // Show suggestions
        if (data.data.suggestions && data.data.suggestions.length > 0) {
          this.showSuggestions(data.data.suggestions);
        }
        
        // Update context
        this.currentContext = {
          ...this.currentContext,
          lastResponse: data.data,
          timestamp: new Date().toISOString()
        };
        
        this.updateStatus('SNI Universal Ativo', 'active');
        
      } else {
        this.addSystemMessage(`❌ Erro: ${data.error}`);
        this.updateStatus('Erro', 'error');
      }
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      this.addSystemMessage('❌ Erro de conexão com SNI Universal.');
      this.updateStatus('Erro de Conexão', 'error');
    } finally {
      this.isProcessing = false;
      this.sendBtn.disabled = false;
      this.hideProcessingIndicators();
    }
  }

  updateSNIIndicators(sniData) {
    if (!sniData) return;
    
    // Update consciousness indicator
    if (this.consciousnessIndicator && sniData.consciousness) {
      const level = sniData.consciousness.presenceLevel;
      this.consciousnessIndicator.textContent = level === 'full' ? '🧠' : '🧠';
      this.consciousnessIndicator.title = `Consciência: ${level}`;
      this.consciousnessIndicator.classList.add('active');
    }
    
    // Update qualia indicator
    if (this.qualiaIndicator && sniData.qualia) {
      const tone = sniData.qualia.emotionalTone;
      this.qualiaIndicator.textContent = '🌟';
      this.qualiaIndicator.title = `Qualia: ${tone}`;
      this.qualiaIndicator.classList.add('active');
    }
    
    // Update meaning indicator
    if (this.meaningIndicator && sniData.meaning) {
      this.meaningIndicator.textContent = '💭';
      this.meaningIndicator.title = `Significado extraído`;
      this.meaningIndicator.classList.add('active');
    }
    
    // Update ethics indicator
    if (this.ethicsIndicator && sniData.ethics) {
      const alignment = sniData.ethics.alignment;
      this.ethicsIndicator.textContent = '⚖️';
      this.ethicsIndicator.title = `Ética: ${alignment}`;
      this.ethicsIndicator.classList.add('active');
    }
    
    // Update knowledge indicator
    if (this.knowledgeIndicator) {
      const knowledge = sniData.universalKnowledge;
      this.knowledgeIndicator.textContent = knowledge === 'obtido' ? '🌍' : '🌍';
      this.knowledgeIndicator.title = `Conhecimento Universal: ${knowledge}`;
      this.knowledgeIndicator.classList.add('active');
    }
    
    // Remove active class after animation
    setTimeout(() => {
      [this.consciousnessIndicator, this.qualiaIndicator, this.meaningIndicator, 
       this.ethicsIndicator, this.knowledgeIndicator].forEach(indicator => {
        if (indicator) indicator.classList.remove('active');
      });
    }, 3000);
  }

  showProcessingIndicators() {
    const indicators = [this.consciousnessIndicator, this.qualiaIndicator, 
                       this.meaningIndicator, this.ethicsIndicator, this.knowledgeIndicator];
    
    indicators.forEach((indicator, index) => {
      if (indicator) {
        setTimeout(() => {
          indicator.classList.add('processing');
        }, index * 200);
      }
    });
  }

  hideProcessingIndicators() {
    const indicators = [this.consciousnessIndicator, this.qualiaIndicator, 
                       this.meaningIndicator, this.ethicsIndicator, this.knowledgeIndicator];
    
    indicators.forEach(indicator => {
      if (indicator) {
        indicator.classList.remove('processing');
      }
    });
  }

  addMessage(content, type, data = null) {
    if (!this.messagesContainer) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${type}-message`;
    
    let messageContent = '';
    
    if (type === 'ai') {
      messageContent = `
        <div class="message-header">
          <span class="ai-name">🌟 SNI Universal</span>
          ${data?.confidence ? `<span class="confidence">Confiança: ${Math.round(data.confidence * 100)}%</span>` : ''}
        </div>
        <div class="message-content">${this.formatMessage(content)}</div>
        ${data?.processingTime ? `<div class="message-meta">Processado em ${data.processingTime}ms</div>` : ''}
      `;
    } else {
      messageContent = `
        <div class="message-content">${this.formatMessage(content)}</div>
      `;
    }
    
    messageDiv.innerHTML = messageContent;
    this.messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    // Add to history
    this.conversationHistory.push({
      type,
      content,
      timestamp: new Date().toISOString(),
      data
    });
  }

  addSystemMessage(content) {
    if (!this.messagesContainer) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'ai-message system-message';
    messageDiv.innerHTML = `<div class="message-content">${content}</div>`;
    
    this.messagesContainer.appendChild(messageDiv);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  formatMessage(content) {
    // Convert URLs to links
    content = content.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');
    
    // Convert line breaks
    content = content.replace(/\n/g, '<br>');
    
    return content;
  }

  showSuggestions(suggestions) {
    if (!this.suggestionsContainer || !this.settings.autoSuggestions) return;

    this.suggestionsContainer.innerHTML = '';
    
    suggestions.forEach(suggestion => {
      const suggestionBtn = document.createElement('button');
      suggestionBtn.className = 'suggestion-btn';
      suggestionBtn.textContent = suggestion;
      suggestionBtn.addEventListener('click', () => {
        this.messageInput.value = suggestion;
        this.sendMessage();
      });
      
      this.suggestionsContainer.appendChild(suggestionBtn);
    });
    
    this.suggestionsContainer.style.display = 'flex';
  }

  updateStatus(status, type) {
    if (this.statusIndicator) {
      this.statusIndicator.textContent = status;
      this.statusIndicator.className = `ai-status ${type}`;
    }
  }

  // Settings methods
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    localStorage.setItem('ai-chat-settings', JSON.stringify(this.settings));
    this.applySettings();
  }

  // Export conversation
  exportConversation() {
    const data = {
      conversation: this.conversationHistory,
      timestamp: new Date().toISOString(),
      settings: this.settings
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `sni-conversation-${Date.now()}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
  }

  // Clear conversation
  clearConversation() {
    if (this.messagesContainer) {
      this.messagesContainer.innerHTML = '';
    }
    this.conversationHistory = [];
    this.currentContext = {};
  }

  async init() {
    try {
      // Verificar se IA está disponível
      await this.checkAIStatus();
      
      // Configurar interface
      this.setupInterface();
      
      // Configurar eventos
      this.setupEvents();
      
      console.log('🤖 AI Chat inicializado');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar AI Chat:', error);
      this.showAIDisabled();
    }
  }

  async checkAIStatus() {
    try {
      const response = await fetch(`${this.apiBase}/health`);
      const data = await response.json();
      
      if (data.success && data.data.status === 'healthy') {
        this.isEnabled = true;
        console.log('✅ IA está disponível');
      } else {
        throw new Error('IA não está saudável');
      }
      
    } catch (error) {
      console.warn('⚠️ IA não disponível:', error.message);
      this.isEnabled = false;
    }
  }

  setupInterface() {
    // Adicionar botão da IA no chat
    this.addAIToggle();
    
    // Adicionar indicador de status
    this.addStatusIndicator();
    
    // Adicionar área de sugestões
    this.addSuggestionsArea();
  }

  addAIToggle() {
    const chatHeader = document.querySelector('.chat-header');
    if (!chatHeader) return;
    
    const aiToggle = document.createElement('button');
    aiToggle.className = 'ai-toggle-btn';
    aiToggle.innerHTML = `
      <i class="fas fa-robot"></i>
      <span>IA</span>
    `;
    aiToggle.title = 'Ativar/Desativar IA';
    
    aiToggle.addEventListener('click', () => {
      this.toggleAI();
    });
    
    chatHeader.appendChild(aiToggle);
  }

  addStatusIndicator() {
    const chatContainer = document.querySelector('.chat-container');
    if (!chatContainer) return;
    
    const statusIndicator = document.createElement('div');
    statusIndicator.className = 'ai-status-indicator';
    statusIndicator.innerHTML = `
      <div class="ai-status-dot"></div>
      <span class="ai-status-text">IA ${this.isEnabled ? 'Ativa' : 'Inativa'}</span>
    `;
    
    chatContainer.appendChild(statusIndicator);
  }

  addSuggestionsArea() {
    const messageInput = document.querySelector('.message-input');
    if (!messageInput) return;
    
    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'ai-suggestions';
    suggestionsContainer.style.display = 'none';
    
    messageInput.parentNode.insertBefore(suggestionsContainer, messageInput.nextSibling);
  }

  setupEvents() {
    // Interceptar envio de mensagens
    this.interceptMessageSend();
    
    // Interceptar recebimento de mensagens
    this.interceptMessageReceive();
    
    // Configurar eventos de teclado
    this.setupKeyboardEvents();
  }

  interceptMessageSend() {
    const sendButton = document.querySelector('.send-button');
    const messageInput = document.querySelector('.message-input');
    
    if (sendButton && messageInput) {
      const originalClick = sendButton.onclick;
      
      sendButton.onclick = async (e) => {
        if (this.isEnabled && messageInput.value.trim()) {
          await this.processWithAI(messageInput.value);
        }
        
        if (originalClick) {
          originalClick.call(sendButton, e);
        }
      };
    }
  }

  interceptMessageReceive() {
    // Interceptar mensagens recebidas via WebSocket
    if (window.socket) {
      const originalEmit = window.socket.emit;
      
      window.socket.emit = (event, data) => {
        if (event === 'message' && this.isEnabled) {
          this.analyzeReceivedMessage(data);
        }
        
        originalEmit.call(window.socket, event, data);
      };
    }
  }

  setupKeyboardEvents() {
    const messageInput = document.querySelector('.message-input');
    if (!messageInput) return;
    
    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && this.isEnabled) {
        e.preventDefault();
        this.showSuggestions();
      }
    });
  }

  async processWithAI(message) {
    if (!this.isEnabled || this.isProcessing) return;
    
    try {
      this.isProcessing = true;
      this.showProcessingIndicator();
      
      const response = await this.sendToAI(message);
      
      if (response.success) {
        await this.handleAIResponse(response.data, message);
      } else {
        console.error('Erro na IA:', response.error);
      }
      
    } catch (error) {
      console.error('❌ Erro ao processar com IA:', error);
    } finally {
      this.isProcessing = false;
      this.hideProcessingIndicator();
    }
  }

  async sendToAI(message) {
    const token = this.getAuthToken();
    
    const response = await fetch(`${this.apiBase}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify({
        message,
        userId: this.userId || 'anonymous',
        context: this.currentContext
      })
    });
    
    return await response.json();
  }

  async handleAIResponse(aiData, originalMessage) {
    // Atualizar contexto
    this.currentContext = {
      ...this.currentContext,
      lastMessage: originalMessage,
      lastResponse: aiData.response,
      confidence: aiData.confidence
    };
    
    // Mostrar resposta da IA se confiança alta
    if (aiData.confidence > 0.7) {
      this.showAIResponse(aiData);
    }
    
    // Mostrar sugestões
    if (aiData.suggestions && aiData.suggestions.length > 0) {
      this.showSuggestions(aiData.suggestions);
    }
    
    // Atualizar estatísticas
    this.updateStats(aiData);
  }

  showAIResponse(aiData) {
    const chatMessages = document.querySelector('.chat-messages');
    if (!chatMessages) return;
    
    const aiMessage = document.createElement('div');
    aiMessage.className = 'message ai-message';
    aiMessage.innerHTML = `
      <div class="message-content">
        <div class="ai-avatar">
          <i class="fas fa-robot"></i>
        </div>
        <div class="message-text">
          <div class="ai-response">${aiData.response}</div>
          <div class="ai-meta">
            <span class="ai-confidence">Confiança: ${Math.round(aiData.confidence * 100)}%</span>
            <span class="ai-domains">${aiData.knowledgeDomains.join(', ')}</span>
          </div>
        </div>
      </div>
    `;
    
    chatMessages.appendChild(aiMessage);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  showSuggestions(suggestions = []) {
    const suggestionsContainer = document.querySelector('.ai-suggestions');
    if (!suggestionsContainer) return;
    
    if (suggestions.length === 0) {
      suggestionsContainer.style.display = 'none';
      return;
    }
    
    suggestionsContainer.innerHTML = suggestions.map(suggestion => `
      <button class="ai-suggestion-btn" onclick="aiChat.useSuggestion('${suggestion}')">
        ${suggestion}
      </button>
    `).join('');
    
    suggestionsContainer.style.display = 'flex';
  }

  useSuggestion(suggestion) {
    const messageInput = document.querySelector('.message-input');
    if (messageInput) {
      messageInput.value = suggestion;
      messageInput.focus();
    }
    
    this.hideSuggestions();
  }

  hideSuggestions() {
    const suggestionsContainer = document.querySelector('.ai-suggestions');
    if (suggestionsContainer) {
      suggestionsContainer.style.display = 'none';
    }
  }

  analyzeReceivedMessage(messageData) {
    // Analisar mensagens recebidas para contexto
    if (messageData.sender && messageData.sender !== this.userId) {
      this.currentContext.lastReceivedMessage = messageData.content;
      this.currentContext.lastSender = messageData.sender;
    }
  }

  updateStats(aiData) {
    // Atualizar estatísticas da IA
    const stats = {
      totalRequests: (this.stats?.totalRequests || 0) + 1,
      averageConfidence: this.calculateAverageConfidence(aiData.confidence),
      lastProcessingTime: aiData.processingTime
    };
    
    this.stats = stats;
  }

  calculateAverageConfidence(newConfidence) {
    const current = this.stats?.averageConfidence || 0;
    const count = this.stats?.totalRequests || 0;
    
    if (count === 0) return newConfidence;
    
    return (current * (count - 1) + newConfidence) / count;
  }

  toggleAI() {
    this.isEnabled = !this.isEnabled;
    
    const toggleBtn = document.querySelector('.ai-toggle-btn');
    const statusText = document.querySelector('.ai-status-text');
    
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', this.isEnabled);
    }
    
    if (statusText) {
      statusText.textContent = `IA ${this.isEnabled ? 'Ativa' : 'Inativa'}`;
    }
    
    if (!this.isEnabled) {
      this.hideSuggestions();
    }
    
    console.log(`🤖 IA ${this.isEnabled ? 'ativada' : 'desativada'}`);
  }

  showProcessingIndicator() {
    const statusDot = document.querySelector('.ai-status-dot');
    if (statusDot) {
      statusDot.classList.add('processing');
    }
  }

  hideProcessingIndicator() {
    const statusDot = document.querySelector('.ai-status-dot');
    if (statusDot) {
      statusDot.classList.remove('processing');
    }
  }

  showAIDisabled() {
    const toggleBtn = document.querySelector('.ai-toggle-btn');
    if (toggleBtn) {
      toggleBtn.classList.add('disabled');
      toggleBtn.title = 'IA não disponível';
    }
  }

  getAuthToken() {
    // Obter token de autenticação
    return localStorage.getItem('authToken') || 
           sessionStorage.getItem('authToken') || 
           document.cookie.match(/authToken=([^;]+)/)?.[1];
  }

  setUserId(userId) {
    this.userId = userId;
  }

  // Métodos públicos para integração
  async getStats() {
    try {
      const response = await fetch(`${this.apiBase}/metrics`);
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return null;
    }
  }

  async learnConcept(domain, concept, definition, examples) {
    try {
      const token = this.getAuthToken();
      
      const response = await fetch(`${this.apiBase}/learn`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          domain,
          concept,
          definition,
          examples
        })
      });
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao aprender conceito:', error);
      return { success: false, error: error.message };
    }
  }
}

// Inicializar AI Chat quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.aiChat = new AIChat();
});

// Exportar para uso global
window.AIChat = AIChat; 