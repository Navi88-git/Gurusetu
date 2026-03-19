// GuruSetu Mentee Dashboard — fully wired, state-managed via GS

// GS (state.js) must be loaded before this file

// ── INIT ─────────────────────────────────────────────────────────────────────
const goal    = GS.goal    || 'Your Career Goal';
const roadmap = GS.roadmap;
const mentor  = GS.selectedMentor;
let   progress = GS.progress; // mutable ref — refresh via GS.progress

// If no goal or roadmap, redirect user gracefully
if (!GS.goal || !GS.roadmap) {
  const dashGoalEl = document.getElementById('dashGoal');
  if (dashGoalEl) dashGoalEl.innerHTML = `No track started yet. <a href="mentee.html" style="color:var(--primary-l)">Start your journey →</a>`;
}

// Title
const dashTitleEl = document.getElementById('dashTitle');
if (dashTitleEl) dashTitleEl.textContent = mentor ? `Hey, welcome back!` : 'Your Dashboard';

const dashGoalEl = document.getElementById('dashGoal');
if (dashGoalEl) dashGoalEl.textContent = goal.length > 85 ? goal.slice(0, 85) + '…' : goal;

// Update user name display
const userNameEl = document.getElementById('userName');
if (userNameEl) userNameEl.textContent = 'Mentee';

// ── MENTOR SIDEBAR ────────────────────────────────────────────────────────────
const sidebarMentorEl = document.getElementById('sidebarMentor');
if (sidebarMentorEl) {
  if (mentor) {
    sidebarMentorEl.innerHTML = `
      <div class="sidebar-mentor-inner">
        <img src="${mentor.avatar}" alt="${mentor.name}" onerror="this.src='https://i.pravatar.cc/150?img=12'">
        <div><h5>${mentor.name}</h5><p>${mentor.title}</p></div>
      </div>
      <button class="sidebar-mentor-btn" id="askMentorSideBtn">💬 Ask a Question</button>
      <button class="sidebar-book-btn" id="bookMentorSideBtn">📅 Book Session</button>
    `;
    document.getElementById('askMentorSideBtn')?.addEventListener('click', focusAIChat);
    document.getElementById('bookMentorSideBtn')?.addEventListener('click', () => {
      if (window.openBookingModal) openBookingModal(mentor);
      else showToast('Booking is loading, try again in a moment', 'warn');
    });
  } else {
    sidebarMentorEl.innerHTML = `<div class="sidebar-mentor-loading">No mentor matched yet.<br><a href="mentee.html" style="color:var(--primary-l)">Find a mentor →</a></div>`;
  }
}

// ── PROGRESS RING ─────────────────────────────────────────────────────────────
function updateProgressRing() {
  const pct = GS.progressPct;
  const ring = document.getElementById('progressRing');
  const pctLabel = document.getElementById('ringPercent');
  if (ring) {
    const circ = 327;
    const offset = circ - (pct / 100) * circ;
    setTimeout(() => { ring.style.strokeDashoffset = offset; }, 200);
  }
  if (pctLabel) {
    let cur = 0;
    const iv = setInterval(() => {
      cur = Math.min(cur + 2, pct);
      pctLabel.textContent = cur + '%';
      if (cur >= pct) clearInterval(iv);
    }, 25);
  }
  // Quick stats
  const qsTasks  = document.getElementById('qsTasks');
  const qsWeeks  = document.getElementById('qsWeeks');
  const qsStreak = document.getElementById('qsStreak');
  if (qsTasks)  qsTasks.textContent  = GS.completedTasks;
  if (qsWeeks)  qsWeeks.textContent  = `${GS.completedWeeks}/4`;
  if (qsStreak) qsStreak.textContent = `🔥 ${Math.min(GS.completedTasks, 7)}`;
}
updateProgressRing();

