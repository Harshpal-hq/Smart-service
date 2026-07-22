const mongoose = require("mongoose");

const providerKycSchema = new mongoose.Schema({
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  personalInformation: {
    fullName: { type: String, required: true },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    mobileNumber: { type: String, required: true },
    emailAddress: { type: String, required: true },
    alternateMobileNumber: { type: String },
    nationality: { type: String, required: true }
  },
  address: {
    houseNumber: { type: String, required: true },
    street: { type: String, required: true },
    landmark: { type: String },
    city: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    pinCode: { type: String, required: true }
  },
  professionalInformation: {
    profession: { type: String, required: true },
    experienceYears: { type: Number, required: true },
    companyName: { type: String },
    skills: [{ type: String }],
    categories: [{ type: String }],
    bio: { type: String, required: true },
    languages: [{ type: String }]
  },
  identityDocuments: {
    docType: { type: String, enum: ["aadhaar", "passport", "license", "voter_id"], required: true },
    docNumber: { type: String, required: true },
    aadhaarFront: { type: String }, // Cloudinary URL
    aadhaarBack: { type: String },
    panCard: { type: String },
    passport: { type: String },
    license: { type: String },
    voterId: { type: String }
  },
  addressProof: {
    docType: { type: String, enum: ["aadhaar", "electricity_bill", "water_bill", "bank_statement", "rental_agreement"], required: true },
    fileUrl: { type: String, required: true }
  },
  selfie: {
    liveSelfieUrl: { type: String, required: true },
    profilePhotoUrl: { type: String, required: true }
  },
  bankDetails: {
    accountHolderName: { type: String, required: true },
    bankName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    upiId: { type: String },
    chequeUrl: { type: String }
  },
  businessDetails: {
    businessName: { type: String },
    gstNumber: { type: String },
    registrationNumber: { type: String },
    businessAddress: { type: String },
    certificateUrl: { type: String }
  },
  verificationStatus: {
    type: String,
    enum: ["draft", "pending", "under_review", "approved", "rejected"],
    default: "draft"
  },
  rejectionReason: { type: String },
  submittedAt: { type: Date },
  verifiedAt: { type: Date },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("ProviderKyc", providerKycSchema);
