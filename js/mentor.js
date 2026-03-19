// GuruSetu Mentor Portal — fully wired

// ── TOAST ────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  document.querySelectorAll('.gs-toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = `gs-toast ${type}`;
  t.textContent = msg;
  Object.assign(t.style, {
    position: 'fixed', bottom: '24px', right: '24px', zIndex: '9999',
    background: type === 'warn' ? 'rgba(212,168,67,0.15)' : 'rgba(46,216,167,0.15)',
    border: `1px solid ${type === 'warn' ? 'rgba(212,168,67,0.35)' : 'rgba(46,216,167,0.35)'}`,
    color: type === 'warn' ? '#D4A843' : '#2ED8A7',
    fontSize: '0.84rem', fontWeight: '600',
    padding: '13px 22px', borderRadius: '13px',
    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
    fontFamily: 'Inter,sans-serif', backdropFilter: 'blur(16px)',
    animation: 'toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1)'
  });
  const style = document.createElement('style');
  style.textContent = '@keyframes toastIn{from{transform:translateY(20px) scale(0.9);opacity:0}to{transform:none;opacity:1}}';
  document.head.appendChild(style);
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(6px)'; t.style.transition = 'all 0.3s'; setTimeout(() => t.remove(), 300); }, 3200);
}

// ── TAB NAVIGATION ────────────────────────────────────────────────────────────
const tabs = document.querySelectorAll('.mentor-nav-tab');
const tabSections = document.querySelectorAll('.tab-section');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach(t => t.classList.remove('active'));
    tabSections.forEach(s => s.classList.add('hidden'));
    tab.classList.add('active');
    const section = document.getElementById('tab-' + target);
    if (section) section.classList.remove('hidden');
    if (target === 'students') renderStudents('all');
    if (target === 'feedback') renderFeedbackQueue();
  });
});

// ── PROFILE EDIT ──────────────────────────────────────────────────────────────
const editBtn = document.getElementById('editProfileBtn');
const saveBtn = document.getElementById('saveProfileBtn');
const EDITABLE = ['mentorName', 'mentorTitle', 'mentorBio'];

editBtn && editBtn.addEventListener('click', () => {
  EDITABLE.forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.contentEditable = 'true'; el.style.outline = '1px solid rgba(124,106,255,0.4)'; el.style.borderRadius = '6px'; el.style.padding = '2px 6px'; }
  });
  editBtn.classList.add('hidden');
  saveBtn && saveBtn.classList.remove('hidden');
  showToast('Profile is now editable — click on any text to change', 'warn');
});

saveBtn && saveBtn.addEventListener('click', () => {
  EDITABLE.forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.contentEditable = 'false'; el.style.outline = ''; el.style.padding = ''; }
  });
  saveBtn.classList.add('hidden');
  editBtn && editBtn.classList.remove('hidden');
  showToast('Profile saved! ✅');
});

// ── SHARE PROFILE ─────────────────────────────────────────────────────────────
const shareProfileBtn = document.getElementById('shareProfileBtn');
shareProfileBtn && shareProfileBtn.addEventListener('click', () => {
  const link = `https://gurusetu.app/mentor/${Math.random().toString(36).slice(2, 9)}`;
  if (navigator.share) {
    navigator.share({ title: 'My GuruSetu Mentor Profile', url: link });
  } else {
    navigator.clipboard.writeText(link).then(() => showToast('Profile link copied to clipboard! 📋'));
  }
});

// ── PATHWAYS ─────────────────────────────────────────────────────────────────
const createPathwayBtn = document.getElementById('createPathwayBtn');
const addPathwayCard   = document.getElementById('addPathwayCard');
const createForm       = document.getElementById('createPathwayForm');
const closeFormBtn     = document.getElementById('closePathwayForm');
const cancelBtn        = document.getElementById('cancelPathwayBtn');
const savePathwayBtn   = document.getElementById('savePathwayBtn');
const aiGenerateBtn    = document.getElementById('aiGenerateBtn');