// ── WEEK CARDS ────────────────────────────────────────────────────────────────
function renderDashWeeks() {
  const container = document.getElementById('dashWeeks');
  if (!container) return;

  if (!roadmap?.weeks) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--muted)">
        <div style="font-size:2rem;margin-bottom:10px">🗺️</div>
        <p>No roadmap yet. <a href="mentee.html" style="color:var(--primary-l)">Pick a goal first →</a></p>
      </div>`;
    return;
  }

  const prog = GS.progress;
  container.innerHTML = roadmap.weeks.map((w, i) => {
    const weekKeys = w.tasks.map((_, ti) => `${i}-${ti}`);
    const doneTasks = weekKeys.filter(k => prog.includes(k));
    const pct = weekKeys.length ? Math.round((doneTasks.length / weekKeys.length) * 100) : 0;
    const isDone = pct === 100;
    const isActive = !isDone && (i === 0 || checkPrevDone(i, prog));

    return `
      <div class="dash-week-card ${isDone ? 'done' : isActive ? 'active' : ''}" onclick="openWeekModal(${i})" style="cursor:pointer;animation-delay:${i*80}ms">
        <div class="dw-label${isDone ? ' done-label' : ''}">
          ${isDone ? '✅ Week ' + w.week + ' Done' : (isActive ? '▶ Week ' + w.week : '🔒 Week ' + w.week)}
        </div>
        <div class="dw-title">${w.title}</div>
        <div class="dw-progress"><div class="dw-progress-fill" style="width:${pct}%"></div></div>
        <div class="dw-tasks">${doneTasks.length}/${weekKeys.length} tasks · 🏁 ${w.milestone}</div>
      </div>
    `;
  }).join('');
}

function checkPrevDone(i, prog) {
  if (!roadmap?.weeks || i === 0) return true;
  const prev = roadmap.weeks[i - 1];
  const prevKeys = prev.tasks.map((_, ti) => `${i-1}-${ti}`);
  return prevKeys.every(k => prog.includes(k));
}

renderDashWeeks();

// ── WEEK DETAIL MODAL ─────────────────────────────────────────────────────────
function openWeekModal(weekIdx) {
  if (!roadmap?.weeks) return;
  const week = roadmap.weeks[weekIdx];
  const existing = document.getElementById('weekDetailModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'weekDetailModal';
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);backdrop-filter:blur(18px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeIn 0.2s';

  const prog = GS.progress;
  modal.innerHTML = `
    <div style="background:#0b0b1e;border:1px solid rgba(255,255,255,0.1);border-radius:24px;padding:32px;max-width:500px;width:100%;max-height:88vh;overflow-y:auto;animation:popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)">
      <div style="font-size:0.67rem;font-weight:700;color:#7C6AFF;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:6px">Week ${week.week}</div>
      <h3 style="font-family:Outfit,sans-serif;font-size:1.2rem;font-weight:800;color:#EEEEF5;margin-bottom:10px">${week.title}</h3>
      <div style="font-size:0.75rem;background:rgba(46,216,167,0.08);color:#2ED8A7;border:1px solid rgba(46,216,167,0.2);padding:5px 14px;border-radius:100px;display:inline-block;margin-bottom:20px">🏁 ${week.milestone}</div>
      <div id="modalTaskList" style="display:flex;flex-direction:column;gap:9px;margin-bottom:24px">
        ${week.tasks.map((t, ti) => {
          const key = `${weekIdx}-${ti}`;
          const done = prog.includes(key);
          return `
            <div class="modal-task${done ? ' done' : ''}" data-key="${key}" onclick="toggleModalTask(this)" style="display:flex;align-items:flex-start;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);border-radius:11px;padding:12px 14px;cursor:pointer;transition:all 0.25s">
              <div style="width:20px;height:20px;border-radius:6px;border:2px solid ${done ? '#2ED8A7' : 'rgba(255,255,255,0.18)'};background:${done ? '#2ED8A7' : 'transparent'};display:flex;align-items:center;justify-content:center;font-size:0.65rem;flex-shrink:0;color:${done ? 'white' : 'transparent'};transition:all 0.25s var(--ease-spring)">✓</div>
              <span style="font-size:0.84rem;${done ? 'text-decoration:line-through;opacity:0.45;' : ''}transition:all 0.2s">${t}</span>
            </div>`;
        }).join('')}
      </div>
      <button onclick="closeWeekModal()" style="width:100%;background:#7C6AFF;color:white;border:none;border-radius:13px;padding:14px;font-size:0.9rem;font-weight:800;cursor:pointer;font-family:Outfit,sans-serif;box-shadow:0 10px 28px rgba(124,106,255,0.4);transition:all 0.3s">Done</button>
    </div>
  `;

  modal.addEventListener('click', e => { if (e.target === modal) closeWeekModal(); });
  document.body.appendChild(modal);
}

function toggleModalTask(el) {
  const key = el.dataset.key;
  const newProg = GS.toggleTask(key);
  const isDone = newProg.includes(key);
  el.classList.toggle('done', isDone);
  const check = el.querySelector('div');
  const text  = el.querySelector('span');
  if (check) { check.style.background = isDone ? '#2ED8A7' : 'transparent'; check.style.borderColor = isDone ? '#2ED8A7' : 'rgba(255,255,255,0.18)'; check.style.color = isDone ? 'white' : 'transparent'; }
  if (text)  { text.style.textDecoration = isDone ? 'line-through' : 'none'; text.style.opacity = isDone ? '0.45' : '1'; }
  // Refresh ring and week cards after change
  progress = GS.progress;
  updateProgressRing();
  renderDashWeeks();
}

function closeWeekModal() {
  const m = document.getElementById('weekDetailModal');
  if (m) { m.style.opacity = '0'; setTimeout(() => m.remove(), 200); }
  renderDashWeeks();
  updateProgressRing();
}

window.openWeekModal   = openWeekModal;
window.toggleModalTask = toggleModalTask;
window.closeWeekModal  = closeWeekModal;

// ── SKILLS ────────────────────────────────────────────────────────────────────
function renderSkills() {
  const el = document.getElementById('dashSkills');
  if (!el || !roadmap?.skills) return;
  el.innerHTML = roadmap.skills.map((s, i) => {
    const base = GS.completedTasks;
    const pct = Math.min(10 + i * 12 + base * 4, 95);
    return `
      <div class="skill-row">
        <div class="skill-name"><span>${s}</span><span class="skill-pct">${pct}%</span></div>
        <div class="skill-bar"><div class="skill-bar-fill" style="width:0%" data-target="${pct}"></div></div>
      </div>`;
  }).join('');
  setTimeout(() => {
    el.querySelectorAll('.skill-bar-fill').forEach(bar => {
      bar.style.transition = 'width 1.2s cubic-bezier(0.25,0.46,0.45,0.94)';
      bar.style.width = bar.dataset.target + '%';
    });
  }, 300);
}
renderSkills();

// ── AI CHAT ───────────────────────────────────────────────────────────────────
const aiMessagesEl = document.getElementById('dashAiMessages');
const aiInputEl    = document.getElementById('dashAiInput');
const aiSendEl     = document.getElementById('dashAiSend');
const AI_CTX       = 'dashboard';

// Restore chat history
GS.getChatHistory(AI_CTX).forEach(m => addMsg(m.content, m.role === 'assistant' ? 'bot' : m.role));

function addMsg(text, role) {
  if (!aiMessagesEl) return;
  const div = document.createElement('div');
  div.className = `ai-message ${role}`;
  div.innerHTML = `<div class="ai-bubble">${(text||'').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>')}</div>`;
  aiMessagesEl.appendChild(div);
  aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
}

