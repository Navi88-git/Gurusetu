// GuruSetu Mentee Flow — fully wired, state-managed

// ── HELPERS ─────────────────────────────────────────────────────────────────
const delay = ms => new Promise(r => setTimeout(r, ms));
function toast(msg, type = 'success') {
  document.querySelectorAll('.gs-toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = `gs-toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(8px)'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ── STATE ────────────────────────────────────────────────────────────────────
// GS is loaded from state.js (included before this script)
let selectedGoal = GS.goal || '';
let matchedMentors = GS.mentors || [];
let roadmapData = GS.roadmap || null;

// ── STEP TRANSITIONS ─────────────────────────────────────────────────────────
function showStep(n) {
  const steps = [1, 2, 3];
  steps.forEach(num => {
    const el = document.getElementById('step' + num);
    if (!el) return;
    if (num === n) {
      el.classList.remove('hidden');
      el.classList.add('entering');
      setTimeout(() => el.classList.remove('entering'), 500);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      el.classList.add('hidden');
      el.classList.remove('entering');
    }
  });
  // Update progress nav
  document.querySelectorAll('.nav-step').forEach(s => {
    const sn = parseInt(s.dataset.step);
    s.classList.remove('active', 'done');
    if (sn === n) s.classList.add('active');
    if (sn < n) s.classList.add('done');
  });
}

// ── GOAL SELECTION ───────────────────────────────────────────────────────────
const goalsGrid = document.getElementById('goalsGrid');
const matchBtn  = document.getElementById('matchBtn');
const matchBtnText = document.getElementById('matchBtnText');

function setGoal(goal) {
  selectedGoal = goal;
  GS.setGoal(goal);
  if (matchBtn) {
    matchBtn.disabled = !goal;
    if (matchBtnText) matchBtnText.textContent = goal ? 'Find My Mentor & Roadmap →' : 'Select a goal to continue';
  }
}

// Pre-fill if returning
if (selectedGoal && matchBtnText) matchBtnText.textContent = 'Find My Mentor & Roadmap →';
if (selectedGoal && matchBtn) matchBtn.disabled = false;

goalsGrid && goalsGrid.querySelectorAll('.goal-card').forEach(card => {
  // Pre-select if returning
  if (card.dataset.goal && card.dataset.goal === selectedGoal) card.classList.add('selected');

  card.addEventListener('click', () => {
    if (card.id === 'customGoalCard') {
      goalsGrid.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const input = document.getElementById('customGoalInput');
      if (input) { input.focus(); setGoal(input.value.trim()); }
      return;
    }
    goalsGrid.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    setGoal(card.dataset.goal);
  });
});

const customInput = document.getElementById('customGoalInput');
customInput && customInput.addEventListener('input', () => setGoal(customInput.value.trim()));

// ── MATCH BUTTON ─────────────────────────────────────────────────────────────
matchBtn && matchBtn.addEventListener('click', () => {
  if (!selectedGoal) { toast('Please pick or type a goal first', 'warn'); return; }
  GS.setGoal(selectedGoal);
  showStep(2);
  runMatchingFlow();
});

// ── MATCHING FLOW ─────────────────────────────────────────────────────────────
async function runMatchingFlow() {
  const loaderSteps = ['ls1','ls2','ls3','ls4'];
  const loader = document.getElementById('matchingLoader');
  const result  = document.getElementById('matchResult');

  // Animate loader steps
  for (let i = 0; i < loaderSteps.length; i++) {
    await delay(700 + i * 550);
    const el = document.getElementById(loaderSteps[i]);
    if (!el) continue;
    if (i > 0) {
      const prev = document.getElementById(loaderSteps[i-1]);
      if (prev) { prev.classList.remove('active'); prev.classList.add('done'); }
    }
    el.classList.add('active');
  }

  await delay(500);

  try {
    const [mentorRes, roadmapRes] = await Promise.all([
      fetch('/api/ai/mentor-match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goal: selectedGoal }) }).then(r => r.json()),
      fetch('/api/ai/roadmap',       { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goal: selectedGoal }) }).then(r => r.json())
    ]);

    matchedMentors = mentorRes.mentors?.length ? mentorRes.mentors : getFallbackMentors();
    roadmapData    = roadmapRes?.weeks ? roadmapRes : getFallbackRoadmap();

    // Persist
    GS.setMentors(matchedMentors);
    GS.setRoadmap(roadmapData);
    GS.setSelectedMentor(matchedMentors[0]); // default selection

    // Show result
    if (loader) { loader.style.opacity = '0'; await delay(350); loader.style.display = 'none'; }
    if (result) result.classList.remove('hidden');

    const reasonEl = document.getElementById('matchReason');
    if (reasonEl) reasonEl.textContent = mentorRes.reason || 'Matched based on your goal and the skills you need.';

    renderMatchedMentors(matchedMentors);

  } catch (err) {
    console.error('Match error:', err);
    matchedMentors = getFallbackMentors();
    roadmapData    = getFallbackRoadmap();
    GS.setMentors(matchedMentors);
    GS.setRoadmap(roadmapData);
    GS.setSelectedMentor(matchedMentors[0]);
    if (loader) loader.style.display = 'none';
    if (result) result.classList.remove('hidden');
    renderMatchedMentors(matchedMentors);
    toast('Using offline match — AI will be available shortly', 'warn');
  }
}

// ── MENTOR CARDS ─────────────────────────────────────────────────────────────
function renderMatchedMentors(mentors) {
  const container = document.getElementById('mentorMatchCards');
  const hint = document.getElementById('mentorSelectHint');
  if (!container) return;

  container.innerHTML = mentors.map((m, i) => `
    <div class="mentor-match-card${i === 0 ? ' selected' : ''}" data-idx="${i}" tabindex="0" role="button" aria-label="Select ${m.name}">
      <img src="${m.avatar || 'https://i.pravatar.cc/150?img=' + (10+i)}" alt="${m.name}" onerror="this.src='https://i.pravatar.cc/150?img=${10+i}'">
      <h4>${m.name}</h4>
      <p>${m.title} · ${m.company}</p>
      <div class="mentor-match-card-badge">${m.badge || 'Expert'}</div>
      <div class="mentor-match-tags">${(m.tags || []).map(t => `<span>${t}</span>`).join('')}</div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:8px;font-size:0.72rem;color:var(--muted)">
        <span>⭐ ${m.rating || '4.8'}</span><span>· ${m.students || 80}+ students</span>
      </div>
    </div>
  `).join('');

  if (hint) hint.style.display = mentors.length > 1 ? 'block' : 'none';

  const cards = container.querySelectorAll('.mentor-match-card');
  cards.forEach((card, i) => {
    const select = () => {
      cards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      GS.setSelectedMentor(mentors[i]);
    };
    card.addEventListener('click', select);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') select(); });
  });

  // Wire view roadmap button
  const viewBtn = document.getElementById('viewRoadmapBtn');
  if (viewBtn) {
    viewBtn.onclick = () => {
      const selected = GS.selectedMentor;
      if (!selected) { toast('Pick a mentor first', 'warn'); return; }
      showStep(3);
      renderRoadmap();
    };
  }
}

// ── ROADMAP ───────────────────────────────────────────────────────────────────
function renderRoadmap() {
  const mentor = GS.selectedMentor;
  const roadmap = GS.roadmap || roadmapData;
  const goal = GS.goal;

  const goalTag  = document.getElementById('roadmapGoalTag');
  const creditEl = document.getElementById('roadmapMentorCredit');
  if (goalTag) goalTag.textContent = goal.length > 55 ? goal.slice(0, 55) + '…' : goal;
  if (creditEl && mentor) creditEl.textContent = `Curated by ${mentor.name}, ${mentor.title} at ${mentor.company}`;

  if (!roadmap?.weeks) {
    const tl = document.getElementById('weeksTimeline');
    if (tl) tl.innerHTML = '<p style="color:var(--muted)">Roadmap unavailable. Go back and try again.</p>';
    return;
  }

  // Skills
  const skillsEl = document.getElementById('skillsChips');
  if (skillsEl && roadmap.skills) {
    skillsEl.innerHTML = roadmap.skills.map(s => `<span class="skill-chip">${s}</span>`).join('');
  }

  // Weeks timeline
  const timeline = document.getElementById('weeksTimeline');
  if (timeline) {
    timeline.innerHTML = roadmap.weeks.map((w, i) => `
      <div class="week-card" data-week="${i}" style="animation-delay:${i*80}ms">
        <div class="week-top">
          <span class="week-num">WEEK ${w.week}</span>
          <span class="week-ms">🏁 ${w.milestone}</span>
        </div>
        <div class="week-title">${w.title}</div>
        <div class="week-tasks">
          ${w.tasks.map((t, ti) => `
            <div class="task-item" data-week="${i}" data-task="${ti}">
              <div class="task-check">✓</div>
              <span>${t}</span>
            </div>`).join('')}
        </div>
      </div>`).join('');

    // Task toggles
    timeline.querySelectorAll('.task-item').forEach(item => {
      item.addEventListener('click', () => {
        const key = `${item.dataset.week}-${item.dataset.task}`;
        GS.toggleTask(key);
        item.classList.toggle('done', GS.taskDone(key));
      });
    });

    loadTaskProgress();
  }

  // Mentor tip
  const tipBox  = document.getElementById('mentorTipBox');
  const tipText = document.getElementById('mentorTipText');
  const tipAv   = document.getElementById('tipAvatar');
  if (tipBox && roadmap.mentor_tip) {
    if (tipAv && mentor) tipAv.innerHTML = `<img src="${mentor.avatar}" alt="${mentor.name}" style="width:44px;height:44px;border-radius:50%;border:2px solid rgba(212,168,67,0.4);object-fit:cover">`;
    if (tipText) tipText.textContent = roadmap.mentor_tip;
    tipBox.classList.remove('hidden');
  }

  // Seed AI chat with context
  seedAIContext();
}

function loadTaskProgress() {
  const saved = GS.progress;
  saved.forEach(key => {
    const [w, t] = key.split('-');
    const el = document.querySelector(`.task-item[data-week="${w}"][data-task="${t}"]`);
    if (el) el.classList.add('done');
  });
}

// ── START TRACK BUTTON ────────────────────────────────────────────────────────
const startTrackBtn = document.getElementById('startTrackBtn');
const dashModal     = document.getElementById('dashModal');
const modalClose    = document.getElementById('modalClose');

startTrackBtn && startTrackBtn.addEventListener('click', () => {
  GS.startTrack();
  if (dashModal) {
    dashModal.classList.remove('hidden');
    dashModal.style.animation = 'none';
    requestAnimationFrame(() => { dashModal.style.animation = ''; });
  }
});

modalClose && modalClose.addEventListener('click', () => {
  if (dashModal) dashModal.classList.add('hidden');
});

dashModal && dashModal.addEventListener('click', e => {
  if (e.target === dashModal) dashModal.classList.add('hidden');
});

// ── AI CHAT ───────────────────────────────────────────────────────────────────
const aiMessages = document.getElementById('aiMessages');
const aiInput    = document.getElementById('aiInput');
const aiSendBtn  = document.getElementById('aiSendBtn');
const AI_CTX     = 'mentee_flow';

function addAIMessage(text, role) {
  if (!aiMessages) return;
  const div = document.createElement('div');
  div.className = `ai-message ${role}`;
  div.innerHTML = `<div class="ai-bubble">${text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</div>`;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

function addLoadingBubble() {
  if (!aiMessages) return null;
  const div = document.createElement('div');
  div.className = 'ai-message bot';
  div.innerHTML = `<div class="ai-bubble loading"><span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span></div>`;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
  return div;
}

function seedAIContext() {
  const existing = GS.getChatHistory(AI_CTX);
  if (existing.length > 0) {
    // Restore previous chat
    existing.forEach(m => addAIMessage(m.content, m.role));
    return;
  }
  const goal = GS.goal;
  const mentor = GS.selectedMentor;
  const roadmap = GS.roadmap;
  const intro = mentor
    ? `Your ${roadmap?.weeks?.length || 4}-week roadmap is ready and ${mentor.name} is your mentor. What would you like to work through first — the plan, a specific task, or something else on your mind?`
    : `Your roadmap is all set. What would you like to know first?`;
  setTimeout(() => addAIMessage(intro, 'bot'), 600);
}

async function sendAIMessage() {
  const text = aiInput?.value?.trim();
  if (!text) return;
  if (aiInput) aiInput.value = '';

  addAIMessage(text, 'user');
  GS.pushChatMessage(AI_CTX, 'user', text);

  const loader = addLoadingBubble();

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
    const reply = data.reply || 'Something went wrong on my end. Try asking again!';
    addAIMessage(reply, 'bot');
    GS.pushChatMessage(AI_CTX, 'assistant', reply);
  } catch (e) {
    if (loader) loader.remove();
    const errMsg = 'I lost connection for a moment. Try again?';
    addAIMessage(errMsg, 'bot');
  }
}

aiSendBtn && aiSendBtn.addEventListener('click', sendAIMessage);
aiInput   && aiInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) sendAIMessage(); });