function openPathwayForm() {
  if (createForm) {
    createForm.classList.remove('hidden');
    setTimeout(() => createForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }
}
function closePathwayForm() { createForm && createForm.classList.add('hidden'); }

createPathwayBtn && createPathwayBtn.addEventListener('click', openPathwayForm);
addPathwayCard   && addPathwayCard.addEventListener('click', openPathwayForm);
closeFormBtn     && closeFormBtn.addEventListener('click', closePathwayForm);
cancelBtn        && cancelBtn.addEventListener('click', closePathwayForm);

// AI generate milestones
aiGenerateBtn && aiGenerateBtn.addEventListener('click', async () => {
  const goalInput = document.getElementById('pwAiGoal');
  const preview   = document.getElementById('aiGeneratedPreview');
  const goal = goalInput?.value?.trim();
  if (!goal) { showToast('Enter a goal first', 'warn'); return; }

  aiGenerateBtn.textContent = '⏳ Generating…';
  aiGenerateBtn.disabled = true;
  if (preview) { preview.classList.remove('hidden'); preview.textContent = 'GuruBot is crafting your pathway milestones…'; }

  try {
    const res = await fetch('/api/ai/roadmap', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goal }) });
    const data = await res.json();

    if (data.weeks) {
      const pwTitle = document.getElementById('pwTitle');
      const pwDesc  = document.getElementById('pwDesc');
      const pwTags  = document.getElementById('pwTags');
      if (pwTitle && !pwTitle.value) pwTitle.value = goal.slice(0, 60);
      if (pwDesc && !pwDesc.value) pwDesc.value = `A ${data.weeks.length}-week program. Skills: ${(data.skills || []).join(', ')}.`;
      if (pwTags && !pwTags.value) pwTags.value = (data.skills || []).slice(0, 4).join(', ');

      if (preview) preview.textContent = data.weeks.map(w =>
        `Week ${w.week}: ${w.title}\n  → ${w.tasks.join('\n  → ')}\n  🏁 ${w.milestone}`
      ).join('\n\n') + (data.mentor_tip ? `\n\n💡 ${data.mentor_tip}` : '');
    } else {
      if (preview) preview.textContent = 'Could not generate. Try a more specific goal.';
    }
  } catch {
    if (preview) preview.textContent = 'AI is temporarily unavailable. Try again.';
  }

  aiGenerateBtn.textContent = '🤖 Regenerate';
  aiGenerateBtn.disabled = false;
});

savePathwayBtn && savePathwayBtn.addEventListener('click', () => {
  const title = document.getElementById('pwTitle')?.value?.trim();
  if (!title) { showToast('Give your pathway a title first', 'warn'); return; }
  addNewPathwayCard(title);
  closePathwayForm();
  showToast('Pathway saved! 🎉');
});

function addNewPathwayCard(title) {
  const grid = document.getElementById('pathwaysGrid');
  if (!grid) return;
  const card = document.createElement('div');
  card.className = 'pathway-card';
  card.innerHTML = `
    <div class="pathway-badge draft">Just Added</div>
    <div class="pathway-emoji">✨</div>
    <h3>${title}</h3>
    <p>Your new pathway is saved and ready to enroll students.</p>
    <div class="pathway-footer">
      <div class="pathway-stat"><span>4 weeks</span><span>0 enrolled</span></div>
      <button class="pathway-edit-btn" onclick="showToast('Opening editor…','warn')">Edit →</button>
    </div>
  `;
  grid.insertBefore(card, grid.lastElementChild);
}

function publishPathway(btn) {
  const card = btn.closest('.pathway-card');
  if (!card) return;
  const badge = card.querySelector('.pathway-badge');
  if (badge) { badge.textContent = 'Active · 0 enrolled'; badge.className = 'pathway-badge active'; }
  btn.textContent = 'Edit →';
  btn.onclick = () => showToast('Opening editor…', 'warn');
  showToast('Pathway is now live! 🚀');
}
window.publishPathway = publishPathway;

