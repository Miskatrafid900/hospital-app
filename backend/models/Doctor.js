const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  qualifications: [String],
  experience: { type: Number, default: 0 }, // years
  hospital: { type: String },
  consultationFee: { type: Number, default: 0 },
  availableSlots: [{
    day: String,       // e.g. "Monday"
    startTime: String, // e.g. "09:00"
    endTime: String    // e.g. "17:00"
  }],
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isApproved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Doctor', doctorSchema);