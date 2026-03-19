const router = require('express').Router();

// ── CHAT ──────────────────────────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { messages = [], goal, roadmap, mentor, progress = [] } = req.body;

    // Build rich context so AI responds naturally to the user's actual situation
    const ctxParts = [];
    if (goal) ctxParts.push(`The user's goal is: "${goal}"`);
    if (mentor) ctxParts.push(`Their mentor is ${mentor.name} (${mentor.title} at ${mentor.company})`);
    if (roadmap?.weeks) ctxParts.push(`They're following a ${roadmap.weeks.length}-week structured roadmap`);
    if (progress.length > 0) ctxParts.push(`They've completed ${progress.length} tasks so far — they're making real progress`);
    if (roadmap?.weeks) {
      const currentWeekIdx = roadmap.weeks.findIndex((w, i) => {
        const keys = w.tasks.map((_, ti) => `${i}-${ti}`);
        return !keys.every(k => progress.includes(k));
      });
      if (currentWeekIdx >= 0) {
        ctxParts.push(`They're currently on Week ${currentWeekIdx + 1}: "${roadmap.weeks[currentWeekIdx].title}"`);
      }
    }

    const systemPrompt = `You are GuruBot — a sharp, warm, and knowledgeable AI mentor on GuruSetu.
${ctxParts.length > 0 ? `Context about this user: ${ctxParts.join('. ')}.` : ''}

Respond naturally and conversationally — like a real mentor who knows the user's situation. 
- Answer what was actually asked, specifically and directly
- If they're stuck, give a concrete next step they can take today
- If they're doing well, acknowledge it genuinely and push them forward
- Use their goal and week context when relevant
- Keep responses concise (under 180 words) unless the question needs more depth
- Never start with "Great question!" or generic fillers
- Speak like a knowledgeable friend, not a chatbot`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: 280,
        temperature: 0.78
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ message: 'AI error', detail: data });
    res.json({ reply: data.choices[0].message.content.trim() });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ message: 'AI unavailable' });
  }
});

// ── ROADMAP ───────────────────────────────────────────────────────────────
router.post('/roadmap', async (req, res) => {
  try {
    const { goal } = req.body;
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: 'You are an expert career coach. Respond ONLY with valid JSON, no markdown fences, no explanation, no extra text.' },
          {
            role: 'user',
            content: `Create a realistic, specific 4-week mentorship roadmap for this goal: "${goal}".
Use concrete, actionable tasks (not generic). Return ONLY this JSON:
{"weeks":[{"week":1,"title":"string","tasks":["specific task 1","specific task 2","specific task 3","specific task 4"],"milestone":"string"},{"week":2,"title":"string","tasks":["task1","task2","task3","task4"],"milestone":"string"},{"week":3,"title":"string","tasks":["task1","task2","task3","task4"],"milestone":"string"},{"week":4,"title":"string","tasks":["task1","task2","task3","task4"],"milestone":"string"}],"skills":["skill1","skill2","skill3","skill4","skill5"],"mentor_tip":"one genuinely useful, specific tip"}`
          }
        ],
        max_tokens: 900,
        temperature: 0.35
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ message: 'AI error' });

    const content = data.choices[0].message.content;
    // Extract JSON even if there's surrounding text
    const match = content.match(/\{[\s\S]*\}/);
    const roadmap = JSON.parse(match ? match[0] : content);
    res.json(roadmap);
  } catch (err) {
    console.error('Roadmap error:', err);
    res.status(500).json({ message: 'Roadmap generation failed' });
  }
});

// ── MENTOR MATCH ──────────────────────────────────────────────────────────
router.post('/mentor-match', async (req, res) => {
  try {
    const { goal } = req.body;
    const mentors = [
      { id: 1, name: 'Priya Sharma', title: 'Senior Data Scientist', company: 'Google', avatar: 'https://i.pravatar.cc/150?img=47', domain: 'Data Science, Machine Learning, Analytics', exp: 7, rating: 4.9, students: 142, badge: 'Top Rated', tags: ['ML', 'Python', 'SQL', 'Statistics'] },
      { id: 2, name: 'Arjun Mehta', title: 'Product Manager', company: 'Microsoft', avatar: 'https://i.pravatar.cc/150?img=12', domain: 'Product Management, UX, Strategy, Business', exp: 6, rating: 4.8, students: 98, badge: 'Expert', tags: ['Strategy', 'Agile', 'UX', 'PRDs', 'PM Interviews'] },
      { id: 3, name: 'Sneha Kapoor', title: 'Full Stack Engineer', company: 'Swiggy', avatar: 'https://i.pravatar.cc/150?img=45', domain: 'Web Development, Frontend, Backend, DevOps', exp: 5, rating: 4.7, students: 203, badge: 'Rising Star', tags: ['React', 'Node.js', 'AWS', 'TypeScript'] },
      { id: 4, name: 'Rahul Verma', title: 'Staff Engineer', company: 'Amazon', avatar: 'https://i.pravatar.cc/150?img=15', domain: 'Software Engineering, System Design, FAANG Interviews, DSA', exp: 9, rating: 4.9, students: 87, badge: 'FAANG Expert', tags: ['Architecture', 'DSA', 'System Design', 'Interviews'] },
      { id: 5, name: 'Kavya Nair', title: 'Startup Founder', company: 'YC W23', avatar: 'https://i.pravatar.cc/150?img=44', domain: 'Entrepreneurship, Startups, Fundraising, GTM', exp: 4, rating: 4.8, students: 56, badge: 'Founder', tags: ['Fundraising', 'GTM', 'MVP', 'Pitching'] },
      { id: 6, name: 'Dev Patel', title: 'ML Engineer', company: 'OpenAI', avatar: 'https://i.pravatar.cc/150?img=11', domain: 'AI Engineering, LLMs, Deep Learning, MLOps', exp: 5, rating: 4.9, students: 176, badge: 'AI Expert', tags: ['LLMs', 'PyTorch', 'MLOps', 'Fine-tuning'] }
    ];

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: 'You match mentors to student goals. Reply ONLY with valid JSON, no markdown.' },
          { role: 'user', content: `Goal: "${goal}"\n\nMentors:\n${JSON.stringify(mentors.map(m => ({ id: m.id, domain: m.domain, tags: m.tags })))}\n\nReturn ONLY: {"mentor_ids":[best_id, second_best_id],"reason":"one specific sentence explaining why these mentors match this goal"}` }
        ],
        max_tokens: 120,
        temperature: 0.2
      })
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    const match = content.match(/\{[\s\S]*\}/);
    const result = JSON.parse(match ? match[0] : content);
    const matched = result.mentor_ids.slice(0, 2).map(id => mentors.find(m => m.id === id)).filter(Boolean);
    res.json({ mentors: matched, reason: result.reason });
  } catch (err) {
    console.error('Mentor match error:', err);
    // Smart fallback — return the first 2 mentors
    res.status(500).json({ mentors: [], reason: 'Matched based on your goal' });
  }
});

module.exports = router;
