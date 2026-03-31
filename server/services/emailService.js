const nodemailer = require('nodemailer');

let transporter = null;

// Initialize transporter - use Gmail if credentials provided, otherwise use Ethereal test
const initializeTransporter = async () => {
  if (transporter) return transporter;

  // Check if real Gmail credentials are provided
  if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your-email@gmail.com') {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
    console.log('📧 Email service initialized with Gmail');
  } else {
    // Use Ethereal test account for development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('🧪 Email service in TEST MODE (Ethereal)');
    console.log('Test email account:', testAccount.user);
  }

  return transporter;
};

const sendBookingReceipt = async (appointment) => {
  try {
    console.log('📧 Attempting to send booking receipt to:', appointment.email);
    const mailTransporter = await initializeTransporter();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
          .header h1 { margin: 0; font-size: 24px; }
          .details { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
          .detail-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #333; }
          .value { color: #666; }
          .status { display: inline-block; background: #ff9800; color: white; padding: 5px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; }
          .footer { margin-top: 30px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 PhysioCare - Appointment Booking Receipt</h1>
          </div>
          
          <p>Dear ${appointment.name},</p>
          
          <p>Thank you for booking an appointment with PhysioCare! Your appointment request has been received and is pending doctor's approval.</p>
          
          <div class="details">
            <div class="detail-row">
              <span class="label">Booking Reference:</span>
              <span class="value">${appointment._id}</span>
            </div>
            <div class="detail-row">
              <span class="label">Your Name:</span>
              <span class="value">${appointment.name}</span>
            </div>
            <div class="detail-row">
              <span class="label">Email:</span>
              <span class="value">${appointment.email}</span>
            </div>
            <div class="detail-row">
              <span class="label">Phone:</span>
              <span class="value">${appointment.phone || 'Not provided'}</span>
            </div>
            <div class="detail-row">
              <span class="label">Requested Date:</span>
              <span class="value">${appointment.date}</span>
            </div>
            <div class="detail-row">
              <span class="label">Requested Time:</span>
              <span class="value">${appointment.time}</span>
            </div>
            <div class="detail-row">
              <span class="label">Service Type:</span>
              <span class="value">${appointment.service}</span>
            </div>
            <div class="detail-row">
              <span class="label">Status:</span>
              <span class="status">PENDING APPROVAL</span>
            </div>
          </div>
          
          ${appointment.notes ? `
            <div class="details">
              <strong>Your Notes:</strong><br/>
              ${appointment.notes}
            </div>
          ` : ''}
          
          <p><strong>What happens next?</strong></p>
          <p>Our doctor will review your appointment request within 24 hours and send you a confirmation email with the assigned therapist and final appointment details.</p>
          
          <p>If you have any questions, please contact us.</p>
          
          <div class="footer">
            <p>PhysioCare Management System<br/>
            This is an automated email. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'PhysioCare <noreply@physiocare.com>',
      to: appointment.email,
      subject: `Appointment Booking Receipt - PhysioCare (Ref: ${appointment._id})`,
      html: htmlContent
    };

    const info = await mailTransporter.sendMail(mailOptions);
    console.log('\n✅ EMAIL SENT SUCCESSFULLY ✅');
    console.log('📧 To:', appointment.email);
    console.log('📨 Subject:', `Appointment Booking Receipt - PhysioCare (Ref: ${appointment._id})`);
    if (info.testMessageUrl) {
      console.log('🔗 TEST EMAIL PREVIEW:', info.testMessageUrl);
      console.log('   (Click link above to view email in browser)\n');
    }
    return true;
  } catch (error) {
    console.error('Error sending booking receipt:', error);
    return false;
  }
};

const sendApprovalEmail = async (appointment, therapistName) => {
  try {
    const mailTransporter = await initializeTransporter();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
          .header h1 { margin: 0; font-size: 24px; }
          .details { background: #f0f8f0; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd; }
          .detail-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #333; }
          .value { color: #666; }
          .status { display: inline-block; background: #4caf50; color: white; padding: 5px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; }
          .therapist-info { background: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; border-radius: 4px; margin: 15px 0; }
          .footer { margin-top: 30px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ Appointment Confirmed - PhysioCare</h1>
          </div>
          
          <p>Dear ${appointment.name},</p>
          
          <p>Great news! We're pleased to confirm that your appointment has been approved and scheduled.</p>
          
          <div class="details">
            <div class="detail-row">
              <span class="label">Booking Reference:</span>
              <span class="value">${appointment._id}</span>
            </div>
            <div class="detail-row">
              <span class="label">Your Name:</span>
              <span class="value">${appointment.name}</span>
            </div>
            <div class="detail-row">
              <span class="label">Email:</span>
              <span class="value">${appointment.email}</span>
            </div>
            <div class="detail-row">
              <span class="label">Phone:</span>
              <span class="value">${appointment.phone || 'Not provided'}</span>
            </div>
            <div class="detail-row">
              <span class="label">Appointment Date:</span>
              <span class="value"><strong>${appointment.date}</strong></span>
            </div>
            <div class="detail-row">
              <span class="label">Appointment Time:</span>
              <span class="value"><strong>${appointment.time}</strong></span>
            </div>
            <div class="detail-row">
              <span class="label">Service Type:</span>
              <span class="value">${appointment.service}</span>
            </div>
            <div class="detail-row">
              <span class="label">Status:</span>
              <span class="status">CONFIRMED</span>
            </div>
          </div>

          <div class="therapist-info">
            <strong>👨‍⚕️ Your Assigned Therapist:</strong><br/>
            <p style="margin: 10px 0 0 0; font-size: 16px; color: #4caf50;"><strong>${therapistName}</strong></p>
          </div>
          
          <p><strong>Important Information:</strong></p>
          <ul>
            <li>Please arrive 10 minutes early to complete any necessary paperwork</li>
            <li>Bring a valid ID and insurance card if applicable</li>
            <li>Wear comfortable clothing for the session</li>
            <li>If you need to reschedule, please let us know at least 24 hours in advance</li>
          </ul>
          
          <p>If you have any questions or need to cancel, please contact us as soon as possible.</p>
          
          <div class="footer">
            <p>PhysioCare Management System<br/>
            This is an automated email. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'PhysioCare <noreply@physiocare.com>',
      to: appointment.email,
      subject: `Appointment Confirmed - ${appointment.date} at ${appointment.time}`,
      html: htmlContent
    };

    const info = await mailTransporter.sendMail(mailOptions);
    console.log('\n✅ APPROVAL EMAIL SENT SUCCESSFULLY ✅');
    console.log('📧 To:', appointment.email);
    console.log('📨 Subject:', `Appointment Confirmed - ${appointment.date} at ${appointment.time}`);
    if (info.testMessageUrl) {
      console.log('🔗 TEST EMAIL PREVIEW:', info.testMessageUrl);
      console.log('   (Click link above to view email in browser)\n');
    }
    return true;
  } catch (error) {
    console.error('Error sending approval email:', error);
    return false;
  }
};

const sendRejectionEmail = async (appointment, reason = '') => {
  try {
    const mailTransporter = await initializeTransporter();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #f44336 0%, #da190b 100%); color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
          .header h1 { margin: 0; font-size: 24px; }
          .details { background: #ffebee; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f5ccc5; }
          .detail-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #333; }
          .value { color: #666; }
          .status { display: inline-block; background: #f44336; color: white; padding: 5px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; }
          .footer { margin-top: 30px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Appointment Update - PhysioCare</h1>
          </div>
          
          <p>Dear ${appointment.name},</p>
          
          <p>We regret to inform you that your appointment request has not been approved at this time.</p>
          
          <div class="details">
            <div class="detail-row">
              <span class="label">Booking Reference:</span>
              <span class="value">${appointment._id}</span>
            </div>
            <div class="detail-row">
              <span class="label">Requested Date:</span>
              <span class="value">${appointment.date}</span>
            </div>
            <div class="detail-row">
              <span class="label">Requested Time:</span>
              <span class="value">${appointment.time}</span>
            </div>
            <div class="detail-row">
              <span class="label">Status:</span>
              <span class="status">REJECTED</span>
            </div>
          </div>

          ${reason ? `
            <p><strong>Reason:</strong>${reason}</p>
          ` : ''}
          
          <p>We encourage you to try booking another appointment. Our team is here to help you schedule a time that works best for you.</p>
          
          <p>Please contact us for more information or to discuss alternative appointment times.</p>
          
          <div class="footer">
            <p>PhysioCare Management System<br/>
            This is an automated email. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'PhysioCare <noreply@physiocare.com>',
      to: appointment.email,
      subject: `Appointment Status Update - ${appointment._id}`,
      html: htmlContent
    };

    const info = await mailTransporter.sendMail(mailOptions);
    console.log('\n✅ REJECTION EMAIL SENT SUCCESSFULLY ✅');
    console.log('📧 To:', appointment.email);
    console.log('📨 Subject:', `Appointment Request Status Update - PhysioCare`);
    if (info.testMessageUrl) {
      console.log('🔗 TEST EMAIL PREVIEW:', info.testMessageUrl);
      console.log('   (Click link above to view email in browser)\n');
    }
    return true;
  } catch (error) {
    console.error('Error sending rejection email:', error);
    return false;
  }
};

module.exports = {
  sendBookingReceipt,
  sendApprovalEmail,
  sendRejectionEmail
};
