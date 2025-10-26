const { useState, useEffect, useRef } = React;

// AI Response Formatter
const formatAIResponse = (text) => {
  if (!text) return '';
  
  let formatted = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      const language = lang || 'text';
      return `<div class="ula-code-block"><pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre><button class="ula-copy-button" onclick="copyCode(this)">Copy</button></div>`;
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^\s*-\s+(.*$)/gim, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  return formatted;
};

const escapeHtml = (text) => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

window.copyCode = function(button) {
  const codeBlock = button.previousElementSibling;
  const code = codeBlock.textContent;
  
  navigator.clipboard.writeText(code).then(() => {
    button.textContent = 'Copied!';
    button.classList.add('copied');
    setTimeout(() => {
      button.textContent = 'Copy';
      button.classList.remove('copied');
    }, 2000);
  });
};

// AI Chat Component
const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking');

  const messagesEndRef = useRef(null);
  const backendUrl = 'http://localhost:4000';

  const quickPrompts = [
    "How can I center a div using CSS?",
    // "What's the difference between HTML and CSS?",
    "How to add event listeners in JavaScript?"
    // "Explain CSS Flexbox with examples",
    // "How to create a navigation bar in HTML/CSS?",
    // "What are CSS Grid best practices?",
    // "How to add animations to my website?",
    // "Explain semantic HTML elements"
  ];

  useEffect(() => {
    scrollToBottom();
    checkBackendConnection();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const checkBackendConnection = async () => {
    try {
      const response = await axios.get(`${backendUrl}/health`);
      if (response.data.success) {
        setConnectionStatus('connected');
        window.updateAIStatus('Connected');
      } else {
        setConnectionStatus('error');
        window.updateAIStatus('Error');
      }
    } catch (error) {
      setConnectionStatus('error');
      window.updateAIStatus('Error');
    }
  };

  const sendToAI = async (message) => {
    if (!message.trim()) return;

    const userMessage = { 
      role: 'user', 
      content: message.trim(),
      timestamp: new Date().toLocaleTimeString() 
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    window.updateAIStatus('Thinking...');

    try {
      const response = await axios.post(`${backendUrl}/api/ai/ask`, {
        messages: updatedMessages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        maxTokens: 1000,
        context: 'web_dev_mentor'
      });

      if (response.data.success) {
        const aiReply = { 
          role: 'assistant', 
          content: response.data.reply || 'No response received',
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, aiReply]);
        window.updateAIStatus('Connected');
      } else {
        throw new Error(response.data.error || 'AI service error');
      }
    } catch (error) {
      console.error('AI Error:', error);
      const errorMessage = `I apologize, but I'm having trouble connecting right now.\n\nError: ${error.message}\n\nPlease ensure your backend is running on ${backendUrl}`;
      
      const errorMessageObj = { 
        role: 'assistant', 
        content: errorMessage,
        timestamp: new Date().toLocaleTimeString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessageObj]);
      window.updateAIStatus('Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendToAI(input.trim());
    }
  };

  const useQuickPrompt = (prompt) => {
    if (prompt.trim()) {
      sendToAI(prompt.trim());
    }
  };

  const askForCodeHelp = () => {
    const htmlCode = window.htmlEditor ? window.htmlEditor.getValue() : '';
    const cssCode = window.cssEditor ? window.cssEditor.getValue() : '';
    const jsCode = window.jsEditor ? window.jsEditor.getValue() : '';
    const helpPrompt = `I need help with my HTML/CSS/JS code:\n\nHTML:\n${htmlCode}\n\nCSS:\n${cssCode}\n\nJavaScript:\n${jsCode}\n\nCan you review this code and suggest improvements or help me debug any issues?`;
    sendToAI(helpPrompt);
  };

  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage = 
        "👋 **Welcome to Your HTML/CSS/JS AI Mentor!**\n\n" +
        "I'm here to help you with web development, HTML, CSS, JavaScript, and frontend programming.\n\n" +
        "🚀 **What I can help you with:**\n" +
        "• 📚 HTML structure and semantics\n" +
        "• 🎨 CSS styling and layout\n" +
        "• 🛠 JavaScript functionality and logic\n" +
        "• 🔧 Debugging and code review\n" +
        "• 📱 Responsive design techniques\n" +
        "• ⚡ Performance optimization\n\n" +
        "💡 **Try the quick prompts below or ask me anything!**\n\n" +
        `*Connection: ${connectionStatus === 'connected' ? '✅ Connected' : '⚠️ Checking...'}*`;

      setMessages([{
        role: 'assistant',
        content: welcomeMessage,
        timestamp: new Date().toLocaleTimeString()
      }]);
    }
  }, [connectionStatus]);

  return React.createElement('div', { className: 'ai-chat-container' },
    React.createElement('div', { className: 'ai-chat-messages' },
      messages.map((msg, index) =>
        React.createElement('div', {
          key: index,
          className: `ai-message ${msg.role} ${msg.isError ? 'ai-error' : ''}`
        },
          msg.role === 'assistant' &&
            React.createElement('div', { className: 'ai-message-avatar' }, 'AI'),
          React.createElement('div', { className: 'ai-message-content' },
            React.createElement('div', { 
              className: 'ai-response',
              dangerouslySetInnerHTML: { __html: formatAIResponse(msg.content) }
            })
          ),
          msg.role === 'user' &&
            React.createElement('div', { className: 'ai-message-avatar' }, 'You')
        )
      ),
      isLoading &&
        React.createElement('div', { className: 'ai-message ai' },
          React.createElement('div', { className: 'ai-message-avatar' }, 'AI'),
          React.createElement('div', { className: 'ai-message-content' },
            React.createElement('div', { className: 'ai-loading' },
              React.createElement('div', { className: 'ai-typing-indicator' },
                React.createElement('div', { className: 'ai-typing-dot' }),
                React.createElement('div', { className: 'ai-typing-dot' }),
                React.createElement('div', { className: 'ai-typing-dot' })
              ),
              'AI Mentor is thinking...'
            )
          )
        ),
      React.createElement('div', { ref: messagesEndRef })
    ),

    messages.length <= 2 && !isLoading &&
      React.createElement('div', { className: 'ai-quick-prompts' },
        React.createElement('div', { className: 'ai-prompts-title' },
          '💡 Quick Start Prompts'
        ),
        React.createElement('div', { className: 'ai-prompts-grid' },
          quickPrompts.map((prompt, index) =>
            React.createElement('button', {
              key: index,
              className: 'ai-prompt-button',
              onClick: () => useQuickPrompt(prompt),
              disabled: isLoading
            }, prompt)
          )
        )
      ),

    React.createElement('div', { className: 'ai-chat-input' },
      React.createElement('form', { onSubmit: handleSubmit, className: 'ai-input-group' },
        React.createElement('textarea', {
          className: 'ai-chat-input-field',
          placeholder: 'Ask any HTML/CSS/JS question or request code review...',
          value: input,
          onChange: (e) => setInput(e.target.value),
          disabled: isLoading,
          rows: 1,
          onKeyDown: (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }
        }),
        React.createElement('button', {
          type: 'submit',
          className: 'ai-send-button',
          disabled: !input.trim() || isLoading
        }, 
          isLoading ? 
            React.createElement(React.Fragment, null,
              React.createElement('div', { className: 'ai-typing-indicator' },
                React.createElement('div', { className: 'ai-typing-dot' }),
                React.createElement('div', { className: 'ai-typing-dot' }),
                React.createElement('div', { className: 'ai-typing-dot' })
              ),
              ' Thinking...'
            ) : 
            React.createElement(React.Fragment, null,
              'Send ',
              React.createElement('span', null, '🚀')
            )
        )
      )
    ),

    React.createElement('div', { className: 'ai-quick-prompts' },
      React.createElement('div', { className: 'ai-prompts-title' },
        '🔧 Code Assistance'
      ),
      React.createElement('button', {
        className: 'ai-prompt-button',
        onClick: askForCodeHelp,
        disabled: isLoading
      }, 'Review my current HTML/CSS/JS code and suggest improvements')
    )
  );
};

