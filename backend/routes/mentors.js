const router = require('express').Router();
const User   = require('../models/user.js');

router.get('/', async (req, res) => {
  try {
    const { domain, search, sort } = req.query;
    const query = { role: 'mentor' };
    if (domain && domain !== 'All') query.domain = domain;
    if (search) {
      const rx = new RegExp(search, 'i');
      query.$or = [{ name: rx }, { domain: rx }, { company: rx }, { skills: rx }, { title: rx }];
    }
    let mentors = await User.find(query).select('-password');
    if (sort === 'rating')     mentors.sort((a, b) => b.rating - a.rating);
    else if (sort === 'price') mentors.sort((a, b) => a.price - b.price);
    else if (sort === 'exp')   mentors.sort((a, b) => b.experience - a.experience);
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch mentors.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const mentor = await User.findOne({ _id: req.params.id, role: 'mentor' }).select('-password');
    if (!mentor) return res.status(404).json({ message: 'Mentor not found.' });
    res.json(mentor);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch mentor.' });
  }
});

module.exports = router;