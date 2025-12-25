const cron = require('node-cron');
const { sendEmail } = require('../utils/emailService');
const { notifyPaymentReminder, notifyAppointment } = require('./notificationService');

/**
 * Scheduled reminder jobs
 */
const scheduledJobs = new Map();

/**
 * Initialize all reminder services
 */
const initializeReminders = () => {
  // Run payment reminders daily at 9 AM
  scheduleDailyPaymentReminders();
  
  // Run appointment reminders daily at 8 AM
  scheduleDailyAppointmentReminders();
  
  // Run hearing reminders daily at 7 AM
  scheduleDailyHearingReminders();
  
  // Run task deadline reminders daily at 10 AM
  scheduleDailyTaskReminders();
  
  console.log('All reminder services initialized');
};

/**
 * Schedule daily payment reminders
 * Runs every day at 9:00 AM
 */
const scheduleDailyPaymentReminders = () => {
  const job = cron.schedule('0 9 * * *', async () => {
    console.log('Running daily payment reminders...');
    try {
      await sendPaymentReminders();
    } catch (error) {
      console.error('Error in payment reminders:', error);
    }
  });

  scheduledJobs.set('paymentReminders', job);
  console.log('Payment reminders scheduled for 9:00 AM daily');
};

/**
 * Schedule daily appointment reminders
 * Runs every day at 8:00 AM
 */
const scheduleDailyAppointmentReminders = () => {
  const job = cron.schedule('0 8 * * *', async () => {
    console.log('Running daily appointment reminders...');
    try {
      await sendAppointmentReminders();
    } catch (error) {
      console.error('Error in appointment reminders:', error);
    }
  });

  scheduledJobs.set('appointmentReminders', job);
  console.log('Appointment reminders scheduled for 8:00 AM daily');
};

/**
 * Schedule daily hearing reminders
 * Runs every day at 7:00 AM
 */
const scheduleDailyHearingReminders = () => {
  const job = cron.schedule('0 7 * * *', async () => {
    console.log('Running daily hearing reminders...');
    try {
      await sendHearingReminders();
    } catch (error) {
      console.error('Error in hearing reminders:', error);
    }
  });

  scheduledJobs.set('hearingReminders', job);
  console.log('Hearing reminders scheduled for 7:00 AM daily');
};

/**
 * Schedule daily task deadline reminders
 * Runs every day at 10:00 AM
 */
const scheduleDailyTaskReminders = () => {
  const job = cron.schedule('0 10 * * *', async () => {
    console.log('Running daily task reminders...');
    try {
      await sendTaskDeadlineReminders();
    } catch (error) {
      console.error('Error in task reminders:', error);
    }
  });

  scheduledJobs.set('taskReminders', job);
  console.log('Task reminders scheduled for 10:00 AM daily');
};

/**
 * Send payment reminders for overdue/upcoming payments
 * This is a placeholder - you'll need to implement database queries
 */
const sendPaymentReminders = async () => {
  // TODO: Query database for payments due in next 3 days or overdue
  
  const overduePayments = []; // Get from database
  const upcomingPayments = []; // Get from database

  let remindersSent = 0;

  // Send overdue payment reminders
  for (const payment of overduePayments) {
    try {
      const subject = 'Urgent: Payment Overdue';
      const html = `
        <h2>Dear ${payment.client.name},</h2>
        <p>This is a reminder that your payment is <strong>overdue</strong>.</p>
        <p><strong>Amount Due:</strong> ₹${payment.amount}</p>
        <p><strong>Due Date:</strong> ${new Date(payment.dueDate).toLocaleDateString()}</p>
        <p><strong>Days Overdue:</strong> ${calculateDaysOverdue(payment.dueDate)}</p>
        <p>Please make the payment immediately to avoid any inconvenience.</p>
        <p>Best regards,<br/>AdvocateAutomated Team</p>
      `;

      await sendEmail({
        to: payment.client.email,
        subject,
        html
      });

      // Send push notification if token available
      if (payment.client.deviceToken) {
        await notifyPaymentReminder(
          {
            clientId: payment.clientId,
            amount: payment.amount,
            dueDate: payment.dueDate,
            invoiceId: payment._id
          },
          payment.client.deviceToken
        );
      }

      remindersSent++;
    } catch (error) {
      console.error(`Failed to send reminder for payment ${payment._id}:`, error);
    }
  }

  // Send upcoming payment reminders (3 days before due)
  for (const payment of upcomingPayments) {
    try {
      const subject = 'Payment Reminder';
      const html = `
        <h2>Dear ${payment.client.name},</h2>
        <p>This is a friendly reminder about your upcoming payment.</p>
        <p><strong>Amount Due:</strong> ₹${payment.amount}</p>
        <p><strong>Due Date:</strong> ${new Date(payment.dueDate).toLocaleDateString()}</p>
        <p>Please ensure timely payment.</p>
        <p>Best regards,<br/>AdvocateAutomated Team</p>
      `;

      await sendEmail({
        to: payment.client.email,
        subject,
        html
      });

      remindersSent++;
    } catch (error) {
      console.error(`Failed to send reminder for payment ${payment._id}:`, error);
    }
  }

  console.log(`Payment reminders sent: ${remindersSent}`);
  return remindersSent;
};

