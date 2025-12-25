const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

/**
 * Ensure reports directory exists
 */
const reportsDir = './reports';
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

/**
 * Generate Case Progress Report (PDF)
 * @param {Object} caseData - Case information
 * @param {String} advocateName - Advocate name
 * @returns {String} File path
 */
const generateCaseProgressReport = async (caseData, advocateName) => {
  return new Promise((resolve, reject) => {
    const fileName = `case_report_${caseData.caseNumber}_${Date.now()}.pdf`;
    const filePath = path.join(reportsDir, fileName);
    
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('Case Progress Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' });
    doc.moveDown(2);

    // Case Details
    doc.fontSize(14).text('Case Information', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11)
      .text(`Case Number: ${caseData.caseNumber}`)
      .text(`Case Title: ${caseData.caseTitle}`)
      .text(`Case Type: ${caseData.caseType}`)
      .text(`Status: ${caseData.status}`)
      .text(`Filing Date: ${new Date(caseData.filingDate).toLocaleDateString()}`)
      .text(`Court Name: ${caseData.courtName}`)
      .text(`Advocate: ${advocateName}`);
    doc.moveDown(2);

    // Client Details
    if (caseData.client) {
      doc.fontSize(14).text('Client Information', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11)
        .text(`Name: ${caseData.client.name}`)
        .text(`Email: ${caseData.client.email}`)
        .text(`Phone: ${caseData.client.phone}`);
      doc.moveDown(2);
    }

    // Case Description
    doc.fontSize(14).text('Case Description', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text(caseData.description, { align: 'justify' });
    doc.moveDown(2);

    // Hearing History
    if (caseData.hearings && caseData.hearings.length > 0) {
      doc.fontSize(14).text('Hearing History', { underline: true });
      doc.moveDown(0.5);
      caseData.hearings.forEach((hearing, index) => {
        doc.fontSize(11)
          .text(`${index + 1}. Date: ${new Date(hearing.date).toLocaleDateString()}`)
          .text(`   Notes: ${hearing.notes}`)
          .moveDown(0.5);
      });
      doc.moveDown();
    }

    // Next Hearing
    if (caseData.nextHearingDate) {
      doc.fontSize(14).text('Upcoming Hearing', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11).text(`Next Hearing: ${new Date(caseData.nextHearingDate).toLocaleDateString()}`);
    }

    // Footer
    doc.moveDown(3);
    doc.fontSize(9).text('This is a computer-generated document. No signature required.', {
      align: 'center',
      color: 'gray'
    });

    doc.end();

    stream.on('finish', () => {
      resolve(filePath);
    });

    stream.on('error', (error) => {
      reject(error);
    });
  });
};

/**
 * Generate Payment Report (Excel)
 * @param {Array} payments - Payment data
 * @param {Object} filters - Filter criteria
 * @returns {String} File path
 */
const generatePaymentReport = async (payments, filters = {}) => {
  const fileName = `payment_report_${Date.now()}.xlsx`;
  const filePath = path.join(reportsDir, fileName);

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Payment Report');

  // Set column headers
  worksheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Transaction ID', key: 'transactionId', width: 20 },
    { header: 'Client Name', key: 'clientName', width: 25 },
    { header: 'Case Number', key: 'caseNumber', width: 15 },
    { header: 'Amount (₹)', key: 'amount', width: 12 },
    { header: 'Payment Method', key: 'paymentMethod', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Description', key: 'description', width: 30 }
  ];

  // Style header row
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // Add data rows
  let totalAmount = 0;
  payments.forEach(payment => {
    worksheet.addRow({
      date: new Date(payment.paymentDate).toLocaleDateString(),
      transactionId: payment.transactionId,
      clientName: payment.client?.name || 'N/A',
      caseNumber: payment.case?.caseNumber || 'N/A',
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      description: payment.description || ''
    });

    if (payment.status === 'completed') {
      totalAmount += payment.amount;
    }
  });

  // Add summary row
  worksheet.addRow({});
  const summaryRow = worksheet.addRow({
    date: '',
    transactionId: '',
    clientName: '',
    caseNumber: 'TOTAL',
    amount: totalAmount,
    paymentMethod: '',
    status: '',
    description: ''
  });
  summaryRow.font = { bold: true };
  summaryRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFD700' }
  };

  await workbook.xlsx.writeFile(filePath);
  return filePath;
};