// ── STUDENTS ──────────────────────────────────────────────────────────────────
const DEMO_STUDENTS = [
  { name: 'Aditi Sharma',   goal: 'Data Science Internship',      progress: 75,  avatar: 'https://i.pravatar.cc/60?img=22', status: 'active',    week: 3 },
  { name: 'Karan Singh',    goal: 'Product Management',           progress: 100, avatar: 'https://i.pravatar.cc/60?img=31', status: 'completed', week: 4 },
  { name: 'Priya Verma',    goal: 'Web Dev in 60 Days',           progress: 45,  avatar: 'https://i.pravatar.cc/60?img=38', status: 'active',    week: 2 },
  { name: 'Rohan Das',      goal: 'FAANG Interview Prep',         progress: 25,  avatar: 'https://i.pravatar.cc/60?img=15', status: 'active',    week: 1 },
  { name: 'Meera Patel',    goal: 'Product Management',           progress: 60,  avatar: 'https://i.pravatar.cc/60?img=44', status: 'active',    week: 2 },
  { name: 'Amit Joshi',     goal: 'Launch My Startup',            progress: 90,  avatar: 'https://i.pravatar.cc/60?img=11', status: 'active',    week: 4 },
];

let currentFilter = 'all';

function renderStudents(filter) {
  currentFilter = filter || 'all';
  const list = document.getElementById('studentsList');
  if (!list) return;

  const filtered = currentFilter === 'all' ? DEMO_STUDENTS : DEMO_STUDENTS.filter(s => s.status === currentFilter);
  const countEl = document.getElementById('countAll');
  if (countEl) countEl.textContent = DEMO_STUDENTS.length;

  if (filtered.length === 0) {
    list.innerHTML = `<div style="padding:40px;text-align:center;color:#6A6A90;font-size:0.9rem">No ${currentFilter} students.</div>`;
    return;
  }

  list.innerHTML = filtered.map((s, i) => `
    <div class="student-row" data-status="${s.status}">
      <img src="${s.avatar}" alt="${s.name}" onerror="this.src='https://i.pravatar.cc/60?img=${10+i}'">
      <div class="student-info">
        <h4>${s.name}</h4>
        <p>${s.goal} · Week ${s.week}/4</p>
      </div>
      <div class="student-progress-wrap">
        <div class="student-progress-label">
          <span>Progress</span><span>${s.progress}%</span>
        </div>
        <div class="student-progress-bar">
          <div class="student-progress-fill" style="width:0%" data-target="${s.progress}"></div>
        </div>
      </div>
      <span class="student-status ${s.status}">${s.status === 'completed' ? '✅ Completed' : '🟢 Active'}</span>
      <div class="student-actions">
        <button class="btn-give-feedback" onclick="switchToFeedback(${DEMO_STUDENTS.indexOf(s)})">💬 Feedback</button>
        <button class="btn-book-student" onclick="openStudentBooking('${s.name}', '${s.avatar}')">📅 Book</button>
      </div>
    </div>
  `).join('');

  // Animate progress bars
  requestAnimationFrame(() => {
    list.querySelectorAll('.student-progress-fill').forEach(bar => {
      setTimeout(() => { bar.style.transition = 'width 1s ease'; bar.style.width = bar.dataset.target + '%'; }, 100);
    });
  });
}

// Filter tabs
document.querySelectorAll('.filter-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderStudents(btn.dataset.filter);
  });
});

function openStudentBooking(name, avatar) {
  if (window.openBookingModal) {
    openBookingModal({ name, title: 'Student', company: 'GuruSetu', avatar });
  }
}
window.openStudentBooking = openStudentBooking;

function switchToFeedback(idx) {
  tabs.forEach(t => t.classList.remove('active'));
  tabSections.forEach(s => s.classList.add('hidden'));
  const feedbackTab = document.querySelector('[data-tab="feedback"]');
  if (feedbackTab) feedbackTab.classList.add('active');
  const feedbackSection = document.getElementById('tab-feedback');
  if (feedbackSection) feedbackSection.classList.remove('hidden');
  renderFeedbackQueue();
  setTimeout(() => openComposer(idx), 80);
}
window.switchToFeedback = switchToFeedback;

