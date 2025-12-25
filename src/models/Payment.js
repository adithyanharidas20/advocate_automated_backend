const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  advocateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Advocate ID is required']
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: [true, 'Case ID is required']
  },
  invoiceNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    uppercase: true
  },
  paymentType: {
    type: String,
    enum: [
      'Consultation Fee',
      'Retainer Fee',
      'Court Fee',
      'Documentation Fee',
      'Success Fee',
      'Advance Payment',
      'Final Payment',
      'Other'
    ],
    default: 'Consultation Fee'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: [
      'Credit Card',
      'Debit Card',
      'UPI',
      'Net Banking',
      'Wallet',
      'Cash',
      'Cheque',
      'Bank Transfer',
      'Other'
    ],
    required: [true, 'Payment method is required']
  },
  transactionId: {
    type: String,
    trim: true,
    sparse: true,
    index: true
  },
  paymentGateway: {
    type: String,
    enum: ['Razorpay', 'Stripe', 'PayPal', 'Paytm', 'PhonePe', 'Google Pay', 'Manual', 'Other'],
    default: 'Manual'
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  dueDate: {
    type: Date
  },
  paidAt: {
    type: Date
  },
  taxDetails: {
    gstAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    gstPercentage: {
      type: Number,
      default: 18,
      min: 0,
      max: 100
    },
    cgst: {
      type: Number,
      default: 0,
      min: 0
    },
    sgst: {
      type: Number,
      default: 0,
      min: 0
    },
    igst: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  breakdown: [{
    description: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  netAmount: {
    type: Number,
    min: 0
  },
  totalAmount: {
    type: Number,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  invoice: {
    url: {
      type: String
    },
    generatedAt: {
      type: Date
    },
    sentToClient: {
      type: Boolean,
      default: false
    }
  },
  receipt: {
    url: {
      type: String
    },
    generatedAt: {
      type: Date
    },
    receiptNumber: {
      type: String
    }
  },
  refund: {
    amount: {
      type: Number,
      min: 0
    },
    reason: {
      type: String
    },
    refundedAt: {
      type: Date
    },
    refundTransactionId: {
      type: String
    },
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed']
    }
  },
  paymentReminders: [{
    sentAt: {
      type: Date,
      default: Date.now
    },
    method: {
      type: String,
      enum: ['email', 'sms', 'notification']
    }
  }],
  notes: [{
    note: {
      type: String,
      required: true,
      maxlength: 1000
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  metadata: {
    type: Map,
    of: String
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringSchedule: {
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly']
    },
    nextPaymentDate: {
      type: Date
    },
    endDate: {
      type: Date
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
paymentSchema.index({ clientId: 1, paymentStatus: 1 });
paymentSchema.index({ advocateId: 1, paymentStatus: 1 });
paymentSchema.index({ caseId: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ invoiceNumber: 1 });
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ dueDate: 1, paymentStatus: 1 });

// Virtual for checking if payment is overdue
paymentSchema.virtual('isOverdue').get(function() {
  return this.paymentStatus === 'pending' && 
         this.dueDate && 
         new Date() > this.dueDate;
});

// Virtual for days overdue
paymentSchema.virtual('daysOverdue').get(function() {
  if (!this.isOverdue) return 0;
  const now = new Date();
  const diff = now - this.dueDate;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
});

// Method to calculate total amount with tax
paymentSchema.methods.calculateTotalAmount = function() {
  const baseAmount = this.amount - (this.discountAmount || 0);
  const gstAmount = (baseAmount * (this.taxDetails.gstPercentage || 0)) / 100;
  
  this.netAmount = baseAmount;
  this.taxDetails.gstAmount = gstAmount;
  this.totalAmount = baseAmount + gstAmount;
  
  if (this.taxDetails.igst > 0) {
    this.taxDetails.cgst = 0;
    this.taxDetails.sgst = 0;
  } else {
    this.taxDetails.cgst = gstAmount / 2;
    this.taxDetails.sgst = gstAmount / 2;
  }
  
  return this.totalAmount;
};

// Method to mark payment as completed
paymentSchema.methods.markAsCompleted = async function(transactionId) {
  this.paymentStatus = 'completed';
  this.paidAt = new Date();
  if (transactionId) {
    this.transactionId = transactionId;
  }
  await this.save();
  return this;
};

// Method to mark payment as failed
paymentSchema.methods.markAsFailed = async function(reason) {
  this.paymentStatus = 'failed';
  await this.addNote('system', `Payment failed: ${reason}`);
  await this.save();
  return this;
};

// Method to process refund
paymentSchema.methods.processRefund = async function(amount, reason) {
  this.paymentStatus = 'refunded';
  this.refund = {
    amount: amount || this.totalAmount,
    reason,
    refundedAt: new Date(),
    refundStatus: 'pending'
  };
  await this.save();
  return this;
};

// Method to add note
paymentSchema.methods.addNote = async function(userId, noteText) {
  this.notes.push({
    note: noteText,
    addedBy: userId,
    addedAt: new Date()
  });
  await this.save();
  return this;
};

// Method to send payment reminder
paymentSchema.methods.sendReminder = async function(method = 'email') {
  this.paymentReminders.push({
    sentAt: new Date(),
    method
  });
  await this.save();
  return this;
};

// Pre-save hook to generate invoice number
paymentSchema.pre('save', async function(next) {
  if (!this.invoiceNumber && this.isNew) {
    const count = await mongoose.model('Payment').countDocuments();
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    this.invoiceNumber = `INV${year}${month}${String(count + 1).padStart(6, '0')}`;
  }
  
  if (this.isModified('amount') || this.isModified('discountAmount') || this.isModified('taxDetails.gstPercentage')) {
    this.calculateTotalAmount();
  }
  
  next();
});

module.exports =
  mongoose.models.Case || mongoose.model('Payment', paymentSchema);
