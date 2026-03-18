// GuruSetu Mentee Flow JS

let selectedGoal = '';
let matchedMentors = [];
let roadmapData = null;

// === GOAL SELECTION ===
const goalsGrid = document.getElementById('goalsGrid');
const matchBtn = document.getElementById('matchBtn');
const matchBtnText = document.getElementById('matchBtnText');

goalsGrid && goalsGrid.querySelectorAll('.goal-card').forEach(card => {
  card.addEventListener('click', () => {
    // Custom goal card
    if (card.id === 'customGoalCard') {
      const input = document.getElementById('customGoalInput');
      goalsGrid.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedGoal = input.value.trim() || 'Achieve my career goal';
      input.focus();
      updateMatchBtn();
      return;
    }

    goalsGrid.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedGoal = card.dataset.goal;
    updateMatchBtn();
  });
});

const customInput = document.getElementById('customGoalInput');
customInput && customInput.addEventListener('input', () => {
  selectedGoal = customInput.value.trim();
  updateMatchBtn();
});

function updateMatchBtn() {
  if (selectedGoal) {
    matchBtn.disabled = false;
    matchBtnText.textContent = 'Find My Mentor & Roadmap';
  } else {
    matchBtn.disabled = true;
    matchBtnText.textContent = 'Select a goal to continue';
  }
}

// === STEP NAVIGATION ===
function showStep(n) {
  ['step1','step2','step3'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (i + 1 === n) { el.classList.remove('hidden'); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else el.classList.add('hidden');
  });
  // Update nav steps
  document.querySelectorAll('.nav-step').forEach(s => {
    const sn = parseInt(s.dataset.step);
    s.classList.remove('active', 'done');
    if (sn === n) s.classList.add('active');
    if (sn < n) s.classList.add('done');
  });
}

// === MATCHING FLOW ===
matchBtn && matchBtn.addEventListener('click', () => {
  if (!selectedGoal) return;
  localStorage.setItem('gs_goal', selectedGoal);
  showStep(2);
  runMatchingAnimation();
});

async function runMatchingAnimation() {
  const steps = ['ls1','ls2','ls3','ls4'];
  const loader = document.getElementById('matchingLoader');
  const result = document.getElementById('matchResult');

  // Animate each step
  for (let i = 0; i < steps.length; i++) {
    await delay(800 + i * 600);
    const el = document.getElementById(steps[i]);
    if (el) {
      if (i > 0) document.getElementById(steps[i-1]).classList.remove('active');
      if (i > 0) document.getElementById(steps[i-1]).classList.add('done');
      el.classList.add('active');
    }
  }

  await delay(600);

  // Fetch match + roadmap in parallel
  try {
    const [mentorRes, roadmapRes] = await Promise.all([
      fetchMentorMatch(selectedGoal),
      fetchRoadmap(selectedGoal)
    ]);

    matchedMentors = mentorRes.mentors || [];
    roadmapData = roadmapRes;

    loader.style.opacity = '0';
    await delay(400);
    loader.style.display = 'none';
    result.classList.remove('hidden');

    // Populate match result
    const reason = document.getElementById('matchReason');
    if (reason) reason.textContent = mentorRes.reason || 'Best matched based on your goal and skills needed.';

    renderMatchedMentors(matchedMentors);

    // Save to localStorage
    localStorage.setItem('gs_mentors', JSON.stringify(matchedMentors));
    localStorage.setItem('gs_roadmap', JSON.stringify(roadmapData));

  } catch(err) {
    console.error(err);
    // Fallback
    matchedMentors = [{ name: 'Priya Sharma', title: 'Senior Data Scientist', company: 'Google', avatar: 'https://i.pravatar.cc/150?img=47', badge: 'Top Rated', tags: ['ML', 'Python', 'SQL'] }];
    roadmapData = getFallbackRoadmap();
    loader.style.display = 'none';
    result.classList.remove('hidden');
    renderMatchedMentors(matchedMentors);
    localStorage.setItem('gs_mentors', JSON.stringify(matchedMentors));
    localStorage.setItem('gs_roadmap', JSON.stringify(roadmapData));
  }
}

function renderMatchedMentors(mentors) {
  const container = document.getElementById('mentorMatchCards');
  if (!container) return;
  container.innerHTML = mentors.map(m => `
    <div class="mentor-match-card">
      <img src="${m.avatar}" alt="${m.name}">
      <h4>${m.name}</h4>
      <p>${m.title} · ${m.company}</p>
      <div class="mentor-match-badge">${m.badge || 'Expert'}</div>
      <div class="mentor-match-tags">${(m.tags||[]).map(t => `<span>${t}</span>`).join('')}</div>
    </div>
  `).join('');
}

document.getElementById('viewRoadmapBtn') && document.getElementById('viewRoadmapBtn').addEventListener('click', () => {
  showStep(3);
  renderRoadmap();
});

