const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseTitle: {
    type: String,
    required: [true, 'Case title is required'],
    trim: true,
    minlength: [5, 'Case title must be at least 5 characters']
  },
  caseNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  caseType: {
    type: String,
    required: [true, 'Case type is required'],
    enum: [
      'Criminal',
      'Civil',
      'Corporate',
      'Family',
      'Tax',
      'Labour',
      'Property',
      'Constitutional',
      'Intellectual Property',
      'Cyber Crime',
      'Immigration',
      'Environmental',
      'Consumer Protection',
      'Arbitration',
      'Other'
    ]
  },
  advocateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Advocate ID is required']
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'pending', 'in_progress', 'on_hold', 'won', 'lost'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  hearingDates: [{
    date: {
      type: Date,
      required: true
    },
    time: {
      type: String,
      required: true
    },
    court: {
      type: String,
      trim: true
    },
    judge: {
      type: String,
      trim: true
    },
    purpose: {
      type: String,
      trim: true
    },
    outcome: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      maxlength: 1000
    },
    isCompleted: {
      type: Boolean,
      default: false
    }
  }],
  description: {
    type: String,
    required: [true, 'Case description is required'],
    minlength: [20, 'Description must be at least 20 characters']
  },
  facts: {
    type: String,
    maxlength: 5000
  },
  legalIssues: {
    type: String,
    maxlength: 3000
  },
  court: {
    name: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    level: {
      type: String,
      enum: ['District Court', 'High Court', 'Supreme Court', 'Tribunal', 'Other']
    }
  },
  opposingParty: {
    name: {
      type: String,
      trim: true
    },
    advocate: {
      type: String,
      trim: true
    },
    contact: {
      type: String,
      trim: true
    }
  },
  filingDate: {
    type: Date,
    default: Date.now
  },
  closureDate: {
    type: Date
  },
  estimatedValue: {
    type: Number,
    min: 0
  },
  actualValue: {
    type: Number,
    min: 0
  },
  caseHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    event: {
      type: String,
      required: true
    },
    details: {
      type: String
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  documents: [{
    name: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  isArchived: {
    type: Boolean,
    default: false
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
caseSchema.index({ advocateId: 1, status: 1 });
caseSchema.index({ clientId: 1 });
caseSchema.index({ caseType: 1, status: 1 });
caseSchema.index({ filingDate: -1 });

// Virtual for case duration
caseSchema.virtual('duration').get(function() {
  const endDate = this.closureDate || new Date();
  return Math.floor((endDate - this.filingDate) / (1000 * 60 * 60 * 24));
});

// Virtual for next hearing
caseSchema.virtual('nextHearing').get(function() {
  const now = new Date();
  const upcomingHearings = this.hearingDates
    .filter(h => new Date(h.date) > now && !h.isCompleted)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  return upcomingHearings[0] || null;
});

// Method to add case history
caseSchema.methods.addHistory = async function(event, details, userId) {
  this.caseHistory.push({
    event,
    details,
    updatedBy: userId,
    date: new Date()
  });
  await this.save();
  return this;
};

// Method to update case status
caseSchema.methods.updateStatus = async function(newStatus, userId) {
  const oldStatus = this.status;
  this.status = newStatus;
  
  if (newStatus === 'closed' || newStatus === 'won' || newStatus === 'lost') {
    this.closureDate = new Date();
  }
  
  await this.addHistory(
    'Status Updated',
    `Status changed from ${oldStatus} to ${newStatus}`,
    userId
  );
  
  return this;
};

// Pre-save hook to generate case number
caseSchema.pre('save', async function(next) {
  if (!this.caseNumber && this.isNew) {
    const count = await mongoose.model('Case').countDocuments();
    const year = new Date().getFullYear();
    this.caseNumber = `CASE${year}${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports =
  mongoose.models.Case || mongoose.model('Case', caseSchema);
