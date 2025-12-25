const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage for evidence and legal documents
const evidenceStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'advocate-automated/evidence',
    allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
    resource_type: 'auto',
    public_id: (req, file) => `evidence_${Date.now()}_${file.originalname.split('.')[0]}`
  }
});

// Storage for profile pictures
const profileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'advocate-automated/profiles',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
    public_id: (req, file) => `profile_${Date.now()}`
  }
});

// Storage for invoices and payment receipts
const invoiceStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'advocate-automated/invoices',
    allowed_formats: ['pdf'],
    resource_type: 'auto',
    public_id: (req, file) => `invoice_${Date.now()}`
  }
});

// Multer instances
const uploadEvidence = multer({ storage: evidenceStorage });
const uploadProfile = multer({ storage: profileStorage });
const uploadInvoice = multer({ storage: invoiceStorage });

// Helper function to delete files from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  uploadEvidence,
  uploadProfile,
  uploadInvoice,
  deleteFromCloudinary
};