require('dotenv').config();
const { sendBookingReceipt } = require('./services/emailService');

const testAppointment = {
  _id: 'test-123',
  name: 'Test Patient',
  email: 'test@example.com',
  phone: '1234567890',
  date: '2024-04-15',
  time: '10:00',
  service: 'General assessment',
  notes: 'This is a test appointment'
};

console.log('🧪 Testing email service...');
console.log('Test appointment:', testAppointment);

sendBookingReceipt(testAppointment).then((result) => {
  console.log('✓ Email test completed. Result:', result);
  process.exit(0);
}).catch((error) => {
  console.error('❌ Email test failed:', error);
  process.exit(1);
});
