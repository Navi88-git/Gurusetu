const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  menteeId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  menteeName:    { type: String, required: true },
  menteeEmail:   { type: String, required: true },
  mentorId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentorName:    { type: String, required: true },
  mentorTitle:   { type: String, default: '' },
  mentorCompany: { type: String, default: '' },
  slot:          { type: String, required: true },
  status:        { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'confirmed' },
  meetingLink:   { type: String, default: '' },
  notes:         { type: String, default: '' },
  createdAt:     { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);