const mongoose = require('mongoose');

const advocateProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  barCouncilId: {
    type: String,
    required: [true, 'Bar Council ID is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  specialization: {
    type: [String],
    required: [true, 'At least one specialization is required'],
    enum: [
      'Criminal Law',
      'Civil Law',
      'Corporate Law',
      'Family Law',
      'Tax Law',
      'Labour Law',
      'Property Law',
      'Constitutional Law',
      'Intellectual Property',
      'Cyber Law',
      'Immigration Law',
      'Environmental Law',
      'Other'
    ]
  },
  experience: {
    type: Number,
    required: [true, 'Years of experience is required'],
    min: [0, 'Experience cannot be negative']
  },
  approvedByAdmin: {
    type: Boolean,
    default: false
  },
  approvedAt: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  juniors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  education: {
    type: String,
    trim: true
  },
  courtsPracticing: [{
    type: String,
    trim: true
  }],
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: {
      type: String,
      default: 'India'
    }
  },
  officeLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    }
  },
  consultationFee: {
    type: Number,
    min: [0, 'Fee cannot be negative'],
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  availability: {
    type: Map,
    of: [{
      start: String,
      end: String
    }]
  },
  isActive: {
    type: Boolean,
    default: true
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
advocateProfileSchema.index({ specialization: 1, approvedByAdmin: 1 });
advocateProfileSchema.index({ 'address.city': 1, 'address.state': 1 });

// Virtual for number of juniors
advocateProfileSchema.virtual('juniorCount').get(function() {
  return this.juniors.length;
});

// Method to add junior advocate
advocateProfileSchema.methods.addJunior = async function(juniorId) {
  if (!this.juniors.includes(juniorId)) {
    this.juniors.push(juniorId);
    await this.save();
  }
  return this;
};

// Method to remove junior advocate
advocateProfileSchema.methods.removeJunior = async function(juniorId) {
  this.juniors = this.juniors.filter(id => !id.equals(juniorId));
  await this.save();
  return this;
};

module.exports =
  mongoose.models.Case || mongoose.model('AdvocateProfile', advocateProfileSchema);
