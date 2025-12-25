const admin = require('firebase-admin');
const { NOTIFICATION_TYPES } = require('../utils/constants');

/**
 * Initialize Firebase Admin SDK
 * Make sure to add your Firebase service account key
 */
const initializeFirebase = () => {
  if (!admin.apps.length) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
        })
      });
      console.log('Firebase initialized successfully');
    } catch (error) {
      console.error('Firebase initialization error:', error);
    }
  }
};

// Initialize Firebase
initializeFirebase();

/**
 * Send push notification to a single device
 * @param {String} deviceToken - FCM device token
 * @param {Object} notification - Notification details
 * @returns {Promise}
 */
const sendPushNotification = async (deviceToken, notification) => {
  const { title, body, data = {} } = notification;

  const message = {
    notification: {
      title,
      body
    },
    data: {
      ...data,
      timestamp: Date.now().toString()
    },
    token: deviceToken,
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
        clickAction: 'FLUTTER_NOTIFICATION_CLICK'
      }
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
          badge: 1
        }
      }
    }
  };

  try {
    const response = await admin.messaging().send(message);
    console.log('Notification sent successfully:', response);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

/**
 * Send push notification to multiple devices
 * @param {Array} deviceTokens - Array of FCM device tokens
 * @param {Object} notification - Notification details
 * @returns {Promise}
 */
const sendMulticastNotification = async (deviceTokens, notification) => {
  const { title, body, data = {} } = notification;

  const message = {
    notification: {
      title,
      body
    },
    data: {
      ...data,
      timestamp: Date.now().toString()
    },
    tokens: deviceTokens,
    android: {
      priority: 'high',
      notification: {
        sound: 'default'
      }
    },
    apns: {
      payload: {
        aps: {
          sound: 'default'
        }
      }
    }
  };

  try {
    const response = await admin.messaging().sendMulticast(message);
    console.log(`Successfully sent ${response.successCount} notifications`);
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount
    };
  } catch (error) {
    console.error('Error sending multicast notification:', error);
    throw error;
  }
};

/**
 * Send notification to a topic
 * @param {String} topic - Topic name
 * @param {Object} notification - Notification details
 * @returns {Promise}
 */
const sendTopicNotification = async (topic, notification) => {
  const { title, body, data = {} } = notification;

  const message = {
    notification: {
      title,
      body
    },
    data,
    topic,
    android: {
      priority: 'high',
      notification: {
        sound: 'default'
      }
    }
  };

  try {
    const response = await admin.messaging().send(message);
    console.log('Topic notification sent:', response);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('Error sending topic notification:', error);
    throw error;
  }
};

/**
 * Create in-app notification record
 * @param {Object} notificationData - Notification data
 * @returns {Object} Notification record
 */
const createInAppNotification = async (notificationData) => {
  const {
    userId,
    title,
    message,
    type,
    relatedId,
    priority = 'normal'
  } = notificationData;

  return {
    userId,
    title,
    message,
    type,
    relatedId,
    priority,
    isRead: false,
    createdAt: new Date()
  };
};

/**
 * Send case update notification
 * @param {Object} caseData - Case information
 * @param {String} clientToken - Client's device token
 */
const notifyCaseUpdate = async (caseData, clientToken) => {
  const notification = {
    title: 'Case Update',
    body: `Your case "${caseData.caseTitle}" has been updated`,
    data: {
      type: NOTIFICATION_TYPES.CASE_UPDATE,
      caseId: caseData.caseId,
      screen: 'CaseDetails'
    }
  };

  if (clientToken) {
    await sendPushNotification(clientToken, notification);
  }

  return await createInAppNotification({
    userId: caseData.clientId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.CASE_UPDATE,
    relatedId: caseData.caseId
  });
};

/**
 * Send appointment notification
 * @param {Object} appointmentData - Appointment information
 * @param {String} userToken - User's device token
 */
const notifyAppointment = async (appointmentData, userToken) => {
  const notification = {
    title: 'Appointment Reminder',
    body: `You have an appointment on ${new Date(appointmentData.appointmentDate).toLocaleString()}`,
    data: {
      type: NOTIFICATION_TYPES.APPOINTMENT,
      appointmentId: appointmentData.appointmentId,
      screen: 'AppointmentDetails'
    }
  };

  if (userToken) {
    await sendPushNotification(userToken, notification);
  }

  return await createInAppNotification({
    userId: appointmentData.userId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.APPOINTMENT,
    relatedId: appointmentData.appointmentId,
    priority: 'high'
  });
};

