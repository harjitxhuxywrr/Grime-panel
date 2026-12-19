// =========================================
// Grime Ka Panel — Instagram Engine v6 (JS)
// =========================================

// State
const state = {
  dispatched: 0,
  revivals: 0,
  sockets: 10,
  isRunning: false,
  timer: null,
  accounts: [
    {
      id: Date.now(),
      handle: '@grime_demo_bot',
      sent: 0,
      revivals: 0,
    },
  ],
};

// DOM Helpers (HTML ke IDs se match kar lein)
const $ = (id) => document.getElementById(id);

const els = {
  dispatched: $('stat-dispatched'),
  accounts: $('stat-accounts'),
  revivals: $('stat-revivals'),
  sockets: $('stat-sockets'),
  sessionInput: $('session-input'),
  addSessionBtn: $('add-session-btn'),
  sessionsList: $('sessions-list'),
  proxyPool: $('proxy-pool'),
  messageInput: $('message-input'),
  delayInput: $('delay-input'),
  socketsInput: $('sockets-input'),
  startBtn: $('start-btn'),
  stopBtn: $('stop-btn'),
  statusBadge: $('engine-status'),
  logBox: $('log-box'),
};

// UI Update Functions
function renderStats() {
  if (els.dispatched) els.dispatched.textContent = state.dispatched;
  if (els.accounts) els.accounts.textContent = state.accounts.length;
  if (els.revivals) els.revivals.textContent = state.revivals;
  if (els.sockets) els.sockets.textContent = state.sockets;
}

function renderSessions() {
  if (!els.sessionsList) return;
  els.sessionsList.innerHTML = '';

  if (state.accounts.length === 0) {
    els.sessionsList.innerHTML =
      '<div style="color:#64748b;font-size:12px;text-align:center;padding:12px;">No active sessions added.</div>';
    return;
  }

  state.accounts.forEach((acc) => {
    const row = document.createElement('div');
    row.className = 'session-item';
    row.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#0c1015;border:1px solid #232c36;border-radius:8px;margin-top:8px;';

    row.innerHTML = `
      <div>
        <div style="color:#60a5fa;font-weight:600;font-size:13px;">${acc.handle}</div>
        <div style="color:#64748b;font-size:11px;margin-top:2px;">${acc.sent} sent · ${acc.revivals} revivals</div>
      </div>
      <button data-id="${acc.id}" class="remove-session-btn" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
    `;

    row.querySelector('.remove-session-btn').addEventListener('click', () => {
      removeSession(acc.id);
    });

    els.sessionsList.appendChild(row);
  });
}

function addLog(message, type = 'info') {
  if (!els.logBox) return;
  const time = new Date().toLocaleTimeString();
  const colors = {
    info: '#94a3b8',
    success: '#22c55e',
    warn: '#f59e0b',
    error: '#ef4444',
  };
  const line = document.createElement('div');
  line.style.cssText = `color:${colors[type] || '#94a3b8'};font-size:12px;font-family:monospace;margin-bottom:4px;`;
  line.textContent = `[${time}] ${message}`;
  els.logBox.prepend(line);
}

// Session Management
function addSession() {
  if (!els.sessionInput) return;
  const raw = els.sessionInput.value.trim();
  if (!raw) {
    addLog('Please paste a session ID or @handle first.', 'warn');
    return;
  }

  // Agar handle @ se start na ho toh short label bana lein
  const handle = raw.startsWith('@')
    ? raw
    : `@ig_${raw.slice(0, 10).replace(/[^a-zA-Z0-9_]/g, '')}`;

  state.accounts.push({
    id: Date.now() + Math.floor(Math.random() * 1000),
    handle,
    sent: 0,
    revivals: 0,
  });

  els.sessionInput.value = '';
  renderStats();
  renderSessions();
  addLog(`Session added: ${handle}`, 'success');
}

function removeSession(id) {
  const target = state.accounts.find((a) => a.id === id);
  state.accounts = state.accounts.filter((a) => a.id !== id);
  renderStats();
  renderSessions();
  if (target) addLog(`Session removed: ${target.handle}`, 'warn');
}

// Engine Control (Local Simulation)
function startEngine() {
  if (state.isRunning) return;
  if (state.accounts.length === 0) {
    addLog('Add at least 1 session before starting the engine.', 'error');
    return;
  }

  const msg = els.messageInput?.value.trim() || 'Hello from Grime Ka Panel!';
  const delaySec = Math.max(1, Number(els.delayInput?.value) || 2);
  const socketsVal = Math.max(1, Number(els.socketsInput?.value) || 10);

  const proxies = (els.proxyPool?.value || '')
    .split(/[\n,]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  state.sockets = socketsVal;
  state.isRunning = true;
  renderStats();

  if (els.startBtn) els.startBtn.disabled = true;
  if (els.stopBtn) els.stopBtn.disabled = false;
  if (els.statusBadge) {
    els.statusBadge.textContent = 'RUNNING';
    els.statusBadge.style.color = '#22c55e';
  }

  addLog(
    `Engine started | Sockets: ${state.sockets} | Delay: ${delaySec}s | Proxies: ${proxies.length}`,
    'info'
  );

  let idx = 0;
  state.timer = setInterval(() => {
    if (!state.isRunning || state.accounts.length === 0) {
      stopEngine();
      return;
    }

    const acc = state.accounts[idx % state.accounts.length];
    idx++;

    // Local demo dispatch
    acc.sent += 1;
    state.dispatched += 1;

    // 10% chance simulated revival log
    if (Math.random() < 0.1) {
      acc.revivals += 1;
      state.revivals += 1;
      addLog(`[REVIVAL] ${acc.handle} socket refreshed.`, 'warn');
    }

    const proxyNote = proxies.length ? ` via ${proxies[idx % proxies.length]}` : '';
    addLog(`[DISPATCHED] ${acc.handle}${proxyNote} -> "${msg.slice(0, 32)}${msg.length > 32 ? '...' : ''}"`, 'success');

    renderStats();
    renderSessions();
  }, delaySec * 1000);
}

function stopEngine() {
  state.isRunning = false;
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }

  if (els.startBtn) els.startBtn.disabled = false;
  if (els.stopBtn) els.stopBtn.disabled = true;
  if (els.statusBadge) {
    els.statusBadge.textContent = 'IDLE';
    els.statusBadge.style.color = '#94a3b8';
  }

  addLog('Engine stopped.', 'info');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderSessions();

  if (els.addSessionBtn) els.addSessionBtn.addEventListener('click', addSession);
  if (els.sessionInput) {
    els.sessionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addSession();
    });
  }
  if (els.startBtn) els.startBtn.addEventListener('click', startEngine);
  if (els.stopBtn) els.stopBtn.addEventListener('click', stopEngine);
  if (els.socketsInput) {
    els.socketsInput.addEventListener('input', () => {
      state.sockets = Math.max(1, Number(els.socketsInput.value) || 1);
      renderStats();
    });
  }

  addLog('Grime Ka Panel v6 initialized (Simulation Mode).', 'info');
});
