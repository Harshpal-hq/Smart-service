const ProviderKyc = require("../models/providerKyc.model");
const User = require("../models/user.model");
const { uploadToCloudinary } = require("../services/cloudinary.service");

/**
 * Fetch KYC Record for Logged-in Provider
 */
exports.getKyc = async (req, res, next) => {
  try {
    let kyc = await ProviderKyc.findOne({ providerId: req.user.id });
    
    if (!kyc) {
      // Return a structural default response to let the wizard bind empty forms
      return res.status(200).json({
        success: true,
        data: {
          verificationStatus: "draft",
          personalInformation: { emailAddress: req.user.email, fullName: req.user.name, mobileNumber: req.user.phone }
        }
      });
    }

    res.status(200).json({
      success: true,
      data: kyc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Save KYC Draft
 */
exports.saveDraft = async (req, res, next) => {
  try {
    const kycData = req.body;
    let kyc = await ProviderKyc.findOne({ providerId: req.user.id });

    if (!kyc) {
      kyc = new ProviderKyc({
        providerId: req.user.id,
        ...kycData,
        verificationStatus: "draft"
      });
    } else {
      // Merge properties
      Object.assign(kyc, kycData);
      kyc.verificationStatus = "draft";
    }

    await kyc.save();

    // Sync status to the User model kyc field
    await User.findByIdAndUpdate(req.user.id, {
      "kyc.status": "draft",
      "kyc.businessName": kyc.businessDetails?.businessName || ""
    });

    res.status(200).json({
      success: true,
      message: "KYC draft saved successfully",
      data: kyc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit KYC for Admin Verification
 */
exports.submitKyc = async (req, res, next) => {
  try {
    const kycData = req.body;
    let kyc = await ProviderKyc.findOne({ providerId: req.user.id });

    if (!kyc) {
      kyc = new ProviderKyc({
        providerId: req.user.id,
        ...kycData,
        verificationStatus: "pending",
        submittedAt: new Date()
      });
    } else {
      Object.assign(kyc, kycData);
      kyc.verificationStatus = "pending";
      kyc.submittedAt = new Date();
    }

    // Backend validation assertions
    const errors = [];
    if (!kyc.personalInformation?.fullName) errors.push("Full Name is required");
    if (!kyc.personalInformation?.dob) errors.push("Date of Birth is required");
    if (!kyc.address?.pinCode) errors.push("PIN Code is required");
    if (!kyc.bankDetails?.accountNumber) errors.push("Bank Account Number is required");
    if (!kyc.bankDetails?.ifscCode) errors.push("Bank IFSC Code is required");
    if (!kyc.identityDocuments?.docNumber) errors.push("Identity Document number is required");

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    await kyc.save();

    // Sync to user model status
    await User.findByIdAndUpdate(req.user.id, {
      isKycVerified: false,
      "kyc.status": "pending",
      "kyc.businessName": kyc.businessDetails?.businessName || "",
      "kyc.submittedAt": new Date()
    });

    res.status(200).json({
      success: true,
      message: "KYC submitted successfully and is now pending review",
      data: kyc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload Single KYC File Dynamic Endpoint
 */
exports.uploadKycFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No document file attachment uploaded"
      });
    }

    // Upload single file to Cloudinary under folder smartservice/kyc
    const uploadResult = await uploadToCloudinary(req.file.path, "smartservice/kyc");

    res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      url: uploadResult.url
    });
  } catch (error) {
    next(error);
  }
};
