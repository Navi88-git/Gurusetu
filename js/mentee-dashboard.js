// GuruSetu Mentee Dashboard

const goal = localStorage.getItem('gs_goal') || 'Your Career Goal';
const roadmap = JSON.parse(localStorage.getItem('gs_roadmap') || 'null');
const mentors = JSON.parse(localStorage.getItem('gs_mentors') || '[]');
const progress = JSON.parse(localStorage.getItem('gs_progress') || '[]');

// === INIT ===
document.getElementById('dashGoal').textContent = goal.length > 80 ? goal.slice(0,80)+'...' : goal;

// === MENTOR SIDEBAR ===
const mentor = mentors[0];
const sidebarMentor = document.getElementById('sidebarMentor');
if (mentor && sidebarMentor) {
  sidebarMentor.innerHTML = `
    <div class="sidebar-mentor-inner">
      <img src="${mentor.avatar}" alt="${mentor.name}">
      <div>
        <h5>${mentor.name}</h5>
        <p>${mentor.title}</p>
      </div>
    </div>
    <button class="sidebar-mentor-btn" onclick="askMentorQuestion()">💬 Ask a Question</button>
  `;
}

// === ROADMAP WEEKS ===
function renderDashWeeks() {
  const container = document.getElementById('dashWeeks');
  if (!container) return;

  if (!roadmap || !roadmap.weeks) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--text-muted)">
        <div style="font-size:2rem;margin-bottom:8px">🗺️</div>
        <p>No roadmap found. <a href="mentee.html" style="color:var(--purple-light)">Pick a goal first →</a></p>
      </div>`;
    return;
  }

  container.innerHTML = roadmap.weeks.map((w, i) => {
    const weekTasks = Array.from({ length: w.tasks.length }, (_, ti) => `${i}-${ti}`);
    const doneTasks = weekTasks.filter(key => progress.includes(key));
    const pct = weekTasks.length ? Math.round((doneTasks.length / weekTasks.length) * 100) : 0;
    const isDone = pct === 100;
    const isActive = !isDone && i === 0 || (!isDone && checkPrevDone(i));

    return `
      <div class="dash-week-card ${isDone ? 'done' : isActive ? 'active' : ''}" onclick="openWeekDetail(${i})">
        <div class="dw-label ${isDone ? 'done-label' : ''}">
          ${isDone ? '✅ Week ' + w.week + ' Complete' : 'Week ' + w.week}
        </div>
        <div class="dw-title">${w.title}</div>
        <div class="dw-progress"><div class="dw-progress-fill" style="width:${pct}%"></div></div>
        <div class="dw-tasks">${doneTasks.length}/${weekTasks.length} tasks · 🏁 ${w.milestone}</div>
      </div>
    `;
  }).join('');
}

function checkPrevDone(i) {
  if (i === 0) return true;
  const w = roadmap.weeks[i-1];
  const prev = Array.from({length: w.tasks.length}, (_, ti) => `${i-1}-${ti}`);
  return prev.every(k => progress.includes(k));
}

renderDashWeeks();

// === PROGRESS RING ===
function updateProgress() {
  if (!roadmap || !roadmap.weeks) return;
  const allTasks = roadmap.weeks.flatMap((w,i) => w.tasks.map((_,ti) => `${i}-${ti}`));
  const done = progress.filter(k => allTasks.includes(k));
  const pct = allTasks.length ? Math.round((done.length / allTasks.length) * 100) : 0;

  const ring = document.getElementById('progressRing');
  const pctLabel = document.getElementById('ringPercent');
  if (ring) {
    const circumference = 327;
    const offset = circumference - (pct / 100) * circumference;
    setTimeout(() => { ring.style.strokeDashoffset = offset; }, 200);
  }
  if (pctLabel) {
    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(current + 2, pct);
      pctLabel.textContent = current + '%';
      if (current >= pct) clearInterval(interval);
    }, 30);
  }

  // Update stats
  const qsTasks = document.getElementById('qsTasks');
  const qsWeeks = document.getElementById('qsWeeks');
  if (qsTasks) qsTasks.textContent = done.length;
  if (qsWeeks) {
    const doneWeeks = roadmap.weeks.filter((w,i) => {
      const keys = w.tasks.map((_,ti) => `${i}-${ti}`);
      return keys.every(k => progress.includes(k));
    }).length;
    qsWeeks.textContent = `${doneWeeks}/4`;
  }

  // Streak (demo)
  document.getElementById('qsStreak').textContent = `🔥 ${Math.min(done.length, 7)}`;
}
updateProgress();

// === SKILLS ===
function renderSkills() {
  const el = document.getElementById('dashSkills');
  if (!el || !roadmap || !roadmap.skills) return;
  el.innerHTML = roadmap.skills.map((s, i) => {
    const pct = Math.min(20 + i * 15 + (progress.length * 3), 95);
    return `
      <div class="skill-row">
        <div class="skill-name"><span>${s}</span><span class="skill-pct">${pct}%</span></div>
        <div class="skill-bar"><div class="skill-bar-fill" style="width:0%" data-target="${pct}"></div></div>
      </div>
    `;
  }).join('');
  setTimeout(() => {
    el.querySelectorAll('.skill-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.target + '%';
    });
  }, 300);
}
renderSkills();

// === AI CHAT ===
const aiMessages = document.getElementById('dashAiMessages');
const aiInput = document.getElementById('dashAiInput');
const aiSendBtn = document.getElementById('dashAiSend');

function addMsg(text, role) {
  if (!aiMessages) return;
  const div = document.createElement('div');
  div.className = `ai-message ${role}`;
  div.innerHTML = `<div class="ai-bubble">${text}</div>`;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

function addLoading() {
  const div = document.createElement('div');
  div.className = 'ai-message bot';
  div.innerHTML = `<div class="ai-bubble loading"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span></div>`;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
  return div;
}

async function sendMsg() {
  const text = aiInput.value.trim();
  if (!text) return;
  aiInput.value = '';
  addMsg(text, 'user');
  const loader = addLoading();
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, messages: [{ role: 'user', content: text }] })
    });
    const data = await res.json();
    loader.remove();
    addMsg(data.reply || 'I had trouble with that. Try again!', 'bot');
  } catch(e) {
    loader.remove();
    addMsg('Connection issue. Try again!', 'bot');
  }
}

aiSendBtn && aiSendBtn.addEventListener('click', sendMsg);
aiInput && aiInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendMsg(); });

// === SHARE MODAL ===
document.getElementById('shareBtn') && document.getElementById('shareBtn').addEventListener('click', () => {
  document.getElementById('shareModal').classList.remove('hidden');
});
document.getElementById('shareClose') && document.getElementById('shareClose').addEventListener('click', () => {
  document.getElementById('shareModal').classList.add('hidden');
});
document.getElementById('copyLinkBtn') && document.getElementById('copyLinkBtn').addEventListener('click', () => {
  navigator.clipboard.writeText('gurusetu.app/profile/mentee-' + Math.random().toString(36).slice(2,8));
  document.getElementById('copyLinkBtn').textContent = 'Copied!';
  setTimeout(() => document.getElementById('copyLinkBtn').textContent = 'Copy', 2000);
});

// === ASK MENTOR ===
document.getElementById('askMentorBtn') && document.getElementById('askMentorBtn').addEventListener('click', askMentorQuestion);
function askMentorQuestion() {
  aiInput.focus();
  aiInput.placeholder = 'Ask your mentor...';
}

// === WEEK DETAIL ===
function openWeekDetail(i) {
  if (!roadmap || !roadmap.weeks) return;
  const week = roadmap.weeks[i];
  const existingModal = document.getElementById('weekDetailModal');
  if (existingModal) existingModal.remove();

  const modal = document.createElement('div');
  modal.id = 'weekDetailModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:500px">
      <div style="margin-bottom:4px;font-size:0.72rem;font-weight:700;color:var(--purple-light);letter-spacing:0.06em;text-transform:uppercase">Week ${week.week}</div>
      <h3 style="margin-bottom:8px">${week.title}</h3>
      <div style="font-size:0.78rem;background:rgba(16,185,129,0.1);color:var(--green);border:1px solid rgba(16,185,129,0.2);padding:5px 12px;border-radius:100px;display:inline-block;margin-bottom:16px">🏁 ${week.milestone}</div>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:24px">
        ${week.tasks.map((t, ti) => {
          const key = `${i}-${ti}`;
          const done = progress.includes(key);
          return `
            <div class="task-item ${done?'done':''}" onclick="toggleTask('${key}', this)" style="background:rgba(255,255,255,0.04);padding:12px;border-radius:10px;display:flex;gap:12px;cursor:pointer">
              <div class="task-check" style="width:20px;height:20px;border-radius:6px;border:2px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:0.65rem;flex-shrink:0;${done?'background:#10b981;border-color:#10b981;color:white':''}">✓</div>
              <span style="font-size:0.85rem;${done?'text-decoration:line-through;opacity:0.5':''}">${t}</span>
            </div>
          `;
        }).join('')}
      </div>
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove();renderDashWeeks();updateProgress()">Done</button>
    </div>
  `;
  document.body.appendChild(modal);
};

function toggleTask(key, el) {
  const idx = progress.indexOf(key);
  if (idx > -1) { progress.splice(idx, 1); el.classList.remove('done'); }
  else { progress.push(key); el.classList.add('done'); }
  localStorage.setItem('gs_progress', JSON.stringify(progress));
}