/**
 * Generate Task Completion Report
 * @param {Array} tasks - Task data
 * @param {String} juniorAdvocateId - Junior advocate ID
 * @returns {Object} Report data
 */
const generateTaskCompletionReport = (tasks) => {
  const report = {
    totalTasks: tasks.length,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    cancelledTasks: 0,
    overdueTasks: 0,
    onTimeTasks: 0,
    averageCompletionTime: 0,
    tasksByPriority: {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    },
    tasksByStatus: []
  };

  const completionTimes = [];
  const now = new Date();

  tasks.forEach(task => {
    // Count by status
    switch (task.status) {
      case 'completed':
        report.completedTasks++;
        if (task.completedAt && task.createdAt) {
          const timeTaken = (new Date(task.completedAt) - new Date(task.createdAt)) / (1000 * 60 * 60 * 24);
          completionTimes.push(timeTaken);
        }
        if (task.completedAt && task.deadline) {
          if (new Date(task.completedAt) <= new Date(task.deadline)) {
            report.onTimeTasks++;
          }
        }
        break;
      case 'pending':
        report.pendingTasks++;
        break;
      case 'in_progress':
        report.inProgressTasks++;
        break;
      case 'cancelled':
        report.cancelledTasks++;
        break;
    }

    // Count overdue tasks
    if (task.status !== 'completed' && task.deadline && new Date(task.deadline) < now) {
      report.overdueTasks++;
    }

    // Count by priority
    if (task.priority) {
      report.tasksByPriority[task.priority]++;
    }
  });

  // Calculate average completion time
  if (completionTimes.length > 0) {
    const sum = completionTimes.reduce((a, b) => a + b, 0);
    report.averageCompletionTime = (sum / completionTimes.length).toFixed(2);
  }

  // Calculate completion rate
  report.completionRate = report.totalTasks > 0
    ? ((report.completedTasks / report.totalTasks) * 100).toFixed(2)
    : 0;

  return report;
};

/**
 * Generate Financial Summary Report
 * @param {Array} payments - Payment data
 * @param {Object} dateRange - Date range filter
 * @returns {Object} Financial summary
 */
const generateFinancialSummary = (payments, dateRange = {}) => {
  const summary = {
    totalRevenue: 0,
    totalPending: 0,
    totalReceived: 0,
    totalRefunded: 0,
    paymentsByMethod: {
      cash: 0,
      card: 0,
      upi: 0,
      netbanking: 0,
      cheque: 0
    },
    paymentsByStatus: {
      completed: 0,
      pending: 0,
      failed: 0,
      refunded: 0
    },
    monthlyRevenue: [],
    topClients: []
  };

  const clientRevenue = {};

  payments.forEach(payment => {
    // Filter by date range if provided
    if (dateRange.startDate && dateRange.endDate) {
      const paymentDate = new Date(payment.paymentDate);
      if (paymentDate < new Date(dateRange.startDate) || paymentDate > new Date(dateRange.endDate)) {
        return;
      }
    }

    // Total revenue
    summary.totalRevenue += payment.amount;

    // By status
    switch (payment.status) {
      case 'completed':
        summary.totalReceived += payment.amount;
        summary.paymentsByStatus.completed++;
        break;
      case 'pending':
        summary.totalPending += payment.amount;
        summary.paymentsByStatus.pending++;
        break;
      case 'failed':
        summary.paymentsByStatus.failed++;
        break;
      case 'refunded':
        summary.totalRefunded += payment.amount;
        summary.paymentsByStatus.refunded++;
        break;
    }

    // By payment method
    if (payment.paymentMethod && summary.paymentsByMethod[payment.paymentMethod] !== undefined) {
      summary.paymentsByMethod[payment.paymentMethod] += payment.amount;
    }

    // Track client revenue
    if (payment.clientId) {
      if (!clientRevenue[payment.clientId]) {
        clientRevenue[payment.clientId] = {
          clientId: payment.clientId,
          clientName: payment.client?.name || 'Unknown',
          totalAmount: 0
        };
      }
      clientRevenue[payment.clientId].totalAmount += payment.amount;
    }
  });

  // Get top 5 clients by revenue
  summary.topClients = Object.values(clientRevenue)
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 5);

  return summary;
};