function addLoading() {
  if (!aiMessagesEl) return null;
  const div = document.createElement('div');
  div.className = 'ai-message bot';
  div.innerHTML = `<div class="ai-bubble loading"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span></div>`;
  aiMessagesEl.appendChild(div);
  aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
  return div;
}

async function sendMsg() {
  const text = aiInputEl?.value?.trim();
  if (!text) return;
  if (aiInputEl) aiInputEl.value = '';

  addMsg(text, 'user');
  GS.pushChatMessage(AI_CTX, 'user', text);
  const loader = addLoading();

  try {
    const history = GS.getChatHistory(AI_CTX);
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal: GS.goal,
        mentor: GS.selectedMentor,
        roadmap: GS.roadmap,
        progress: GS.progress,
        messages: history
      })
    });
    const data = await res.json();
    if (loader) loader.remove();
    const reply = data.reply || 'Something went wrong. Try asking again!';
    addMsg(reply, 'bot');
    GS.pushChatMessage(AI_CTX, 'assistant', reply);
  } catch {
    if (loader) loader.remove();
    addMsg('Connection lost for a moment. Try again?', 'bot');
  }
}

function focusAIChat() {
  if (aiInputEl) {
    aiInputEl.focus();
    aiInputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

aiSendEl && aiSendEl.addEventListener('click', sendMsg);
aiInputEl && aiInputEl.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) sendMsg(); });