/**
 * Send appointment reminders for upcoming appointments
 */
const sendAppointmentReminders = async () => {
  // TODO: Query database for appointments in next 24 hours
  
  const upcomingAppointments = []; // Get from database

  let remindersSent = 0;

  for (const appointment of upcomingAppointments) {
    try {
      const subject = 'Appointment Reminder';
      const html = `
        <h2>Dear ${appointment.client.name},</h2>
        <p>This is a reminder about your upcoming appointment.</p>
        <p><strong>Advocate:</strong> ${appointment.advocate.name}</p>
        <p><strong>Date & Time:</strong> ${new Date(appointment.appointmentDate).toLocaleString()}</p>
        <p><strong>Type:</strong> ${appointment.appointmentType}</p>
        <p>Please be on time for your appointment.</p>
        <p>Best regards,<br/>AdvocateAutomated Team</p>
      `;

      // Send to client
      await sendEmail({
        to: appointment.client.email,
        subject,
        html
      });

      // Send push notification to client
      if (appointment.client.deviceToken) {
        await notifyAppointment(
          {
            userId: appointment.clientId,
            appointmentId: appointment._id,
            appointmentDate: appointment.appointmentDate
          },
          appointment.client.deviceToken
        );
      }

      // Also remind the advocate
      await sendEmail({
        to: appointment.advocate.email,
        subject: 'Appointment Reminder',
        html: `
          <h2>Dear ${appointment.advocate.name},</h2>
          <p>Reminder: You have an appointment scheduled.</p>
          <p><strong>Client:</strong> ${appointment.client.name}</p>
          <p><strong>Date & Time:</strong> ${new Date(appointment.appointmentDate).toLocaleString()}</p>
          <p><strong>Type:</strong> ${appointment.appointmentType}</p>
        `
      });

      remindersSent++;
    } catch (error) {
      console.error(`Failed to send reminder for appointment ${appointment._id}:`, error);
    }
  }

  console.log(`Appointment reminders sent: ${remindersSent}`);
  return remindersSent;
};

/**
 * Send hearing reminders for upcoming court hearings
 */
const sendHearingReminders = async () => {
  // TODO: Query database for hearings in next 2 days
  
  const upcomingHearings = []; // Get from database

  let remindersSent = 0;

  for (const hearing of upcomingHearings) {
    try {
      const daysUntilHearing = calculateDaysUntil(hearing.nextHearingDate);
      
      const subject = `Court Hearing Reminder - ${daysUntilHearing} day(s) away`;
      const html = `
        <h2>Dear ${hearing.advocate.name},</h2>
        <p>This is a reminder about an upcoming court hearing.</p>
        <p><strong>Case:</strong> ${hearing.caseTitle}</p>
        <p><strong>Case Number:</strong> ${hearing.caseNumber}</p>
        <p><strong>Court:</strong> ${hearing.courtName}</p>
        <p><strong>Hearing Date:</strong> ${new Date(hearing.nextHearingDate).toLocaleString()}</p>
        <p><strong>Client:</strong> ${hearing.client.name}</p>
        <p>Please ensure all documents are prepared.</p>
        <p>Best regards,<br/>AdvocateAutomated Team</p>
      `;

      // Send to advocate
      await sendEmail({
        to: hearing.advocate.email,
        subject,
        html
      });

      // Send to client
      await sendEmail({
        to: hearing.client.email,
        subject: 'Court Hearing Reminder',
        html: `
          <h2>Dear ${hearing.client.name},</h2>
          <p>Reminder: Your case hearing is scheduled.</p>
          <p><strong>Case:</strong> ${hearing.caseTitle}</p>
          <p><strong>Date:</strong> ${new Date(hearing.nextHearingDate).toLocaleString()}</p>
          <p><strong>Court:</strong> ${hearing.courtName}</p>
          <p>Please be present or ensure proper representation.</p>
        `
      });

      remindersSent++;
    } catch (error) {
      console.error(`Failed to send hearing reminder for case ${hearing._id}:`, error);
    }
  }

  console.log(`Hearing reminders sent: ${remindersSent}`);
  return remindersSent;
};