/**
 * Generate Advocate Performance Report
 * @param {Object} advocateData - Advocate data with cases, payments, etc.
 * @returns {Object} Performance metrics
 */
const generateAdvocatePerformanceReport = (advocateData) => {
  const { cases, payments, tasks, clients } = advocateData;

  const performance = {
    totalCases: cases.length,
    activeCases: cases.filter(c => c.status === 'ongoing').length,
    wonCases: cases.filter(c => c.status === 'won').length,
    lostCases: cases.filter(c => c.status === 'lost').length,
    closedCases: cases.filter(c => c.status === 'closed').length,
    totalClients: clients.length,
    totalRevenue: 0,
    pendingPayments: 0,
    tasksCompleted: tasks.filter(t => t.status === 'completed').length,
    tasksPending: tasks.filter(t => t.status === 'pending').length,
    casesByType: {},
    successRate: 0
  };

  // Calculate revenue
  payments.forEach(payment => {
    if (payment.status === 'completed') {
      performance.totalRevenue += payment.amount;
    } else if (payment.status === 'pending') {
      performance.pendingPayments += payment.amount;
    }
  });

  // Cases by type
  cases.forEach(caseItem => {
    if (!performance.casesByType[caseItem.caseType]) {
      performance.casesByType[caseItem.caseType] = 0;
    }
    performance.casesByType[caseItem.caseType]++;
  });

  // Calculate success rate
  const decidedCases = performance.wonCases + performance.lostCases;
  if (decidedCases > 0) {
    performance.successRate = ((performance.wonCases / decidedCases) * 100).toFixed(2);
  }

  return performance;
};

/**
 * Generate Case Analytics
 * @param {Array} cases - All cases
 * @returns {Object} Analytics data
 */
const generateCaseAnalytics = (cases) => {
  const analytics = {
    totalCases: cases.length,
    casesByStatus: {},
    casesByType: {},
    casesByPriority: {},
    averageCaseDuration: 0,
    upcomingHearings: []
  };

  const caseDurations = [];
  const now = new Date();

  cases.forEach(caseItem => {
    // By status
    analytics.casesByStatus[caseItem.status] = (analytics.casesByStatus[caseItem.status] || 0) + 1;

    // By type
    analytics.casesByType[caseItem.caseType] = (analytics.casesByType[caseItem.caseType] || 0) + 1;

    // By priority
    if (caseItem.priority) {
      analytics.casesByPriority[caseItem.priority] = (analytics.casesByPriority[caseItem.priority] || 0) + 1;
    }

    // Calculate duration for closed cases
    if (caseItem.status === 'closed' && caseItem.filingDate && caseItem.closedDate) {
      const duration = (new Date(caseItem.closedDate) - new Date(caseItem.filingDate)) / (1000 * 60 * 60 * 24);
      caseDurations.push(duration);
    }

    // Upcoming hearings
    if (caseItem.nextHearingDate && new Date(caseItem.nextHearingDate) > now) {
      analytics.upcomingHearings.push({
        caseNumber: caseItem.caseNumber,
        caseTitle: caseItem.caseTitle,
        hearingDate: caseItem.nextHearingDate
      });
    }
  });

  // Average case duration
  if (caseDurations.length > 0) {
    const sum = caseDurations.reduce((a, b) => a + b, 0);
    analytics.averageCaseDuration = (sum / caseDurations.length).toFixed(2);
  }

  // Sort upcoming hearings by date
  analytics.upcomingHearings.sort((a, b) => new Date(a.hearingDate) - new Date(b.hearingDate));

  return analytics;
};

module.exports = {
  generateCaseProgressReport,
  generatePaymentReport,
  generateTaskCompletionReport,
  generateFinancialSummary,
  generateAdvocatePerformanceReport,
  generateCaseAnalytics
};