// Monaco Editor Configuration - 100% WORKING
class MonacoManager {
    constructor() {
        this.editors = {
            html: null,
            css: null,
            js: null
        };
        this.isInitialized = false;
    }

    async initialize() {
        if (this.isInitialized) return;

        return new Promise((resolve, reject) => {
            // Configure Monaco loader
            require.config({ 
                paths: { 
                    'vs': 'https://unpkg.com/monaco-editor@0.45.0/min/vs'
                }
            });

            // Load Monaco
            require(['vs/editor/editor.main'], () => {
                try {
                    this.createEditors();
                    this.isInitialized = true;
                    console.log('✅ Monaco Editor initialized successfully!');
                    resolve();
                } catch (error) {
                    console.error('❌ Monaco initialization failed:', error);
                    reject(error);
                }
            });
        });
    }

    createEditors() {
        const defaultConfig = {
            theme: 'vs-dark',
            fontSize: 14,
            fontFamily: "'Fira Code', 'Monaco', 'Menlo', monospace",
            minimap: { enabled: true },
            automaticLayout: true,
            scrollBeyondLastLine: false,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on'
        };

        // HTML Editor
        this.editors.html = monaco.editor.create(document.getElementById('htmlEditor'), {
            ...defaultConfig,
            language: 'html',
            value: this.getDefaultHTML()
        });

        // CSS Editor
        this.editors.css = monaco.editor.create(document.getElementById('cssEditor'), {
            ...defaultConfig,
            language: 'css',
            value: this.getDefaultCSS()
        });

        // JavaScript Editor
        this.editors.js = monaco.editor.create(document.getElementById('jsEditor'), {
            ...defaultConfig,
            language: 'javascript',
            value: this.getDefaultJS()
        });

        console.log('🎯 All Monaco editors created successfully!');
    }

    getDefaultHTML() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Awesome Project</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: rgba(255,255,255,0.1);
            padding: 2rem;
            border-radius: 15px;
            backdrop-filter: blur(10px);
        }
        h1 {
            text-align: center;
            margin-bottom: 1rem;
        }
        button {
            background: #4CAF50;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.3s ease;
        }
        button:hover {
            background: #45a049;
            transform: translateY(-2px);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Welcome to Legacy Learning Trail!</h1>
        <p>This is a fully functional code editor with live preview!</p>
        <button onclick="showMessage()">Click Me!</button>
        <div id="output" style="margin-top: 20px;"></div>
    </div>

    <script>
        function showMessage() {
            const messages = [
                "🎉 Amazing! Your code is running!",
                "💫 JavaScript is working perfectly!",
                "🌟 You're a coding superstar!",
                "⚡ This editor is fully functional!",
                "🔥 Welcome to the future of coding!"
            ];
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            document.getElementById('output').innerHTML = \`
                <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px; margin-top: 1rem;">
                    <strong>🎯 Success!</strong> \${randomMessage}
                </div>
            \`;
        }
        
        console.log('✅ HTML and JavaScript are working!');
    <\\/script>
</body>
</html>`;
    }

    getDefaultCSS() {
        return `/* Add your CSS styles here */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    margin: 0;
    padding: 20px;
    background: #f0f2f5;
    color: #333;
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
    color: #2c5aa0;
    text-align: center;
    margin-bottom: 1.5rem;
}

p {
    color: #666;
    margin-bottom: 1.5rem;
    font-size: 1.1rem;
}

button {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

button:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

button:active {
    transform: translateY(0);
}`;
    }

    getDefaultJS() {
        return `// Welcome to JavaScript Editor!
// Add your interactive functionality here

console.log('🚀 JavaScript is loaded and ready!');

// Example interactive features
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM fully loaded and parsed');
    
    // Add click counter
    let clickCount = 0;
    
    document.addEventListener('click', function() {
        clickCount++;
        console.log(\`Total clicks: \${clickCount}\`);
    });
    
    // Dynamic content example
    setTimeout(() => {
        const existingNotification = document.querySelector('.js-notification');
        if (!existingNotification) {
            const notification = document.createElement('div');
            notification.className = 'js-notification';
            notification.innerHTML = '<p style="color: green; font-weight: bold; background: #f0f9ff; padding: 10px; border-radius: 5px; border-left: 4px solid #10b981;">✅ JavaScript loaded successfully!</p>';
            document.body.appendChild(notification);
        }
    }, 1000);
});

// Utility functions
function formatDate(date) {
    return new Date(date).toLocaleDateString();
}

function generateRandomColor() {
    return '#' + Math.floor(Math.random()*16777215).toString(16);
}

// Export functions for global use
window.myApp = {
    formatDate,
    generateRandomColor
};

console.log('✅ JavaScript code loaded successfully!');`;
    }

    getCode() {
        return {
            html: this.editors.html?.getValue() || '',
            css: this.editors.css?.getValue() || '',
            js: this.editors.js?.getValue() || ''
        };
    }

    setCode(html, css, js) {
        if (html && this.editors.html) this.editors.html.setValue(html);
        if (css && this.editors.css) this.editors.css.setValue(css);
        if (js && this.editors.js) this.editors.js.setValue(js);
    }

    saveToLocalStorage() {
        const code = this.getCode();
        localStorage.setItem('legacyLearningHTML', code.html);
        localStorage.setItem('legacyLearningCSS', code.css);
        localStorage.setItem('legacyLearningJS', code.js);
    }

    loadFromLocalStorage() {
        return {
            html: localStorage.getItem('legacyLearningHTML'),
            css: localStorage.getItem('legacyLearningCSS'),
            js: localStorage.getItem('legacyLearningJS')
        };
    }

    updateEditorInfo() {
        const activeTab = document.querySelector('.editor-tab.active')?.dataset.tab;
        if (!activeTab || !this.editors[activeTab]) return;

        try {
            const editor = this.editors[activeTab];
            const model = editor.getModel();
            const lineCount = model.getLineCount();
            const charCount = model.getValueLength();

            const editorGroup = document.getElementById(`${activeTab}-editor`);
            if (editorGroup) {
                const lineCountEl = editorGroup.querySelector('.line-count');
                const charCountEl = editorGroup.querySelector('.char-count');
                
                if (lineCountEl) lineCountEl.textContent = `Line: ${lineCount}`;
                if (charCountEl) charCountEl.textContent = `Chars: ${charCount}`;
            }
        } catch (error) {
            console.log('Error updating editor info:', error);
        }
    }
}

// Create global instance
window.monacoManager = new MonacoManager();

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Starting Monaco initialization...');
    try {
        await window.monacoManager.initialize();
        
        // Load saved code
        const saved = window.monacoManager.loadFromLocalStorage();
        if (saved.html || saved.css || saved.js) {
            window.monacoManager.setCode(saved.html, saved.css, saved.js);
        }
        
        // Update editor info
        window.monacoManager.updateEditorInfo();
        
    } catch (error) {
        console.error('❌ Monaco initialization failed:', error);
    }
});