// ── FEEDBACK ──────────────────────────────────────────────────────────────────
const FEEDBACK_ITEMS = [
  {
    student: 'Aditi Sharma', task: 'Week 3 PRD Submission', time: '2 hours ago', urgent: true,
    avatar: 'https://i.pravatar.cc/60?img=22',
    submission: "I've drafted the PRD for the feature request. Main assumptions: 1) Users want daily digest emails, 2) Opt-in mechanism improves engagement by 25%. Open questions: What's the engineering complexity? Is there a phased rollout strategy?"
  },
  {
    student: 'Priya Verma', task: 'Week 2 React Project', time: '5 hours ago', urgent: false,
    avatar: 'https://i.pravatar.cc/60?img=38',
    submission: 'Built a Todo app with React hooks. Implemented useState, useEffect, and local storage. Struggled with the drag-and-drop feature — the reorder logic feels off. Would love a code review on the reorder function.'
  },
  {
    student: 'Amit Joshi', task: 'Startup Pitch Deck v2', time: '1 day ago', urgent: true,
    avatar: 'https://i.pravatar.cc/60?img=11',
    submission: 'Attached my 10-slide deck. The TAM/SAM on slide 4 might be off — used top-down approach. Would love feedback on the traction slide and the ask. I think the problem/solution fit is still unclear to non-technical investors.'
  },
];

function renderFeedbackQueue() {
  const queue = document.getElementById('feedbackQueue');
  if (!queue) return;
  const header = queue.querySelector('.fq-header');
  queue.querySelectorAll('.fq-item').forEach(e => e.remove());

  if (FEEDBACK_ITEMS.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:24px;text-align:center;color:#6A6A90;font-size:0.85rem';
    empty.textContent = 'All caught up! No pending reviews.';
    queue.appendChild(empty);
    return;
  }

  FEEDBACK_ITEMS.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'fq-item';
    div.innerHTML = `
      <div class="fq-student">${item.student}${item.urgent ? ' <span class="fq-urgent">⚡ Urgent</span>' : ''}</div>
      <div class="fq-task">${item.task}</div>
      <div class="fq-time">${item.time}</div>
    `;
    div.addEventListener('click', () => {
      queue.querySelectorAll('.fq-item').forEach(e => e.classList.remove('selected'));
      div.classList.add('selected');
      openComposer(i);
    });
    queue.appendChild(div);
  });
}

