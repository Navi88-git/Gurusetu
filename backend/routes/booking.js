const router  = require('express').Router();
const Booking = require('../models/booking');
const User    = require('../models/user.js');
const authMW  = require('../middleware/auth');

router.post('/', authMW, async (req, res) => {
  try {
    const { mentorId, slot, notes } = req.body;
    if (!mentorId || !slot) return res.status(400).json({ message: 'Mentor and slot are required.' });
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') return res.status(404).json({ message: 'Mentor not found.' });
    const duplicate = await Booking.findOne({ mentorId, slot, status: { $ne: 'cancelled' } });
    if (duplicate) return res.status(400).json({ message: 'This slot is already booked. Please choose another.' });
    const roomId  = `room-${req.user.id.toString().slice(-6)}-${mentorId.toString().slice(-6)}`;
    const booking = await Booking.create({
      menteeId: req.user.id, menteeName: req.user.name, menteeEmail: req.user.email,
      mentorId: mentor._id, mentorName: mentor.name, mentorTitle: mentor.title,
      mentorCompany: mentor.company, slot, notes: notes || '',
      meetingLink: `http://localhost:5000/html/videocall.html?room=${roomId}`
    });
    await User.findByIdAndUpdate(mentorId, { $inc: { totalSessions: 1 } });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Booking failed. Try again.' });
  }
});

router.get('/my', authMW, async (req, res) => {
  try {
    const bookings = await Booking.find({ menteeId: req.user.id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch your bookings.' });
  }
});

router.patch('/:id/cancel', authMW, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, menteeId: req.user.id });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    booking.status = 'cancelled';
    await booking.save();
    res.json({ message: 'Booking cancelled.', booking });
  } catch (err) {
    res.status(500).json({ message: 'Cancel failed.' });
  }
});

module.exports = router;