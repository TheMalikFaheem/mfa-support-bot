/**
 * ============================================================
 * MFA Tools — Chatbot Widget (Vanilla JS)
 * Self-contained IIFE that creates all DOM elements dynamically
 * ============================================================
 */
(function MFAChatbotWidget() {
  'use strict';

  // ── Configuration ─────────────────────────────────────
  const CONFIG = {
    apiEndpoint: '/api/chat',
    maxHistoryMessages: 10,
    welcomeMessage: "Hi there! 👋 I'm the MFA Tools AI Assistant. How can I help you today?",
    brandName: 'MFA Tools',
    subtitle: 'AI Assistant',
    inputPlaceholder: 'Type your message…',
    errorMessage: 'Oops! Something went wrong. Please try again.',
    soundEnabled: false, // Sound notifications — can be toggled
  };

  // ── State ─────────────────────────────────────────────
  let isOpen = false;
  let isFirstOpen = true;
  let isSending = false;
  const messageHistory = []; // { role: 'user'|'assistant', content: string }

  // ── Inject Stylesheet ─────────────────────────────────
  function injectCSS() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'chatbot-widget.css';
    link.id = 'mfa-chatbot-css';
    document.head.appendChild(link);
  }

  // ── SVG Icons ─────────────────────────────────────────
  const ICONS = {
    chat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/><path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/></svg>`,
    close: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
    send: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
    bot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.07A7 7 0 0 1 14 23h-4a7 7 0 0 1-6.93-4H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2zm-4 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>`,
  };

  // ── Build DOM ─────────────────────────────────────────

  /**
   * Creates the floating chat bubble button.
   */
  function createBubble() {
    const bubble = document.createElement('button');
    bubble.id = 'mfa-chat-bubble';
    bubble.setAttribute('aria-label', 'Open chat');
    bubble.innerHTML = `
      ${ICONS.chat}
      <span class="mfa-bubble-close-icon">${ICONS.close}</span>
      <span class="mfa-status-dot"></span>
    `;
    bubble.addEventListener('click', toggleChat);
    document.body.appendChild(bubble);
    return bubble;
  }

  /**
   * Creates the entire chat window structure.
   */
  function createChatWindow() {
    const win = document.createElement('div');
    win.id = 'mfa-chat-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'Chat window');

    win.innerHTML = `
      <!-- Header -->
      <div id="mfa-chat-header">
        <div class="mfa-header-avatar">${ICONS.bot}</div>
        <div class="mfa-header-info">
          <div class="mfa-header-title">${CONFIG.brandName}</div>
          <div class="mfa-header-subtitle">
            <span class="mfa-online-dot"></span> ${CONFIG.subtitle}
          </div>
        </div>
        <button id="mfa-chat-close-btn" aria-label="Close chat">${ICONS.close}</button>
      </div>

      <!-- Messages -->
      <div id="mfa-chat-messages">
        <div id="mfa-typing-indicator">
          <span class="mfa-dot"></span>
          <span class="mfa-dot"></span>
          <span class="mfa-dot"></span>
        </div>
      </div>

      <!-- Input -->
      <div id="mfa-chat-input-area">
        <div id="mfa-chat-input-wrap">
          <textarea
            id="mfa-chat-input"
            rows="1"
            placeholder="${CONFIG.inputPlaceholder}"
            aria-label="Type a message"
          ></textarea>
          <button id="mfa-chat-send-btn" aria-label="Send message">${ICONS.send}</button>
        </div>
      </div>

      <!-- Footer -->
      <div id="mfa-chat-footer">Powered by <span>${CONFIG.brandName}</span></div>
    `;

    document.body.appendChild(win);

    // Wire up event listeners
    win.querySelector('#mfa-chat-close-btn').addEventListener('click', closeChat);
    win.querySelector('#mfa-chat-send-btn').addEventListener('click', handleSend);
    win.querySelector('#mfa-chat-input').addEventListener('keydown', handleInputKeydown);
    win.querySelector('#mfa-chat-input').addEventListener('input', autoResizeInput);

    return win;
  }

  // ── Element References (lazy) ─────────────────────────
  let bubbleEl, windowEl, messagesEl, inputEl, sendBtnEl, typingEl;

  function getElements() {
    if (!bubbleEl) {
      bubbleEl = document.getElementById('mfa-chat-bubble');
      windowEl = document.getElementById('mfa-chat-window');
      messagesEl = document.getElementById('mfa-chat-messages');
      inputEl = document.getElementById('mfa-chat-input');
      sendBtnEl = document.getElementById('mfa-chat-send-btn');
      typingEl = document.getElementById('mfa-typing-indicator');
    }
  }

  // ── Open / Close / Toggle ─────────────────────────────

  function toggleChat() {
    isOpen ? closeChat() : openChat();
  }

  function openChat() {
    getElements();
    isOpen = true;
    windowEl.classList.add('mfa-open');
    bubbleEl.classList.add('mfa-open');
    bubbleEl.setAttribute('aria-label', 'Close chat');

    // Focus input after animation
    setTimeout(() => inputEl.focus(), 350);

    // Show welcome message on first open
    if (isFirstOpen) {
      isFirstOpen = false;
      appendMessage('bot', CONFIG.welcomeMessage);
    }
  }

  function closeChat() {
    getElements();
    isOpen = false;
    windowEl.classList.remove('mfa-open');
    bubbleEl.classList.remove('mfa-open');
    bubbleEl.setAttribute('aria-label', 'Open chat');
  }

  // ── Keyboard Handling ─────────────────────────────────

  function handleInputKeydown(e) {
    // Escape closes the widget
    if (e.key === 'Escape') {
      e.preventDefault();
      closeChat();
      return;
    }

    // Enter (without Shift) sends the message
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    // Shift+Enter inserts a newline (default textarea behavior)
  }

  // Global escape key listener
  function handleGlobalKeydown(e) {
    if (e.key === 'Escape' && isOpen) {
      closeChat();
    }
  }

  // ── Auto-Resize Textarea ──────────────────────────────

  function autoResizeInput() {
    getElements();
    inputEl.style.height = 'auto';
    // Cap at max-height set in CSS (72px ≈ 3 lines)
    inputEl.style.height = Math.min(inputEl.scrollHeight, 72) + 'px';
  }

  // ── Send Message Flow ─────────────────────────────────

  async function handleSend() {
    getElements();
    const text = inputEl.value.trim();
    if (!text || isSending) return;

    // Clear input & reset height
    inputEl.value = '';
    inputEl.style.height = 'auto';

    // Display user message
    appendMessage('user', text);

    // Update history
    addToHistory('user', text);

    // Show typing indicator
    showTyping();
    isSending = true;
    sendBtnEl.disabled = true;

    try {
      const response = await fetch(CONFIG.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messageHistory.slice(-CONFIG.maxHistoryMessages),
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data = await response.json();
      const botReply = data.reply || data.message || data.response || '';

      hideTyping();
      appendMessage('bot', botReply);
      addToHistory('assistant', botReply);
    } catch (err) {
      console.error('[MFA Chatbot] Error:', err);
      hideTyping();
      appendMessage('error', CONFIG.errorMessage);
    } finally {
      isSending = false;
      sendBtnEl.disabled = false;
      inputEl.focus();
    }
  }

  // ── Message Rendering ─────────────────────────────────

  /**
   * Appends a message bubble to the messages area.
   * @param {'user'|'bot'|'error'} type
   * @param {string} content
   */
  function appendMessage(type, content) {
    getElements();

    const msg = document.createElement('div');
    msg.classList.add('mfa-message', `mfa-${type}`);

    if (type === 'bot') {
      msg.innerHTML = parseMarkdown(content);
    } else if (type === 'error') {
      msg.textContent = content;
    } else {
      // User message — plain text, preserve newlines
      msg.textContent = content;
    }

    // Insert before typing indicator so it stays at the bottom
    messagesEl.insertBefore(msg, typingEl);
    scrollToBottom();
  }

  /**
   * Parses basic markdown in bot responses:
   * - **bold**
   * - [text](url) links
   * - Newlines → <br>
   */
  function parseMarkdown(text) {
    if (!text) return '';

    let html = escapeHTML(text);

    // Bold: **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Links: [text](url)
    html = html.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Line breaks
    html = html.replace(/\n/g, '<br>');

    return html;
  }

  /**
   * Escapes HTML entities to prevent XSS in bot responses.
   */
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── Typing Indicator ──────────────────────────────────

  function showTyping() {
    getElements();
    typingEl.classList.add('mfa-visible');
    scrollToBottom();
  }

  function hideTyping() {
    getElements();
    typingEl.classList.remove('mfa-visible');
  }

  // ── Scroll to Bottom ──────────────────────────────────

  function scrollToBottom() {
    getElements();
    // Use requestAnimationFrame for smooth scrolling after DOM update
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  // ── History Management ────────────────────────────────

  /**
   * Adds a message to the conversation history, capped at maxHistoryMessages.
   * @param {'user'|'assistant'} role
   * @param {string} content
   */
  function addToHistory(role, content) {
    messageHistory.push({ role, content });
    // Keep only the last N messages
    while (messageHistory.length > CONFIG.maxHistoryMessages) {
      messageHistory.shift();
    }
  }

  // ── Sound Toggle (API for external use) ───────────────

  /**
   * Toggle sound notifications on/off.
   * Exposed on window.MFAChatbot.toggleSound()
   */
  function toggleSound() {
    CONFIG.soundEnabled = !CONFIG.soundEnabled;
    return CONFIG.soundEnabled;
  }

  // ── Initialization ────────────────────────────────────

  function init() {
    // Prevent double-initialization
    if (document.getElementById('mfa-chat-bubble')) return;

    injectCSS();
    createBubble();
    createChatWindow();

    // Global keyboard listener for Escape
    document.addEventListener('keydown', handleGlobalKeydown);

    // Expose minimal API for external control
    window.MFAChatbot = {
      open: openChat,
      close: closeChat,
      toggle: toggleChat,
      toggleSound: toggleSound,
    };
  }

  // Boot when the DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
