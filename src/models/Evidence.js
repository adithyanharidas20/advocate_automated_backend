const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: [true, 'Case ID is required']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploader ID is required']
  },
  evidenceTitle: {
    type: String,
    required: [true, 'Evidence title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters']
  },
  evidenceNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  description: {
    type: String,
    required: [true, 'Evidence description is required'],
    maxlength: 2000
  },
  fileUrl: {
    type: String,
    required: [true, 'File URL is required']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  fileType: {
    type: String,
    required: [true, 'File type is required'],
    enum: [
      'PDF',
      'Image',
      'Video',
      'Audio',
      'Document',
      'Spreadsheet',
      'Text',
      'Other'
    ]
  },
  mimeType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required'],
    min: 0
  },
  category: {
    type: String,
    enum: [
      'Physical Evidence',
      'Documentary Evidence',
      'Digital Evidence',
      'Witness Statement',
      'Expert Opinion',
      'Photographic Evidence',
      'Video Evidence',
      'Audio Recording',
      'Financial Records',
      'Medical Records',
      'Communication Records',
      'Other'
    ],
    default: 'Other'
  },
  evidenceType: {
    type: String,
    enum: [
      'Original',
      'Copy',
      'Certified Copy',
      'Digital Copy',
      'Photocopy'
    ],
    default: 'Original'
  },
  source: {
    type: String,
    trim: true,
    maxlength: 500
  },
  dateObtained: {
    type: Date,
    default: Date.now
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  verificationNotes: {
    type: String,
    maxlength: 1000
  },
  chainOfCustody: [{
    handedOverBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    handedOverTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    handoverDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    purpose: {
      type: String,
      required: true
    },
    notes: {
      type: String,
      maxlength: 500
    }
  }],
  accessPermissions: {
    type: [String],
    enum: ['advocate', 'junior', 'client', 'admin'],
    default: ['advocate', 'admin']
  },
  tags: [{
    type: String,
    trim: true
  }],
  relatedEvidence: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evidence'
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
  status: {
    type: String,
    enum: ['pending_review', 'approved', 'rejected', 'archived'],
    default: 'pending_review'
  },
  isConfidential: {
    type: Boolean,
    default: false
  },
  expiryDate: {
    type: Date
  },
  courtAcceptance: {
    isAccepted: {
      type: Boolean,
      default: false
    },
    acceptanceDate: {
      type: Date
    },
    courtNotes: {
      type: String,
      maxlength: 1000
    }
  },
  metadata: {
    type: Map,
    of: String
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: {
    type: Date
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
evidenceSchema.index({ caseId: 1, status: 1 });
evidenceSchema.index({ uploadedBy: 1 });
evidenceSchema.index({ category: 1, fileType: 1 });
evidenceSchema.index({ dateObtained: -1 });
evidenceSchema.index({ tags: 1 });

// Virtual for file size in readable format
evidenceSchema.virtual('fileSizeReadable').get(function() {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (this.fileSize === 0) return '0 Bytes';
  const i = Math.floor(Math.log(this.fileSize) / Math.log(1024));
  return Math.round(this.fileSize / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Method to verify evidence
evidenceSchema.methods.verify = async function(userId, notes) {
  this.isVerified = true;
  this.verifiedBy = userId;
  this.verifiedAt = new Date();
  this.verificationNotes = notes;
  this.status = 'approved';
  await this.save();
  return this;
};

// Method to add to chain of custody
evidenceSchema.methods.addToChainOfCustody = async function(fromUserId, toUserId, purpose, notes) {
  this.chainOfCustody.push({
    handedOverBy: fromUserId,
    handedOverTo: toUserId,
    handoverDate: new Date(),
    purpose,
    notes
  });
  await this.save();
  return this;
};

// Method to add note
evidenceSchema.methods.addNote = async function(userId, noteText) {
  this.notes.push({
    note: noteText,
    addedBy: userId,
    addedAt: new Date()
  });
  await this.save();
  return this;
};

// Method to check access permission
evidenceSchema.methods.hasAccess = function(userRole) {
  return this.accessPermissions.includes(userRole);
};

// Pre-save hook to generate evidence number
evidenceSchema.pre('save', async function(next) {
  if (!this.evidenceNumber && this.isNew) {
    const count = await mongoose.model('Evidence').countDocuments({ caseId: this.caseId });
    const caseDoc = await mongoose.model('Case').findById(this.caseId).select('caseNumber');
    this.evidenceNumber = `${caseDoc?.caseNumber || 'CASE'}-EV${String(count + 1).padStart(4, '0')}`;
  }
  next();
});
module.exports =
  mongoose.models.Case || mongoose.model('Evidence', evidenceSchema);
