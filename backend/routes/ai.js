const router = require('express').Router();

router.post('/chat', async (req, res) => {
  try {
    const { messages, goal } = req.body;
    const systemPrompt = goal
      ? `You are GuruBot, an expert AI mentor on GuruSetu. The user's goal is: "${goal}". Give concise, actionable advice. Max 120 words.`
      : `You are GuruBot, an expert AI mentor on GuruSetu. Give concise, actionable mentorship advice. Max 120 words.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: 180,
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ message: 'AI error', detail: data });
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: 'AI unavailable' });
  }
});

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
          { role: 'system', content: 'You are an expert career coach. Respond ONLY with valid JSON, no markdown, no explanation.' },
          {
            role: 'user',
            content: `Create a 4-week mentorship roadmap for: "${goal}". Return ONLY this JSON structure:
{"weeks":[{"week":1,"title":"string","tasks":["task1","task2","task3"],"milestone":"string"},{"week":2,"title":"string","tasks":["task1","task2","task3"],"milestone":"string"},{"week":3,"title":"string","tasks":["task1","task2","task3"],"milestone":"string"},{"week":4,"title":"string","tasks":["task1","task2","task3"],"milestone":"string"}],"skills":["skill1","skill2","skill3","skill4"],"mentor_tip":"string"}`
          }
        ],
        max_tokens: 700,
        temperature: 0.4
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ message: 'AI error' });

    const content = data.choices[0].message.content;
    const match = content.match(/\{[\s\S]*\}/);
    const roadmap = JSON.parse(match ? match[0] : content);
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: 'Roadmap generation failed' });
  }
});

router.post('/mentor-match', async (req, res) => {
  try {
    const { goal } = req.body;
    const mentors = [
      { id: 1, name: 'Priya Sharma', title: 'Senior Data Scientist', company: 'Google', avatar: 'https://i.pravatar.cc/150?img=47', domain: 'Data Science', exp: 7, rating: 4.9, students: 142, badge: 'Top Rated', tags: ['ML', 'Python', 'SQL'] },
      { id: 2, name: 'Arjun Mehta', title: 'Product Manager', company: 'Microsoft', avatar: 'https://i.pravatar.cc/150?img=12', domain: 'Product Management', exp: 6, rating: 4.8, students: 98, badge: 'Expert', tags: ['Strategy', 'Agile', 'UX'] },
      { id: 3, name: 'Sneha Kapoor', title: 'Full Stack Engineer', company: 'Swiggy', avatar: 'https://i.pravatar.cc/150?img=45', domain: 'Web Development', exp: 5, rating: 4.7, students: 203, badge: 'Rising Star', tags: ['React', 'Node.js', 'AWS'] },
      { id: 4, name: 'Rahul Verma', title: 'Staff Engineer', company: 'Amazon', avatar: 'https://i.pravatar.cc/150?img=15', domain: 'System Design', exp: 9, rating: 4.9, students: 87, badge: 'FAANG Expert', tags: ['Architecture', 'DSA', 'Interviews'] },
      { id: 5, name: 'Kavya Nair', title: 'Startup Founder', company: 'YC W23', avatar: 'https://i.pravatar.cc/150?img=44', domain: 'Entrepreneurship', exp: 4, rating: 4.8, students: 56, badge: 'Founder', tags: ['Fundraising', 'GTM', 'Product'] },
      { id: 6, name: 'Dev Patel', title: 'ML Engineer', company: 'OpenAI', avatar: 'https://i.pravatar.cc/150?img=11', domain: 'AI/ML', exp: 5, rating: 4.9, students: 176, badge: 'AI Expert', tags: ['LLMs', 'PyTorch', 'MLOps'] }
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
          { role: 'system', content: 'You match mentors to goals. Reply ONLY with JSON.' },
          { role: 'user', content: `Goal: "${goal}". Mentors: ${JSON.stringify(mentors.map(m => ({ id: m.id, domain: m.domain, tags: m.tags })))}. Return: {"mentor_ids":[top 2 best match ids as numbers],"reason":"one sentence why"}` }
        ],
        max_tokens: 100,
        temperature: 0.3
      })
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    const match = content.match(/\{[\s\S]*\}/);
    const result = JSON.parse(match ? match[0] : content);
    const matched = result.mentor_ids.map(id => mentors.find(m => m.id === id)).filter(Boolean);
    res.json({ mentors: matched, reason: result.reason });
  } catch (err) {
    res.status(500).json({ mentors: [], reason: 'Matched based on your goal' });
  }
});

module.exports = router;