/**
 * Send task deadline reminders to junior advocates
 */
const sendTaskDeadlineReminders = async () => {
  // TODO: Query database for tasks with deadlines in next 2 days
  
  const upcomingTasks = []; // Get from database

  let remindersSent = 0;

  for (const task of upcomingTasks) {
    try {
      const daysUntilDeadline = calculateDaysUntil(task.deadline);
      const isUrgent = daysUntilDeadline <= 1;

      const subject = isUrgent 
        ? `URGENT: Task Deadline - ${task.taskTitle}`
        : `Task Deadline Reminder - ${task.taskTitle}`;

      const html = `
        <h2>Dear ${task.juniorAdvocate.name},</h2>
        <p style="${isUrgent ? 'color: red; font-weight: bold;' : ''}">
          ${isUrgent ? 'URGENT: ' : ''}Task deadline approaching!
        </p>
        <p><strong>Task:</strong> ${task.taskTitle}</p>
        <p><strong>Case:</strong> ${task.case.caseTitle}</p>
        <p><strong>Deadline:</strong> ${new Date(task.deadline).toLocaleString()}</p>
        <p><strong>Days Remaining:</strong> ${daysUntilDeadline}</p>
        <p><strong>Current Status:</strong> ${task.status}</p>
        <p><strong>Progress:</strong> ${task.progress || 0}%</p>
        <p>Please ensure this task is completed before the deadline.</p>
        <p>Best regards,<br/>AdvocateAutomated Team</p>
      `;

      await sendEmail({
        to: task.juniorAdvocate.email,
        subject,
        html
      });

      remindersSent++;
    } catch (error) {
      console.error(`Failed to send task reminder for task ${task._id}:`, error);
    }
  }

  console.log(`Task reminders sent: ${remindersSent}`);
  return remindersSent;
};

/**
 * Calculate days overdue
 * @param {Date} dueDate - Due date
 * @returns {Number} Days overdue
 */
const calculateDaysOverdue = (dueDate) => {
  const now = new Date();
  const due = new Date(dueDate);
  const diffTime = now - due;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

/**
 * Calculate days until a date
 * @param {Date} targetDate - Target date
 * @returns {Number} Days until date
 */
const calculateDaysUntil = (targetDate) => {
  const now = new Date();
  const target = new Date(targetDate);
  const diffTime = target - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

/**
 * Stop a specific reminder job
 * @param {String} jobName - Name of the job to stop
 */
const stopReminderJob = (jobName) => {
  const job = scheduledJobs.get(jobName);
  if (job) {
    job.stop();
    scheduledJobs.delete(jobName);
    console.log(`Stopped reminder job: ${jobName}`);
  }
};

/**
 * Stop all reminder jobs
 */
const stopAllReminders = () => {
  scheduledJobs.forEach((job, name) => {
    job.stop();
    console.log(`Stopped reminder job: ${name}`);
  });
  scheduledJobs.clear();
  console.log('All reminder jobs stopped');
};

/**
 * Send immediate reminder for a specific payment
 * @param {Object} paymentData - Payment information
 */
const sendImmediatePaymentReminder = async (paymentData) => {
  const { client, amount, dueDate, invoiceId } = paymentData;

  const subject = 'Payment Reminder';
  const html = `
    <h2>Dear ${client.name},</h2>
    <p>This is a reminder about your pending payment.</p>
    <p><strong>Amount Due:</strong> ₹${amount}</p>
    <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
    <p>Please make the payment at your earliest convenience.</p>
    <p>Best regards,<br/>AdvocateAutomated Team</p>
  `;

  await sendEmail({
    to: client.email,
    subject,
    html
  });

  if (client.deviceToken) {
    await notifyPaymentReminder(
      { clientId: client._id, amount, dueDate, invoiceId },
      client.deviceToken
    );
  }
};

module.exports = {
  initializeReminders,
  sendPaymentReminders,
  sendAppointmentReminders,
  sendHearingReminders,
  sendTaskDeadlineReminders,
  stopReminderJob,
  stopAllReminders,
  sendImmediatePaymentReminder,
  calculateDaysOverdue,
  calculateDaysUntil
};