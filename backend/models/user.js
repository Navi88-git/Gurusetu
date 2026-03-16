const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ['mentee', 'mentor'], default: 'mentee' },
  title:      { type: String, default: '' },
  company:    { type: String, default: '' },
  domain:     { type: String, default: '' },
  skills:     { type: [String], default: [] },
  experience: { type: Number, default: 0 },
  rating:     { type: Number, default: 0 },
  reviews:    { type: Number, default: 0 },
  bio:        { type: String, default: '' },
  avatar:     { type: String, default: '' },
  availableSlots: { type: [String], default: [] },
  price:      { type: Number, default: 0 },
  totalSessions: { type: Number, default: 0 },
  createdAt:  { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);