// ── FALLBACKS ──────────────────────────────────────────────────────────────────
function getFallbackMentors() {
  return [
    { id: 1, name: 'Priya Sharma', title: 'Senior Data Scientist', company: 'Google', avatar: 'https://i.pravatar.cc/150?img=47', badge: 'Top Rated', rating: 4.9, students: 142, tags: ['ML', 'Python', 'SQL'] },
    { id: 4, name: 'Rahul Verma', title: 'Staff Engineer', company: 'Amazon', avatar: 'https://i.pravatar.cc/150?img=15', badge: 'FAANG Expert', rating: 4.9, students: 87, tags: ['DSA', 'System Design', 'Interviews'] }
  ];
}

function getFallbackRoadmap() {
  return {
    weeks: [
      { week: 1, title: 'Foundation & Setup', tasks: ['Set up your learning environment and tools', 'Study core fundamentals for your goal', 'Complete 2 introductory exercises or tutorials', 'Join 1 relevant online community'], milestone: 'Environment ready, basics solid' },
      { week: 2, title: 'Core Skills Building', tasks: ['Practice key concepts for 1 hour daily', 'Build your first small project or assignment', 'Get mentor feedback on your work', 'Learn from 3 real-world examples in your domain'], milestone: 'First project completed' },
      { week: 3, title: 'Applied Practice', tasks: ['Work on a real-world problem or case study', 'Network with 3 people in your target field', 'Document your learning and build evidence', 'Complete a mock interview or challenge'], milestone: 'Portfolio piece ready' },
      { week: 4, title: 'Polish & Present', tasks: ['Refine your main project with mentor feedback', 'Prepare your pitch or resume for the goal', 'Do a final review session with your mentor', 'Apply to 3 opportunities or share your work publicly'], milestone: 'Goal achieved — ready to apply' }
    ],
    skills: ['Domain Knowledge', 'Problem Solving', 'Communication', 'Portfolio Building', 'Interview Readiness'],
    mentor_tip: 'Consistency is what separates people who make it from people who almost do. Two focused hours every single day beats 10 rushed hours on weekends. Show up.'
  };
}

// ── INIT ─────────────────────────────────────────────────────────────────────
// If returning to step 3 with existing data, restore
if (GS.roadmap && GS.goal) {
  // Don't auto-skip — let user go through the flow naturally
}
