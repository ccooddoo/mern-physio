require('dotenv').config();
const mongoose = require('mongoose');
const Appointment = require('./models/Appointment');
const connectDB = require('./db');
const { sendBookingReceipt } = require('./services/emailService');

const bookTestAppointment = async () => {
  try {
    // Connect to database
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/physio';
    await connectDB(MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Create appointment
    const appointmentData = {
      name: 'Aboli Test User',
      email: 'anm7459@gmail.com',
      phone: '9876543210',
      date: '2024-04-25',
      time: '11:00',
      service: 'Sports injury rehab',
      notes: 'Test appointment booking via script',
      status: 'pending'
    };

    const appointment = new Appointment(appointmentData);
    await appointment.save();
    console.log('✓ Appointment created:', appointment._id);
    console.log('  Email:', appointment.email);
    console.log('  Date:', appointment.date);
    console.log('  Time:', appointment.time);

    // Send confirmation email
    console.log('\n📧 Sending confirmation email...');
    await sendBookingReceipt(appointment);

    console.log('\n✅ Test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

bookTestAppointment();
