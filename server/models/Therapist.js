const mongoose = require('mongoose');

const therapistSchema = new mongoose.Schema({
  name: String,
  specialty: String,
  experience: String,
  education: String,
  bio: String
});

module.exports = mongoose.model('Therapist', therapistSchema);