// === ROADMAP RENDERING ===
function renderRoadmap() {
  const goalTag = document.getElementById('roadmapGoalTag');
  const creditEl = document.getElementById('roadmapMentorCredit');
  const mentor = matchedMentors[0];

  if (goalTag) goalTag.textContent = selectedGoal.length > 60 ? selectedGoal.slice(0, 60) + '...' : selectedGoal;
  if (creditEl && mentor) creditEl.textContent = `Curated by ${mentor.name}, ${mentor.title} at ${mentor.company}`;

  if (!roadmapData || !roadmapData.weeks) {
    document.getElementById('weeksTimeline').innerHTML = '<p style="color:var(--text-muted)">Roadmap unavailable. Try refreshing.</p>';
    return;
  }

  // Skills
  const skillsEl = document.getElementById('skillsChips');
  if (skillsEl && roadmapData.skills) {
    skillsEl.innerHTML = roadmapData.skills.map(s => `<span class="skill-chip">${s}</span>`).join('');
  }

  // Weeks
  const timeline = document.getElementById('weeksTimeline');
  if (timeline) {
    timeline.innerHTML = roadmapData.weeks.map((w, i) => `
      <div class="week-card" data-week="${i}">
        <div class="week-header">
          <span class="week-label">Week ${w.week}</span>
          <span class="week-milestone">🏁 ${w.milestone}</span>
        </div>
        <div class="week-title">${w.title}</div>
        <div class="week-tasks">
          ${w.tasks.map((t, ti) => `
            <div class="task-item" data-week="${i}" data-task="${ti}">
              <div class="task-check">✓</div>
              <span>${t}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    // Task completion toggle
    timeline.querySelectorAll('.task-item').forEach(item => {
      item.addEventListener('click', () => {
        item.classList.toggle('done');
        saveProgress();
      });
    });

    // Load saved progress
    loadProgress();
  }

  // Mentor tip
  const tipBox = document.getElementById('mentorTipBox');
  const tipAvatar = document.getElementById('tipAvatar');
  const tipText = document.getElementById('mentorTipText');
  if (tipBox && roadmapData.mentor_tip) {
    if (mentor && tipAvatar) tipAvatar.innerHTML = `<img src="${mentor.avatar}" alt="${mentor.name}">`;
    if (tipText) tipText.textContent = roadmapData.mentor_tip;
    tipBox.classList.remove('hidden');
  }

  // Prefill AI with context
  prefillAI();
}

function saveProgress() {
  const done = [];
  document.querySelectorAll('.task-item.done').forEach(item => {
    done.push(`${item.dataset.week}-${item.dataset.task}`);
  });
  localStorage.setItem('gs_progress', JSON.stringify(done));
}

function loadProgress() {
  const saved = JSON.parse(localStorage.getItem('gs_progress') || '[]');
  saved.forEach(key => {
    const [w, t] = key.split('-');
    const item = document.querySelector(`.task-item[data-week="${w}"][data-task="${t}"]`);
    if (item) item.classList.add('done');
  });
}

// Start Track Button
document.getElementById('startTrackBtn') && document.getElementById('startTrackBtn').addEventListener('click', () => {
  localStorage.setItem('gs_track_started', Date.now());
  document.getElementById('dashModal').classList.remove('hidden');
});

document.getElementById('modalClose') && document.getElementById('modalClose').addEventListener('click', () => {
  document.getElementById('dashModal').classList.add('hidden');
});

// === AI CHAT ===
const aiMessages = document.getElementById('aiMessages');
const aiInput = document.getElementById('aiInput');
const aiSendBtn = document.getElementById('aiSendBtn');

function prefillAI() {
  if (!roadmapData) return;
  setTimeout(() => {
    const goal = localStorage.getItem('gs_goal') || selectedGoal;
    addAIMessage(`I can see your goal is: **${goal}**. Your ${roadmapData.weeks?.length || 4}-week roadmap is ready! What would you like to know? You can ask me about specific tasks, how to prepare, or what resources to use. 🚀`, 'bot');
  }, 800);
}

function addAIMessage(text, role) {
  if (!aiMessages) return;
  const div = document.createElement('div');
  div.className = `ai-message ${role}`;
  div.innerHTML = `<div class="ai-bubble">${text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`;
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

async function sendAIMessage() {
  const text = aiInput.value.trim();
  if (!text) return;
  aiInput.value = '';
  addAIMessage(text, 'user');
  const loadEl = addLoadingBubble();

  try {
    const goal = localStorage.getItem('gs_goal') || selectedGoal;
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal,
        messages: [{ role: 'user', content: text }]
      })
    });
    const data = await res.json();
    if (loadEl) loadEl.remove();
    addAIMessage(data.reply || 'Sorry, I had trouble with that. Try asking again!', 'bot');
  } catch(e) {
    if (loadEl) loadEl.remove();
    addAIMessage('Connection issue. Please try again in a moment.', 'bot');
  }
}

aiSendBtn && aiSendBtn.addEventListener('click', sendAIMessage);
aiInput && aiInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendAIMessage(); });

// === API CALLS ===
async function fetchMentorMatch(goal) {
  const res = await fetch('/api/ai/mentor-match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ goal })
  });
  return res.json();
}

async function fetchRoadmap(goal) {
  const res = await fetch('/api/ai/roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ goal })
  });
  return res.json();
}

function getFallbackRoadmap() {
  return {
    weeks: [
      { week: 1, title: 'Foundation & Setup', tasks: ['Set up your learning environment', 'Study core fundamentals', 'Complete introductory exercises'], milestone: 'Environment ready' },
      { week: 2, title: 'Core Skills', tasks: ['Practice key concepts daily', 'Build first mini-project', 'Get mentor feedback'], milestone: 'First project done' },
      { week: 3, title: 'Applied Practice', tasks: ['Work on real-world problems', 'Join community & network', 'Document your learning'], milestone: 'Portfolio piece added' },
      { week: 4, title: 'Polish & Present', tasks: ['Refine your projects', 'Prepare for interviews/showcase', 'Final mentor review'], milestone: 'Goal achieved!' }
    ],
    skills: ['Core Domain Skills', 'Communication', 'Problem Solving', 'Portfolio Building'],
    mentor_tip: 'Consistency beats intensity. 2 focused hours daily is worth more than 10 scattered hours on weekends.'
  };
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
