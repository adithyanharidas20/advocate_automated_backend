const nodemailer = require('nodemailer');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * Send email
 * @param {Object} options - Email options
 * @returns {Promise}
 */
const sendEmail = async (options) => {
  const mailOptions = {
    from: `${process.env.EMAIL_FROM_NAME || 'AdvocateAutomated'} <${process.env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Send advocate approval email
 */
const sendAdvocateApprovalEmail = async (advocateEmail, advocateName) => {
  const subject = 'Your Advocate Account Has Been Approved';
  const html = `
    <h2>Congratulations ${advocateName}!</h2>
    <p>Your advocate account has been approved by the admin.</p>
    <p>You can now log in and start managing your cases and clients.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: advocateEmail,
    subject,
    html
  });
};

/**
 * Send advocate rejection email
 */
const sendAdvocateRejectionEmail = async (advocateEmail, advocateName, reason) => {
  const subject = 'Advocate Account Application Update';
  const html = `
    <h2>Dear ${advocateName},</h2>
    <p>We regret to inform you that your advocate account application has been rejected.</p>
    ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
    <p>If you have any questions, please contact our support team.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: advocateEmail,
    subject,
    html
  });
};

/**
 * Send appointment booking confirmation
 */
const sendAppointmentConfirmation = async (clientEmail, clientName, advocateName, appointmentDate) => {
  const subject = 'Appointment Booking Confirmation';
  const html = `
    <h2>Dear ${clientName},</h2>
    <p>Your appointment has been successfully booked.</p>
    <p><strong>Advocate:</strong> ${advocateName}</p>
    <p><strong>Date:</strong> ${new Date(appointmentDate).toLocaleString()}</p>
    <p>Please keep this confirmation for your records.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: clientEmail,
    subject,
    html
  });
};

/**
 * Send payment confirmation
 */
const sendPaymentConfirmation = async (clientEmail, clientName, amount, transactionId) => {
  const subject = 'Payment Confirmation';
  const html = `
    <h2>Dear ${clientName},</h2>
    <p>Your payment has been successfully processed.</p>
    <p><strong>Amount:</strong> ₹${amount}</p>
    <p><strong>Transaction ID:</strong> ${transactionId}</p>
    <p>Thank you for your payment.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: clientEmail,
    subject,
    html
  });
};

/**
 * Send payment reminder
 */
const sendPaymentReminder = async (clientEmail, clientName, amount, dueDate) => {
  const subject = 'Payment Reminder';
  const html = `
    <h2>Dear ${clientName},</h2>
    <p>This is a reminder that you have an outstanding payment.</p>
    <p><strong>Amount Due:</strong> ₹${amount}</p>
    <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
    <p>Please make the payment at your earliest convenience.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: clientEmail,
    subject,
    html
  });
};

/**
 * Send task assignment email to junior advocate
 */
const sendTaskAssignmentEmail = async (juniorEmail, juniorName, taskTitle, deadline, seniorName) => {
  const subject = 'New Task Assigned';
  const html = `
    <h2>Dear ${juniorName},</h2>
    <p>A new task has been assigned to you by ${seniorName}.</p>
    <p><strong>Task:</strong> ${taskTitle}</p>
    <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
    <p>Please log in to view the complete details.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: juniorEmail,
    subject,
    html
  });
};

/**
 * Send case update notification to client
 */
const sendCaseUpdateEmail = async (clientEmail, clientName, caseTitle, updateMessage) => {
  const subject = 'Case Update Notification';
  const html = `
    <h2>Dear ${clientName},</h2>
    <p>There has been an update on your case: <strong>${caseTitle}</strong></p>
    <p><strong>Update:</strong> ${updateMessage}</p>
    <p>Please log in to view complete details.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  return sendEmail({
    to: clientEmail,
    subject,
    html
  });
};

module.exports = {
  sendEmail,
  sendAdvocateApprovalEmail,
  sendAdvocateRejectionEmail,
  sendAppointmentConfirmation,
  sendPaymentConfirmation,
  sendPaymentReminder,
  sendTaskAssignmentEmail,
  sendCaseUpdateEmail
};