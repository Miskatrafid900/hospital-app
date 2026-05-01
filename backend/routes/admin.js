const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly); // All admin routes protected

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalDoctors, totalAppointments, pendingDoctors] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments({ isApproved: true }),
      Appointment.countDocuments(),
      Doctor.countDocuments({ isApproved: false })
    ]);
    res.json({ totalUsers, totalDoctors, totalAppointments, pendingDoctors });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get all users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.json(users);
});

// Toggle user active status
router.patch('/users/:id/toggle', async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
});

// Get pending doctor approvals
router.get('/doctors/pending', async (req, res) => {
  const doctors = await Doctor.find({ isApproved: false }).populate('user', 'name email phone');
  res.json(doctors);
});

// Approve doctor
router.patch('/doctors/:id/approve', async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id, { isApproved: true }, { new: true }
  );
  res.json({ message: 'Doctor approved ✅', doctor });
});

// Get all appointments
router.get('/appointments', async (req, res) => {
  const appointments = await Appointment.find()
    .populate('patient', 'name email')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt');
  res.json(appointments);
});

module.exports = router;