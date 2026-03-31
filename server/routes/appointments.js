const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Therapist = require('../models/Therapist');
const Schedule = require('../models/Schedule');
const { sendBookingReceipt, sendApprovalEmail, sendRejectionEmail } = require('../services/emailService');

// Get all appointments (for admin)
router.get('/', async (req, res) => {
  try {
    const list = await Appointment.find().sort({ createdAt: -1 }).populate('therapist');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch appointments' });
  }
});

// Get appointments by status
router.get('/status/:status', async (req, res) => {
  try {
    const list = await Appointment.find({ status: req.params.status }).sort({ createdAt: -1 }).populate('therapist');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch appointments' });
  }
});

// Book appointment (patient)
router.post('/', async (req, res) => {
  try {
    console.log('📋 Creating new appointment with data:', req.body);
    const appointment = new Appointment(req.body);
    await appointment.save();
    console.log('✓ Appointment saved to database:', appointment._id);
    
    // Send booking receipt email
    console.log('📧 Sending booking receipt email...');
    const emailResult = await sendBookingReceipt(appointment);
    if (!emailResult) {
      console.warn('⚠️ Email sending failed, but appointment was saved');
    }
    
    res.status(201).json(appointment);
  } catch (err) {
    console.error('❌ Error creating appointment:', err.message);
    res.status(400).json({ error: 'Invalid appointment data' });
  }
});

// Approve appointment (doctor)
router.patch('/:id/approve', async (req, res) => {
  try {
    const { therapistId } = req.body;
    let updateData = { status: 'approved', updatedAt: new Date() };
    if (therapistId) {
      const therapist = await Therapist.findById(therapistId);
      updateData.therapist = therapistId;
      updateData.therapistName = therapist.name;
    }
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, updateData, { new: true });
    
    // Send approval email
    await sendApprovalEmail(appointment, appointment.therapistName);
    
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ error: 'Approval failed' });
  }
});

// Reject appointment (doctor)
router.patch('/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', updatedAt: new Date() },
      { new: true }
    );
    
    // Send rejection email
    await sendRejectionEmail(appointment, reason);
    
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ error: 'Rejection failed' });
  }
});

// Assign therapist to appointment
router.patch('/:id/assign-therapist', async (req, res) => {
  try {
    const { therapistId } = req.body;
    const therapist = await Therapist.findById(therapistId);
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { therapist: therapistId, therapistName: therapist.name, updatedAt: new Date() },
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ error: 'Assignment failed' });
  }
});

// Get available slots for a date
router.get('/available-slots/:therapistId', async (req, res) => {
  try {
    const { date } = req.query;
    const schedule = await Schedule.findOne({ therapist: req.params.therapistId, date });
    if (!schedule) {
      // Return default time slots if no schedule exists
      const defaultSlots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
      ];
      return res.json({ slots: defaultSlots.map(t => ({ time: t, available: true })) });
    }
    res.json({ slots: schedule.slots });
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch slots' });
  }
});

// Delete appointment
router.delete('/:id', async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Delete failed' });
  }
});

module.exports = router;