function openComposer(idx) {
  const composer = document.getElementById('feedbackComposer');
  if (!composer) return;
  const item = FEEDBACK_ITEMS[idx] || DEMO_STUDENTS[idx];
  if (!item) return;

  const name   = item.student || item.name;
  const task   = item.task    || 'Task Submission';
  const sub    = item.submission || 'No submission preview available.';
  const avatar = item.avatar || 'https://i.pravatar.cc/60?img=20';

  let isRecording = false;
  let recordInterval = null;
  let recordSecs = 0;

  composer.innerHTML = `
    <div class="composer-content">
      <div class="composer-student-header">
        <img src="${avatar}" alt="${name}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid rgba(124,106,255,0.35)">
        <div><h4 style="font-family:Outfit,sans-serif;font-weight:700;font-size:0.95rem;margin-bottom:2px">${name}</h4><p style="font-size:0.75rem;color:#6A6A90">${task}</p></div>
      </div>
      <div class="composer-label" style="font-size:0.65rem;font-weight:700;color:#6A6A90;letter-spacing:0.08em;text-transform:uppercase;margin:16px 0 8px">Student Submission</div>
      <div class="composer-task-preview" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:12px;padding:14px;font-size:0.82rem;color:#6A6A90;line-height:1.7;margin-bottom:16px;max-height:140px;overflow-y:auto">${sub}</div>
      <div class="composer-label" style="font-size:0.65rem;font-weight:700;color:#6A6A90;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:8px">Your Feedback</div>
      <textarea id="composerTextarea" placeholder="Write specific, actionable feedback. Students value when mentors call out exact things to change and explain why…" style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:13px;color:#EEEEF5;font-size:0.83rem;padding:14px;outline:none;resize:vertical;min-height:120px;font-family:Inter,sans-serif;line-height:1.7;transition:border-color 0.2s" onfocus="this.style.borderColor='rgba(124,106,255,0.5)'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'"></textarea>
      <div style="display:flex;gap:10px;margin-top:12px;align-items:center">
        <button id="voiceNoteBtn" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#6A6A90;font-size:0.8rem;font-weight:600;padding:10px 16px;border-radius:11px;cursor:pointer;transition:all 0.25s;font-family:Inter,sans-serif;display:flex;align-items:center;gap:6px">🎙️ Add Voice Note</button>
        <div id="voiceStatus" style="font-size:0.75rem;color:#6A6A90;display:none">● REC <span id="recTimer">0:00</span></div>
        <button onclick="sendFeedback(${idx})" style="margin-left:auto;background:#7C6AFF;color:white;border:none;border-radius:11px;padding:10px 22px;font-size:0.85rem;font-weight:700;cursor:pointer;transition:all 0.25s;font-family:Outfit,sans-serif;box-shadow:0 6px 20px rgba(124,106,255,0.35)">Send Feedback →</button>
      </div>
    </div>
  `;

  // Voice note button — real animated recording simulation
  const voiceBtn = document.getElementById('voiceNoteBtn');
  const voiceSt  = document.getElementById('voiceStatus');
  const recTimer = document.getElementById('recTimer');

  voiceBtn && voiceBtn.addEventListener('click', () => {
    if (!isRecording) {
      isRecording = true;
      recordSecs = 0;
      voiceBtn.innerHTML = '⏹ Stop Recording';
      voiceBtn.style.background = 'rgba(255,95,109,0.12)';
      voiceBtn.style.borderColor = 'rgba(255,95,109,0.3)';
      voiceBtn.style.color = '#FF5F6D';
      if (voiceSt) voiceSt.style.display = 'flex';
      recordInterval = setInterval(() => {
        recordSecs++;
        const m = Math.floor(recordSecs / 60);
        const s = recordSecs % 60;
        if (recTimer) recTimer.textContent = `${m}:${s.toString().padStart(2, '0')}`;
      }, 1000);
    } else {
      isRecording = false;
      clearInterval(recordInterval);
      voiceBtn.innerHTML = '🎙️ Voice Note (0:' + recordSecs.toString().padStart(2,'0') + ' recorded)';
      voiceBtn.style.background = 'rgba(46,216,167,0.08)';
      voiceBtn.style.borderColor = 'rgba(46,216,167,0.25)';
      voiceBtn.style.color = '#2ED8A7';
      if (voiceSt) voiceSt.style.display = 'none';
      showToast(`Voice note recorded (${recordSecs}s)! Attach to feedback.`);
    }
  });
}
window.openComposer = openComposer;

function sendFeedback(idx) {
  const textarea = document.getElementById('composerTextarea');
  if (!textarea?.value?.trim()) { showToast('Write feedback before sending', 'warn'); return; }
  const name = FEEDBACK_ITEMS[idx]?.student || 'Student';
  const composer = document.getElementById('feedbackComposer');
  if (composer) {
    composer.innerHTML = `
      <div style="text-align:center;padding:40px 24px">
        <div style="font-size:3rem;margin-bottom:14px;animation:bkPop 0.5s cubic-bezier(0.34,1.56,0.64,1)">✅</div>
        <h3 style="font-family:Outfit,sans-serif;font-size:1.2rem;font-weight:800;margin-bottom:8px">Feedback Sent to ${name}!</h3>
        <p style="color:#6A6A90;font-size:0.85rem;line-height:1.7">They'll get a notification instantly. Your feedback is what makes the difference between someone almost making it and actually making it.</p>
        <button style="margin-top:20px;background:rgba(124,106,255,0.1);border:1px solid rgba(124,106,255,0.2);color:#A89FFF;border-radius:11px;padding:10px 22px;cursor:pointer;font-weight:700;font-size:0.82rem;font-family:Outfit,sans-serif" onclick="renderFeedbackQueue()">← Back to Queue</button>
      </div>
    `;
  }
  FEEDBACK_ITEMS.splice(idx, 1);
  renderFeedbackQueue();
  showToast('Feedback delivered! ✅');
}
window.sendFeedback = sendFeedback;

// ── INIT ─────────────────────────────────────────────────────────────────────
// Pre-load students when that tab is first visible
document.querySelector('[data-tab="profile"]')?.click();
