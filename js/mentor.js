// GuruSetu Mentor Portal JS

// === TAB NAVIGATION ===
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
    if (target === 'students') renderStudents();
    if (target === 'feedback') renderFeedbackQueue();
  });
});

// === PROFILE EDIT ===
const editBtn = document.getElementById('editProfileBtn');
const saveBtn = document.getElementById('saveProfileBtn');
const editFields = ['mentorName', 'mentorTitle', 'mentorBio'];

editBtn && editBtn.addEventListener('click', () => {
  editFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.contentEditable = 'true';
  });
  editBtn.classList.add('hidden');
  saveBtn.classList.remove('hidden');
});

saveBtn && saveBtn.addEventListener('click', () => {
  editFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.contentEditable = 'false';
  });
  saveBtn.classList.add('hidden');
  editBtn.classList.remove('hidden');
  showToast('Profile saved! ✅');
});

// === PATHWAY FORM ===
const createBtn = document.getElementById('createPathwayBtn');
const addCard = document.getElementById('addPathwayCard');
const form = document.getElementById('createPathwayForm');
const closeForm = document.getElementById('closePathwayForm');
const cancelBtn = document.getElementById('cancelPathwayBtn');
const savePathwayBtn = document.getElementById('savePathwayBtn');
const aiGenerateBtn = document.getElementById('aiGenerateBtn');

