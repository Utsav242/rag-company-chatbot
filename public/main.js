const messagesEl = document.getElementById("messages");
const form = document.getElementById("chat-form");
const input = document.getElementById("question");
const sendBtn = document.getElementById("send-btn");

let isFirstMessage = true;

function clearWelcomeMessage() {
  if (isFirstMessage) {
    const welcome = messagesEl.querySelector('.welcome-message');
    if (welcome) {
      welcome.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => welcome.remove(), 300);
    }
    isFirstMessage = false;
  }
}

function appendMessage(role, text, sources = []) {
  clearWelcomeMessage();
  
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${role}`;
  
  if (role === 'assistant') {
    const wrapperDiv = document.createElement("div");
    wrapperDiv.className = "message-wrapper";
    
    const contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    
    // Remove markdown formatting (**, *, -, etc.) and preserve line breaks
    const cleanText = text
      .replace(/\*\*(.+?)\*\*/g, '$1')  // Remove bold **text**
      .replace(/\*(.+?)\*/g, '$1')      // Remove italic *text*
      .replace(/^- /gm, '• ')           // Convert - to bullets
      .trim();
    
    contentDiv.textContent = cleanText;
    
    wrapperDiv.appendChild(contentDiv);
    
    // Add sources if available
    if (sources && sources.length > 0) {
      const sourcesDiv = document.createElement("div");
      sourcesDiv.className = "sources";
      
      const sourcesTitle = document.createElement("div");
      sourcesTitle.className = "sources-title";
      sourcesTitle.innerHTML = '📚 Sources';
      sourcesDiv.appendChild(sourcesTitle);
      
      sources.forEach(source => {
        const sourceItem = document.createElement("div");
        sourceItem.className = "source-item";
        sourceItem.textContent = source;
        sourcesDiv.appendChild(sourceItem);
      });
      
      wrapperDiv.appendChild(sourcesDiv);
    }
    
    messageDiv.appendChild(wrapperDiv);
  } else {
    const contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    contentDiv.textContent = text;
    messageDiv.appendChild(contentDiv);
  }
  
  messagesEl.appendChild(messageDiv);
  
  // Scroll to bottom
  const chatContainer = document.getElementById("chat-container");
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function appendLoadingMessage() {
  clearWelcomeMessage();
  
  const messageDiv = document.createElement("div");
  messageDiv.className = "message assistant loading-message";
  messageDiv.innerHTML = `
    <div class="message-wrapper">
      <div class="message-content">
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  `;
  messagesEl.appendChild(messageDiv);
  
  const chatContainer = document.getElementById("chat-container");
  chatContainer.scrollTop = chatContainer.scrollHeight;
  
  return messageDiv;
}

function removeLoadingMessage() {
  const loadingMsg = messagesEl.querySelector('.loading-message');
  if (loadingMsg) {
    loadingMsg.remove();
  }
}

async function sendQuestion(question) {
  if (!question || !question.trim()) return;
  
  appendMessage("user", question);
  input.value = "";
  sendBtn.disabled = true;
  
  const loadingMsg = appendLoadingMessage();
  
  try {
    const resp = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await resp.json();
    
    removeLoadingMessage();
    
    if (resp.ok) {
      // Extract sources from the answer if present
      const sources = data.sources || ["Company Guidelines Document"];
      appendMessage("assistant", data.answer || "(no answer)", sources);
    } else {
      appendMessage("assistant", data.error || "An error occurred", []);
    }
  } catch (err) {
    removeLoadingMessage();
    appendMessage("assistant", `Error: ${String(err)}`, []);
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  sendQuestion(question);
});

// Handle example question buttons
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('example-btn')) {
    const question = e.target.getAttribute('data-question');
    if (question) {
      input.value = question;
      sendQuestion(question);
    }
  }
});

// Auto-focus input on load
input.focus();