// Ask mentor button
document.getElementById('askMentorBtn')?.addEventListener('click', focusAIChat);

// ── SHARE MODAL ───────────────────────────────────────────────────────────────
const shareModal = document.getElementById('shareModal');
const shareBtn   = document.getElementById('shareBtn');
const shareClose = document.getElementById('shareClose');

shareBtn && shareBtn.addEventListener('click', () => {
  if (shareModal) shareModal.classList.remove('hidden');
});
shareClose && shareClose.addEventListener('click', () => {
  if (shareModal) shareModal.classList.add('hidden');
});
shareModal && shareModal.addEventListener('click', e => {
  if (e.target === shareModal) shareModal.classList.add('hidden');
});

const shareLink = 'gurusetu.app/profile/mentee-' + Math.random().toString(36).slice(2, 8);
const shareLinkEl = document.getElementById('shareLink');
if (shareLinkEl) shareLinkEl.textContent = shareLink;

document.getElementById('copyLinkBtn')?.addEventListener('click', () => {
  navigator.clipboard.writeText('https://' + shareLink).then(() => {
    const btn = document.getElementById('copyLinkBtn');
    if (btn) { btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy', 2500); }
  });
});

// LinkedIn / Twitter share
document.querySelector('.share-btn-social.linkedin')?.addEventListener('click', () => {
  const url = encodeURIComponent(`https://${shareLink}`);
  const text = encodeURIComponent(`I'm building real skills on @GuruSetu — ${GS.goal}. Check my progress profile!`);
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
});

document.querySelector('.share-btn-social.twitter')?.addEventListener('click', () => {
  const url = encodeURIComponent(`https://${shareLink}`);
  const text = encodeURIComponent(`Tracking my progress on @GuruSetu — ${GS.goal} 🚀`);
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
});

// ── POW (Proof of Work) ────────────────────────────────────────────────────────
const powPreviewBtn = document.getElementById('powPreviewBtn');
powPreviewBtn && powPreviewBtn.addEventListener('click', () => {
  const pct = GS.progressPct;
  if (pct < 20) {
    showToast('Complete at least 20% of your track to preview your profile', 'warn');
    return;
  }
  window.open('https://' + shareLink, '_blank');
});

// Unlock PoW items based on progress
function updatePoWItems() {
  const pct = GS.progressPct;
  const items = document.querySelectorAll('.pow-item');
  if (items[0] && pct >= 80) items[0].classList.remove('locked');
  if (items[1] && GS.completedWeeks >= 2) items[1].classList.remove('locked');
  if (items[2] && pct >= 100) items[2].classList.remove('locked');
}
updatePoWItems();

// ── TOAST ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  document.querySelectorAll('.gs-toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = `gs-toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.3s'; setTimeout(() => t.remove(), 300); }, 3200);
}