[createBtn, addCard].forEach(btn => {
  btn && btn.addEventListener('click', () => {
    form && form.classList.remove('hidden');
    form && form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

[closeForm, cancelBtn].forEach(btn => {
  btn && btn.addEventListener('click', () => form && form.classList.add('hidden'));
});

aiGenerateBtn && aiGenerateBtn.addEventListener('click', async () => {
  const goalInput = document.getElementById('pwAiGoal');
  const preview = document.getElementById('aiGeneratedPreview');
  const goal = goalInput ? goalInput.value.trim() : '';
  if (!goal) { showToast('Enter a goal first', 'warn'); return; }

  aiGenerateBtn.textContent = '⏳ Generating...';
  aiGenerateBtn.disabled = true;
  preview.classList.remove('hidden');
  preview.textContent = 'GuruBot is generating your pathway milestones...';

  try {
    const res = await fetch('/api/ai/roadmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal })
    });
    const data = await res.json();

    if (data.weeks) {
      const pwTitle = document.getElementById('pwTitle');
      const pwDesc = document.getElementById('pwDesc');
      if (pwTitle && !pwTitle.value) pwTitle.value = goal.slice(0, 60);
      if (pwDesc && !pwDesc.value) pwDesc.value = `A ${data.weeks.length}-week structured program. Skills: ${(data.skills||[]).join(', ')}.`;

      const formatted = data.weeks.map(w =>
        `Week ${w.week}: ${w.title}\n  → ${w.tasks.join('\n  → ')}\n  🏁 Milestone: ${w.milestone}`
      ).join('\n\n');
      preview.textContent = formatted + (data.mentor_tip ? `\n\n💡 ${data.mentor_tip}` : '');
    } else {
      preview.textContent = 'Could not generate. Try a more specific goal.';
    }
  } catch(e) {
    preview.textContent = 'AI unavailable. Try again.';
  }

  aiGenerateBtn.textContent = '🤖 Regenerate';
  aiGenerateBtn.disabled = false;
});

savePathwayBtn && savePathwayBtn.addEventListener('click', () => {
  const title = document.getElementById('pwTitle').value.trim();
  if (!title) { showToast('Add a pathway title', 'warn'); return; }
  showToast('Pathway saved! 🎉');
  form.classList.add('hidden');
  addNewPathwayCard(title);
});

function addNewPathwayCard(title) {
  const grid = document.getElementById('pathwaysGrid');
  if (!grid) return;
  const card = document.createElement('div');
  card.className = 'pathway-card';
  card.innerHTML = `
    <div class="pathway-card-header">
      <div class="pathway-badge draft">Just Added</div>
    </div>
    <div class="pathway-emoji">✨</div>
    <h3>${title}</h3>
    <p>Your new pathway is saved and ready to enroll students.</p>
    <div class="pathway-footer">
      <div class="pathway-stat"><span>4 weeks</span><span>0 enrolled</span></div>
      <button class="pathway-edit-btn">Edit →</button>
    </div>
  `;
  grid.insertBefore(card, grid.lastElementChild);
}

// === STUDENTS ===
const DEMO_STUDENTS = [
  { name: 'Aditi Sharma', goal: 'Data Science Internship', progress: 75, avatar: 'https://i.pravatar.cc/60?img=22', status: 'active', week: 3 },
  { name: 'Karan Singh', goal: 'Product Management', progress: 100, avatar: 'https://i.pravatar.cc/60?img=31', status: 'completed', week: 4 },
  { name: 'Priya Verma', goal: 'Web Dev in 60 Days', progress: 45, avatar: 'https://i.pravatar.cc/60?img=38', status: 'active', week: 2 },
  { name: 'Rohan Das', goal: 'FAANG Interview Prep', progress: 25, avatar: 'https://i.pravatar.cc/60?img=15', status: 'active', week: 1 },
  { name: 'Meera Patel', goal: 'Product Management', progress: 60, avatar: 'https://i.pravatar.cc/60?img=44', status: 'active', week: 2 },
  { name: 'Amit Joshi', goal: 'Launch My Startup', progress: 90, avatar: 'https://i.pravatar.cc/60?img=11', status: 'active', week: 4 },
];

function renderStudents() {
  const list = document.getElementById('studentsList');
  if (!list) return;
  list.innerHTML = DEMO_STUDENTS.map((s, i) => `
    <div class="student-row">
      <img src="${s.avatar}" alt="${s.name}">
      <div class="student-info">
        <h4>${s.name}</h4>
        <p>${s.goal} · Week ${s.week}/4</p>
      </div>
      <div class="student-progress-wrap">
        <div class="student-progress-label">
          <span>Progress</span><span>${s.progress}%</span>
        </div>
        <div class="student-progress-bar">
          <div class="student-progress-fill" style="width:${s.progress}%"></div>
        </div>
      </div>
      <span class="student-status ${s.status}">${s.status === 'completed' ? '✅ Completed' : '🟢 Active'}</span>
      <div class="student-actions">
        <button class="btn-give-feedback" onclick="switchToFeedback(${i})">💬 Feedback</button>
      </div>
    </div>
  `).join('');
}

function switchToFeedback(idx) {
  tabs.forEach(t => t.classList.remove('active'));
  tabSections.forEach(s => s.classList.add('hidden'));
  const feedbackTab = document.querySelector('[data-tab="feedback"]');
  if (feedbackTab) feedbackTab.classList.add('active');
  const feedbackSection = document.getElementById('tab-feedback');
  if (feedbackSection) feedbackSection.classList.remove('hidden');
  renderFeedbackQueue();
  setTimeout(() => openComposer(idx), 100);
}

// === FEEDBACK QUEUE ===
const FEEDBACK_ITEMS = [
  { student: 'Aditi Sharma', task: 'Submitted Week 3 PRD', time: '2 hours ago', urgent: true, avatar: 'https://i.pravatar.cc/60?img=22', submission: "I've drafted the PRD for the feature request. Main assumptions: 1) Users want daily digest emails, 2) Opt-in mechanism improves engagement by 25%. Open questions: What's the engineering complexity?" },
  { student: 'Priya Verma', task: 'Week 2 React Project', time: '5 hours ago', urgent: false, avatar: 'https://i.pravatar.cc/60?img=38', submission: 'Built a Todo app with React hooks. Implemented useState, useEffect, and local storage. Struggled with the drag-and-drop feature. Repo linked below.' },
  { student: 'Amit Joshi', task: 'Startup Pitch Deck', time: '1 day ago', urgent: true, avatar: 'https://i.pravatar.cc/60?img=11', submission: 'Attached my 10-slide pitch deck. TAM/SAM calculation on slide 4 might be off. Would love feedback on the traction slide and ask.' },
];

function renderFeedbackQueue() {
  const queue = document.getElementById('feedbackQueue');
  if (!queue) return;
  const header = queue.querySelector('.fq-header');
  const existing = queue.querySelectorAll('.fq-item');
  existing.forEach(e => e.remove());

  FEEDBACK_ITEMS.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'fq-item';
    div.innerHTML = `
      <div class="fq-student">${item.student} ${item.urgent ? '<span class="fq-urgent">⚡ Urgent</span>' : ''}</div>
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

  const name = item.student || item.name;
  const task = item.task || 'Task Submission';
  const sub = item.submission || 'No submission text available.';
  const avatar = item.avatar;

  composer.innerHTML = `
    <div class="composer-content">
      <div class="composer-student-header">
        <img src="${avatar}" alt="${name}">
        <div><h4>${name}</h4><p>${task}</p></div>
      </div>
      <div class="composer-label">Student Submission</div>
      <div class="composer-task-preview">${sub}</div>
      <div class="composer-label">Your Feedback</div>
      <textarea class="composer-textarea" id="composerTextarea" placeholder="Write your feedback here. Be specific and actionable — students value detailed mentorship!"></textarea>
      <div class="composer-actions">
        <button class="btn-voice-note">🎙️ Add Voice Note</button>
        <button class="btn-send-feedback" onclick="sendFeedback(${idx})">Send Feedback →</button>
      </div>
    </div>
  `;
}

function sendFeedback(idx) {
  const textarea = document.getElementById('composerTextarea');
  if (!textarea || !textarea.value.trim()) { showToast('Write feedback first', 'warn'); return; }
  const composer = document.getElementById('feedbackComposer');
  if (composer) {
    const name = FEEDBACK_ITEMS[idx]?.student || 'Student';
    composer.innerHTML = `
      <div style="text-align:center;padding:32px">
        <div style="font-size:3rem;margin-bottom:12px">✅</div>
        <h3 style="margin-bottom:8px;font-family:Outfit,sans-serif">Feedback Sent!</h3>
        <p style="color:var(--text-muted);font-size:0.88rem">${name} will receive your feedback and a notification instantly.</p>
      </div>
    `;
    // Remove from queue
    FEEDBACK_ITEMS.splice(idx, 1);
    renderFeedbackQueue();
  }
  showToast('Feedback delivered! ✅');
}

// === TOAST ===
function showToast(msg, type = 'success') {
  const existing = document.querySelector('.gs-toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'gs-toast';
  toast.textContent = msg;
  toast.style.cssText = `
    position:fixed;bottom:24px;right:24px;z-index:9999;
    background:${type === 'warn' ? 'rgba(245,158,11,0.9)' : 'rgba(16,185,129,0.9)'};
    color:white;font-size:0.85rem;font-weight:600;
    padding:12px 20px;border-radius:12px;
    box-shadow:0 8px 30px rgba(0,0,0,0.4);
    animation:toastIn 0.3s ease;font-family:Inter,sans-serif;
    backdrop-filter:blur(10px);
  `;
  const style = document.createElement('style');
  style.textContent = '@keyframes toastIn{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}';
  document.head.appendChild(style);
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}
