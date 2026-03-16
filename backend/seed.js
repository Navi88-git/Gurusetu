require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/user.js');
const mockMentors = require('./data/mockMentors');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    await User.deleteMany({ role: 'mentor' });
    console.log('Cleared existing mentors.');

    const mentorsToInsert = await Promise.all(
      mockMentors.map(async (m) => ({
        ...m,
        password: await bcrypt.hash(m.password, 12),
        avatar: m.avatar || m.name.split(' ').map(n => n[0]).join('').toUpperCase()
      }))
    );

    await User.insertMany(mentorsToInsert);
    console.log(`Seeded ${mentorsToInsert.length} mentors successfully!`);

    const inserted = await User.find({ role: 'mentor' }).select('name email domain');
    inserted.forEach(m => console.log(`  -> ${m.name} (${m.domain}) - ${m.email}`));

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();