const AIChatContainer = () => {
  return React.createElement(AIChat, {});
};

const root = ReactDOM.createRoot(document.getElementById('ai-chat-root'));
root.render(React.createElement(AIChatContainer, {}));

// Code Editor Functionality
const previewFrame = document.getElementById('previewFrame');
const runBtn = document.getElementById('runBtn');
const refreshBtn = document.getElementById('refreshBtn');
const saveBtn = document.getElementById('saveBtn');
const loadBtn = document.getElementById('loadBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const aiHelpBtn = document.getElementById('aiHelpBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusText = document.getElementById('statusText');
const aiStatus = document.getElementById('aiStatus');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const editorTabs = document.querySelectorAll('.editor-tab');
const editorGroups = document.querySelectorAll('.editor-group');

// Default code examples
const defaultHTML = `
<div class="container">
  <h1>Welcome to Legacy Learning Trail</h1>
  <p>This is a revolutionary code editor that lets you write HTML, CSS, and JS with real-time preview and AI assistance.</p>
  <button id="demoBtn">Click Me!</button>
  <div id="outputArea"></div>
</div>
`;

const defaultCSS = `body {
  font-family: 'Inter', system-ui, sans-serif;
  line-height: 1.6;
  margin: 0;
  padding: 20px;
  background: #f8fafc;
  color: #1e293b;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

h1 {
  color: #4f46e5;
  margin-bottom: 1rem;
}

p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

button {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(79, 70, 229, 0.4);
}`;

const defaultJS = `
document.getElementById('demoBtn').addEventListener('click', function() {
  const outputArea = document.getElementById('outputArea');
  const messages = [
    "Hello from Legacy Learning Trail!",
    "You're using an amazing code editor!",
    "This is real-time HTML/CSS/JS execution!",
    "Try editing the code and see what happens!",
    "The future of coding is here!"
  ];
  
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  
  outputArea.innerHTML = \`
    <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 1rem; border-radius: 8px; margin-top: 1rem;">
      <strong>Success!</strong> \${randomMessage}
    </div>
  \`;
});
`;

// Monaco Editor Setup
require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' } });

require(['vs/editor/editor.main'], () => {
  window.htmlEditor = monaco.editor.create(document.getElementById('html-editor-container'), {
    value: '',
    language: 'html',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 14,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    folding: true,
    suggest: { showWords: true },
    snippetSuggestions: 'top',
    fontFamily: 'Fira Code, monospace',
    lineNumbers: 'on',
    roundedSelection: false,
    padding: { top: 16 }
  });

  window.cssEditor = monaco.editor.create(document.getElementById('css-editor-container'), {
    value: '',
    language: 'css',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 14,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    folding: true,
    suggest: { showWords: true },
    snippetSuggestions: 'top',
    fontFamily: 'Fira Code, monospace',
    lineNumbers: 'on',
    roundedSelection: false,
    padding: { top: 16 }
  });

  window.jsEditor = monaco.editor.create(document.getElementById('js-editor-container'), {
    value: '',
    language: 'javascript',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 14,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    folding: true,
    suggest: { showWords: true },
    snippetSuggestions: 'top',
    fontFamily: 'Fira Code, monospace',
    lineNumbers: 'on',
    roundedSelection: false,
    padding: { top: 16 }
  });

  const savedHTML = localStorage.getItem('legacyLearningHTML');
  const savedCSS = localStorage.getItem('legacyLearningCSS');
  const savedJS = localStorage.getItem('legacyLearningJS');

  window.htmlEditor.setValue(savedHTML || defaultHTML);
  window.cssEditor.setValue(savedCSS || defaultCSS);
  window.jsEditor.setValue(savedJS || defaultJS);

  updateEditorInfo(window.htmlEditor, 'html-editor');
  updateEditorInfo(window.cssEditor, 'css-editor');
  updateEditorInfo(window.jsEditor, 'js-editor');
  updateCodePreview();

  let typingTimer;
  const editors = [
    { editor: window.htmlEditor, groupId: 'html-editor' },
    { editor: window.cssEditor, groupId: 'css-editor' },
    { editor: window.jsEditor, groupId: 'js-editor' }
  ];

  editors.forEach(({ editor, groupId }) => {
    editor.onDidChangeModelContent(() => {
      updateEditorInfo(editor, groupId);
      clearTimeout(typingTimer);
      typingTimer = setTimeout(updateCodePreview, 500); // Faster auto-update
    });
  });
});

// Panel Resizer
let isResizing = false;
const splitter = document.querySelector('.splitter');
const codePanel = document.querySelector('.code-panel');
const editorBody = document.querySelector('.editor-body');

splitter.addEventListener('mousedown', (e) => {
  isResizing = true;
  document.body.style.cursor = 'col-resize';
  e.preventDefault();
});

document.addEventListener('mousemove', (e) => {
  if (!isResizing) return;
  const rect = editorBody.getBoundingClientRect();
  const newWidth = Math.max(300, Math.min(rect.width - 300, e.clientX - rect.left));
  codePanel.style.flex = `0 0 ${newWidth}px`;
});

document.addEventListener('mouseup', () => {
  if (isResizing) {
    isResizing = false;
    document.body.style.cursor = 'default';
  }
});

// Update code preview
function updateCodePreview() {
  if (!window.htmlEditor || !window.cssEditor || !window.jsEditor) return;

  statusText.textContent = "Updating preview...";
  statusText.style.color = "#f59e0b";
  
  try {
    const html = window.htmlEditor.getValue();
    const css = window.cssEditor.getValue();
    const js = window.jsEditor.getValue();
    
    const src = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Preview</title>
        <style>${css}</style>
      </head>
      <body>
        ${html}
        <script>${js}</script>
      </body>
      </html>
    `;
    
    previewFrame.srcdoc = src;
    
    setTimeout(() => {
      statusText.textContent = "Ready";
      statusText.style.color = "#10b981";
      showToast("Preview updated successfully!");
    }, 300);
  } catch (error) {
    statusText.textContent = "Error in code";
    statusText.style.color = "#ef4444";
    showToast("Error updating preview: " + error.message, "error");
  }
}

// Show toast notification
function showToast(message, type = "success") {
  toastMessage.textContent = message;
  
  if (type === "error") {
    toast.style.background = "#ef4444";
    toast.innerHTML = `<i class="fas fa-exclamation-circle"></i> <span id="toastMessage">${message}</span>`;
  } else {
    toast.style.background = "#10b981";
    toast.innerHTML = `<i class="fas fa-check-circle"></i> <span id="toastMessage">${message}</span>`;
  }
  
  toast.classList.add("show");
  
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Save code to localStorage
function saveCode() {
  if (!window.htmlEditor || !window.cssEditor || !window.jsEditor) return;

  localStorage.setItem('legacyLearningHTML', window.htmlEditor.getValue());
  localStorage.setItem('legacyLearningCSS', window.cssEditor.getValue());
  localStorage.setItem('legacyLearningJS', window.jsEditor.getValue());
  showToast("Code saved successfully!");
}

// Load code from localStorage
function loadCode() {
  if (!window.htmlEditor || !window.cssEditor || !window.jsEditor) return;

  const savedHTML = localStorage.getItem('legacyLearningHTML');
  const savedCSS = localStorage.getItem('legacyLearningCSS');
  const savedJS = localStorage.getItem('legacyLearningJS');
  
  if (savedHTML) window.htmlEditor.setValue(savedHTML);
  if (savedCSS) window.cssEditor.setValue(savedCSS);
  if (savedJS) window.jsEditor.setValue(savedJS);
  
  updateEditorInfo(window.htmlEditor, 'html-editor');
  updateEditorInfo(window.cssEditor, 'css-editor');
  updateEditorInfo(window.jsEditor, 'js-editor');
  updateCodePreview();
  showToast("Code loaded successfully!");
}

// Toggle fullscreen for preview
function toggleFullscreen() {
  const previewPanel = document.querySelector('.preview-panel');
  if (!document.fullscreenElement) {
    previewPanel.requestFullscreen().catch(err => {
      showToast(`Error attempting to enable fullscreen: ${err.message}`, "error");
    });
    fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i> Exit Fullscreen';
  } else {
    document.exitFullscreen();
    fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> Fullscreen';
  }
}

// Download code files
function downloadCode() {
  if (!window.htmlEditor || !window.cssEditor || !window.jsEditor) return;

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Project</title>
  <style>
    ${window.cssEditor.getValue()}
  </style>
</head>
<body>
  ${window.htmlEditor.getValue()}
  <script>
    ${window.jsEditor.getValue()}
  </script>
</body>
</html>`;
  
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'project.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast("Project downloaded successfully!");
}

// Switch to AI tab for help
function showAIHelp() {
  switchTab('ai');
  showToast("AI Assistant is ready to help!");
}

// Switch editor tabs
function switchTab(tabName) {
  editorTabs.forEach(tab => {
    tab.classList.toggle("active", tab.dataset.tab === tabName);
  });
  
  editorGroups.forEach(group => {
    group.classList.toggle("active", group.id === `${tabName}-editor`);
  });

  // Trigger layout update for Monaco
  setTimeout(() => {
    if (window.htmlEditor) window.htmlEditor.layout();
    if (window.cssEditor) window.cssEditor.layout();
    if (window.jsEditor) window.jsEditor.layout();
  }, 100);
}

// Update line and character counts
function updateEditorInfo(editor, groupId) {
  if (!editor) return;
  const model = editor.getModel();
  if (!model) return;
  const lines = model.getLineCount();
  const chars = model.getValueLength();
  
  const group = document.getElementById(groupId);
  group.querySelector('.line-count').textContent = `Lines: ${lines}`;
  group.querySelector('.char-count').textContent = `Chars: ${chars}`;
}

// Event Listeners
runBtn.addEventListener('click', updateCodePreview);
refreshBtn.addEventListener('click', updateCodePreview);
saveBtn.addEventListener('click', saveCode);
loadBtn.addEventListener('click', loadCode);
fullscreenBtn.addEventListener('click', toggleFullscreen);
aiHelpBtn.addEventListener('click', showAIHelp);
downloadBtn.addEventListener('click', downloadCode);

editorTabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) {
    fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> Fullscreen';
  }
});

function updateAIStatus(status) {
  aiStatus.textContent = `AI: ${status}`;
}

window.updateCodePreview = updateCodePreview;
window.showToast = showToast;
window.updateAIStatus = updateAIStatus;

// Handle window resize for Monaco
window.addEventListener('resize', () => {
  if (window.htmlEditor) window.htmlEditor.layout();
  if (window.cssEditor) window.cssEditor.layout();
  if (window.jsEditor) window.jsEditor.layout();
});