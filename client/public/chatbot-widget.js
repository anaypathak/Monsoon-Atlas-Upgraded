(function(){
  if (document.getElementById('monsoon-assistant-wrap')) return;

  const style = document.createElement('style');
  style.textContent = `
    #monsoon-assistant-wrap { position: fixed; bottom: 20px; right: 20px; z-index: 9999; font-family: Inter, system-ui, sans-serif; }
    .monsoon-assistant-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 14px 16px; border-radius: 9999px; background: linear-gradient(135deg,#2563eb,#10b981); color: white; font-weight: 700; border: none; cursor: pointer; box-shadow: 0 18px 45px rgba(15,23,42,0.2); transition: transform .2s ease, box-shadow .2s ease; }
    .monsoon-assistant-button:hover { transform: translateY(-1px); box-shadow: 0 22px 55px rgba(15,23,42,0.28); }
    .monsoon-assistant-panel { position: fixed; bottom: 90px; right: 20px; width: min(360px, calc(100vw - 32px)); max-height: 560px; display: none; flex-direction: column; background: #ffffff; border: 1px solid rgba(148,163,184,0.24); border-radius: 24px; box-shadow: 0 30px 90px rgba(15,23,42,0.18); overflow: hidden; }
    .monsoon-assistant-panel.open { display: flex; }
    .monsoon-assistant-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px; background: #0f172a; color: #fff; }
    .monsoon-assistant-title { font-size: 0.95rem; line-height: 1.2; font-weight: 700; }
    .monsoon-assistant-close { width: 32px; height: 32px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.22); background: rgba(255,255,255,0.08); color: #ffffff; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .monsoon-assistant-messages { flex: 1; padding: 12px; overflow-y: auto; background: #f8fafc; }
    .monsoon-assistant-message { margin-bottom: 12px; padding: 12px 14px; border-radius: 18px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
    .monsoon-assistant-message.user { align-self: flex-end; background: #2563eb; color: #fff; border-bottom-right-radius: 6px; }
    .monsoon-assistant-message.assistant { align-self: flex-start; background: #e2e8f0; color: #0f172a; border-bottom-left-radius: 6px; }
    .monsoon-assistant-input-row { display: flex; gap: 10px; padding: 14px 16px; background: #ffffff; border-top: 1px solid rgba(148,163,184,0.16); }
    .monsoon-assistant-input { flex: 1; min-height: 40px; padding: 10px 12px; border-radius: 14px; border: 1px solid rgba(148,163,184,0.32); outline: none; font-size: 0.95rem; color: #0f172a; resize: none; }
    .monsoon-assistant-send { flex-shrink: 0; min-width: 72px; border-radius: 14px; border: none; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; }
    .monsoon-assistant-status { padding: 0 16px 12px; color: #475569; font-size: 0.85rem; }
  `;
  document.head.appendChild(style);

  const wrapper = document.createElement('div');
  wrapper.id = 'monsoon-assistant-wrap';
  wrapper.innerHTML = `
    <button class="monsoon-assistant-button" type="button">
      <span>Monsoon Assistant</span>
    </button>
    <div class="monsoon-assistant-panel" role="dialog" aria-label="Monsoon Assistant chat">
      <div class="monsoon-assistant-header">
        <div>
          <div class="monsoon-assistant-title">Monsoon Assistant</div>
          <div style="font-size:0.78rem;color:rgba(255,255,255,0.78);margin-top:4px;">Ask about the chart, trend, and model data.</div>
        </div>
        <button class="monsoon-assistant-close" type="button">×</button>
      </div>
      <div class="monsoon-assistant-messages"></div>
      <div class="monsoon-assistant-status">I can use the current chart context and data to answer your question.</div>
      <div class="monsoon-assistant-input-row">
        <textarea class="monsoon-assistant-input" placeholder="Ask Monsoon Assistant..." rows="1"></textarea>
        <button class="monsoon-assistant-send" type="button">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrapper);

  const button = wrapper.querySelector('.monsoon-assistant-button');
  const panel = wrapper.querySelector('.monsoon-assistant-panel');
  const closeBtn = wrapper.querySelector('.monsoon-assistant-close');
  const messages = wrapper.querySelector('.monsoon-assistant-messages');
  const input = wrapper.querySelector('.monsoon-assistant-input');
  const sendBtn = wrapper.querySelector('.monsoon-assistant-send');
  const status = wrapper.querySelector('.monsoon-assistant-status');

  function scrollMessages() {
    messages.scrollTop = messages.scrollHeight;
  }

  function appendMessage(role, text) {
    const msg = document.createElement('div');
    msg.className = `monsoon-assistant-message ${role}`;
    msg.textContent = text;
    messages.appendChild(msg);
    scrollMessages();
  }

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function getPageContext() {
    if (typeof window.getMonsoonPageContext === 'function') {
      return window.getMonsoonPageContext();
    }
    if (window.currentPageContext) {
      return window.currentPageContext;
    }
    return { page: 'unknown', whatSeeing: '', whyMatters: '' };
  }

  async function sendQuery() {
    const prompt = input.value.trim();
    if (!prompt) return;

    appendMessage('user', prompt);
    input.value = '';
    setStatus('Connecting to Monsoon Assistant...');

    const payload = {
      context: getPageContext(),
      message: prompt
    };

    try {
      const response = await fetch('/api/chat_assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Chat assistant request failed');
      }
      const data = await response.json();
      const reply = data.reply || data.text || 'Sorry, I could not answer that right now.';
      appendMessage('assistant', reply);
      setStatus('Answered using current chart data.');
    } catch (err) {
      appendMessage('assistant', 'Sorry, I could not reach the Monsoon Assistant. Try again in a moment.');
      setStatus('Unable to connect to the assistant.');
      console.error('Monsoon Assistant error:', err);
    }
  }

  button.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      setStatus('Ready to answer questions about the current chart.');
      if (!messages.children.length) {
        appendMessage('assistant', 'Hi! I am Monsoon Assistant. Ask me about the current chart, trend, or model data.');
      }
      input.focus();
    }
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
  });

  sendBtn.addEventListener('click', sendQuery);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendQuery();
    }
  });
})();