/**
 * Send payment notification
 * @param {Object} paymentData - Payment information
 * @param {String} userToken - User's device token
 */
const notifyPayment = async (paymentData, userToken) => {
  const notification = {
    title: 'Payment Confirmation',
    body: `Payment of ₹${paymentData.amount} has been ${paymentData.status}`,
    data: {
      type: NOTIFICATION_TYPES.PAYMENT,
      paymentId: paymentData.paymentId,
      screen: 'PaymentDetails'
    }
  };

  if (userToken) {
    await sendPushNotification(userToken, notification);
  }

  return await createInAppNotification({
    userId: paymentData.userId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.PAYMENT,
    relatedId: paymentData.paymentId
  });
};

/**
 * Send task assignment notification
 * @param {Object} taskData - Task information
 * @param {String} juniorToken - Junior advocate's device token
 */
const notifyTaskAssignment = async (taskData, juniorToken) => {
  const notification = {
    title: 'New Task Assigned',
    body: `You have been assigned: ${taskData.taskTitle}`,
    data: {
      type: NOTIFICATION_TYPES.TASK_ASSIGNED,
      taskId: taskData.taskId,
      screen: 'TaskDetails'
    }
  };

  if (juniorToken) {
    await sendPushNotification(juniorToken, notification);
  }

  return await createInAppNotification({
    userId: taskData.juniorAdvocateId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.TASK_ASSIGNED,
    relatedId: taskData.taskId,
    priority: 'high'
  });
};

/**
 * Send document upload notification
 * @param {Object} documentData - Document information
 * @param {String} userToken - User's device token
 */
const notifyDocumentUpload = async (documentData, userToken) => {
  const notification = {
    title: 'New Document Uploaded',
    body: `A new document has been uploaded for case: ${documentData.caseTitle}`,
    data: {
      type: NOTIFICATION_TYPES.DOCUMENT_UPLOADED,
      documentId: documentData.documentId,
      caseId: documentData.caseId,
      screen: 'DocumentViewer'
    }
  };

  if (userToken) {
    await sendPushNotification(userToken, notification);
  }

  return await createInAppNotification({
    userId: documentData.userId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.DOCUMENT_UPLOADED,
    relatedId: documentData.documentId
  });
};

/**
 * Send payment reminder notification
 * @param {Object} reminderData - Reminder information
 * @param {String} clientToken - Client's device token
 */
const notifyPaymentReminder = async (reminderData, clientToken) => {
  const notification = {
    title: 'Payment Reminder',
    body: `Payment of ₹${reminderData.amount} is due on ${new Date(reminderData.dueDate).toLocaleDateString()}`,
    data: {
      type: NOTIFICATION_TYPES.PAYMENT,
      invoiceId: reminderData.invoiceId,
      screen: 'PaymentPage'
    }
  };

  if (clientToken) {
    await sendPushNotification(clientToken, notification);
  }

  return await createInAppNotification({
    userId: reminderData.clientId,
    title: notification.title,
    message: notification.body,
    type: NOTIFICATION_TYPES.PAYMENT,
    relatedId: reminderData.invoiceId,
    priority: 'high'
  });
};

/**
 * Subscribe to topic
 * @param {Array} tokens - Device tokens
 * @param {String} topic - Topic name
 */
const subscribeToTopic = async (tokens, topic) => {
  try {
    const response = await admin.messaging().subscribeToTopic(tokens, topic);
    console.log(`Successfully subscribed to topic ${topic}`);
    return { success: true, response };
  } catch (error) {
    console.error('Error subscribing to topic:', error);
    throw error;
  }
};

/**
 * Unsubscribe from topic
 * @param {Array} tokens - Device tokens
 * @param {String} topic - Topic name
 */
const unsubscribeFromTopic = async (tokens, topic) => {
  try {
    const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);
    console.log(`Successfully unsubscribed from topic ${topic}`);
    return { success: true, response };
  } catch (error) {
    console.error('Error unsubscribing from topic:', error);
    throw error;
  }
};

module.exports = {
  sendPushNotification,
  sendMulticastNotification,
  sendTopicNotification,
  createInAppNotification,
  notifyCaseUpdate,
  notifyAppointment,
  notifyPayment,
  notifyTaskAssignment,
  notifyDocumentUpload,
  notifyPaymentReminder,
  subscribeToTopic,
  unsubscribeFromTopic
};