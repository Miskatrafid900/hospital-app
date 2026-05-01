const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const { protect, doctorOnly } = require('../middleware/auth');

// Get all approved doctors (public)
router.get('/', async (req, res) => {
  const { specialization } = req.query;
  const filter = { isApproved: true };
  if (specialization) filter.specialization = new RegExp(specialization, 'i');
  const doctors = await Doctor.find(filter).populate('user', 'name email avatar');
  res.json(doctors);
});

// Register as doctor (authenticated users)
router.post('/register', protect, async (req, res) => {
  try {
    const exists = await Doctor.findOne({ user: req.user._id });
    if (exists) return res.status(400).json({ message: 'Already registered as doctor' });

    const doctor = await Doctor.create({ user: req.user._id, ...req.body });

    // Update user role
    req.user.role = 'doctor';
    await req.user.save();

    res.status(201).json({ message: 'Registration submitted. Pending admin approval.', doctor });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;