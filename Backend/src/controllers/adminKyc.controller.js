const ProviderKyc = require("../models/providerKyc.model");
const User = require("../models/user.model");
const { emitToUser } = require("../config/socket");

/**
 * Get Pending & Active KYC verification requests
 */
exports.getPendingKyc = async (req, res, next) => {
  try {
    const { status = "pending", search = "", sortBy = "submittedAt", order = "desc" } = req.query;

    const query = {};
    if (status !== "all") {
      query.verificationStatus = status;
    }

    let kycList = await ProviderKyc.find(query)
      .populate("providerId", "name email phone role")
      .sort({ [sortBy]: order === "asc" ? 1 : -1 });

    if (search) {
      const searchLower = search.toLowerCase();
      kycList = kycList.filter(
        (kyc) =>
          kyc.personalInformation?.fullName?.toLowerCase().includes(searchLower) ||
          kyc.personalInformation?.emailAddress?.toLowerCase().includes(searchLower) ||
          kyc.providerId?.name?.toLowerCase().includes(searchLower)
      );
    }

    res.status(200).json({
      success: true,
      data: kycList
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve Provider KYC request
 */
exports.approveKyc = async (req, res, next) => {
  try {
    const kycId = req.params.id;
    const kyc = await ProviderKyc.findById(kycId);

    if (!kyc) {
      return res.status(404).json({
        success: false,
        message: "KYC record not found"
      });
    }

    kyc.verificationStatus = "approved";
    kyc.verifiedAt = new Date();
    kyc.verifiedBy = req.user.id;
    await kyc.save();

    // Update User core account credentials verification state
    const providerUser = await User.findById(kyc.providerId);
    if (providerUser) {
      providerUser.isKycVerified = true;
      providerUser.kyc = providerUser.kyc || {};
      providerUser.kyc.status = "verified";
      providerUser.kyc.approvedAt = new Date();
      await providerUser.save();
    }

    // Trigger Real-Time notification events via sockets
    try {
      emitToUser(kyc.providerId.toString(), "receive-notification", {
        type: "kyc_approved",
        title: "KYC Approved! 🛡️",
        message: "Your profile verification checks have successfully passed. You can now publish offered services.",
        actionUrl: "/provider/dashboard",
        createdAt: new Date()
      });
    } catch (_) {}

    res.status(200).json({
      success: true,
      message: "Provider KYC approved successfully",
      data: kyc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject Provider KYC request
 */
exports.rejectKyc = async (req, res, next) => {
  try {
    const kycId = req.params.id;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Rejection explanation reason is required"
      });
    }

    const kyc = await ProviderKyc.findById(kycId);

    if (!kyc) {
      return res.status(404).json({
        success: false,
        message: "KYC record not found"
      });
    }

    kyc.verificationStatus = "rejected";
    kyc.rejectionReason = reason;
    await kyc.save();

    // Update User core account credentials verification state
    const providerUser = await User.findById(kyc.providerId);
    if (providerUser) {
      providerUser.isKycVerified = false;
      providerUser.kyc = providerUser.kyc || {};
      providerUser.kyc.status = "rejected";
      providerUser.kyc.rejectedReason = reason;
      await providerUser.save();
    }

    // Trigger Real-Time notification events via sockets
    try {
      emitToUser(kyc.providerId.toString(), "receive-notification", {
        type: "kyc_rejected",
        title: "KYC Verification Rejected ❌",
        message: `Your verification details were rejected: ${reason}`,
        actionUrl: "/provider/dashboard",
        createdAt: new Date()
      });
    } catch (_) {}

    res.status(200).json({
      success: true,
      message: "Provider KYC rejected successfully",
      data: kyc
    });
  } catch (error) {
    next(error);
  }
};
