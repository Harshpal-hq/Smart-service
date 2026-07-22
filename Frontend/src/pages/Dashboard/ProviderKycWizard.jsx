import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { providerService } from '../../services/provider.service';
import { useAuth } from '../../hooks/useAuth';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  FaShieldAlt, 
  FaUser, 
  FaMapMarkerAlt, 
  FaBriefcase, 
  FaIdCard, 
  FaHome, 
  FaCamera, 
  FaUniversity, 
  FaBuilding, 
  FaFileContract, 
  FaArrowLeft, 
  FaArrowRight, 
  FaCheck,
  FaUpload,
  FaTimes,
  FaFileAlt
} from 'react-icons/fa';

export const ProviderKycWizard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [activeStep, setActiveStep] = useState(1);

  // Form State Structured by Category
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    dob: '',
    gender: 'male',
    mobileNumber: '',
    emailAddress: user?.email || '',
    alternateMobileNumber: '',
    nationality: 'Indian'
  });

  const [addressInfo, setAddressInfo] = useState({
    houseNumber: '',
    street: '',
    landmark: '',
    city: '',
    district: '',
    state: '',
    country: 'India',
    pinCode: ''
  });

  const [professionalInfo, setProfessionalInfo] = useState({
    profession: '',
    experienceYears: '',
    companyName: '',
    skills: '', // comma separated input
    categories: [],
    bio: '',
    languages: '' // comma separated
  });

  const [identityDocs, setIdentityDocs] = useState({
    docType: 'aadhaar',
    docNumber: '',
    aadhaarFront: '',
    aadhaarBack: '',
    panCard: '',
    passport: '',
    license: '',
    voterId: ''
  });

  const [addressProof, setAddressProof] = useState({
    docType: 'electricity_bill',
    fileUrl: ''
  });

  const [selfieInfo, setSelfieInfo] = useState({
    liveSelfieUrl: '',
    profilePhotoUrl: ''
  });

  const [bankDetails, setBankDetails] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    upiId: '',
    chequeUrl: ''
  });

  const [businessDetails, setBusinessDetails] = useState({
    businessName: '',
    gstNumber: '',
    registrationNumber: '',
    businessAddress: '',
    certificateUrl: ''
  });

  const [agreements, setAgreements] = useState({
    termsAccepted: false,
    privacyAccepted: false,
    providerAgreementAccepted: false,
    accuracyConfirmed: false
  });

  // Local helper for files uploading
  const [uploadingField, setUploadingField] = useState(null);

  useEffect(() => {
    loadDraft();
  }, []);

  const loadDraft = async () => {
    try {
      setLoading(true);
      const response = await providerService.getDetailedKyc();
      const draft = response.data || response;

      if (draft) {
        if (draft.personalInformation) {
          setPersonalInfo((prev) => ({
            ...prev,
            ...draft.personalInformation,
            dob: draft.personalInformation.dob ? draft.personalInformation.dob.split('T')[0] : ''
          }));
        }
        if (draft.address) setAddressInfo((prev) => ({ ...prev, ...draft.address }));
        if (draft.professionalInformation) {
          setProfessionalInfo((prev) => ({
            ...prev,
            ...draft.professionalInformation,
            skills: draft.professionalInformation.skills?.join(', ') || '',
            languages: draft.professionalInformation.languages?.join(', ') || ''
          }));
        }
        if (draft.identityDocuments) setIdentityDocs((prev) => ({ ...prev, ...draft.identityDocuments }));
        if (draft.addressProof) setAddressProof((prev) => ({ ...prev, ...draft.addressProof }));
        if (draft.selfie) setSelfieInfo((prev) => ({ ...prev, ...draft.selfie }));
        if (draft.bankDetails) setBankDetails((prev) => ({ ...prev, ...draft.bankDetails }));
        if (draft.businessDetails) setBusinessDetails((prev) => ({ ...prev, ...draft.businessDetails }));
        
        // Resume active step based on progress
        if (draft.verificationStatus === 'pending' || draft.verificationStatus === 'approved') {
          toast.success('KYC is already submitted!');
          navigate('/provider/dashboard');
        }
      }
    } catch (error) {
      toast.error('Failed to restore KYC draft');
    } finally {
      setLoading(false);
    }
  };

  // Trigger Save Draft API call
  const saveDraftToDb = async (silent = true) => {
    setSavingDraft(true);
    try {
      const payload = {
        personalInformation: personalInfo,
        address: addressInfo,
        professionalInformation: {
          ...professionalInfo,
          skills: professionalInfo.skills ? professionalInfo.skills.split(',').map(s => s.trim()) : [],
          languages: professionalInfo.languages ? professionalInfo.languages.split(',').map(l => l.trim()) : []
        },
        identityDocuments: identityDocs,
        addressProof: addressProof,
        selfie: selfieInfo,
        bankDetails: bankDetails,
        businessDetails: businessDetails
      };

      await providerService.saveKycDraft(payload);
      if (!silent) toast.success('Progress saved successfully');
    } catch (err) {
      if (!silent) toast.error('Failed to auto-save draft');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleFileUpload = async (e, fieldKey, targetSetter) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Maximum allowed document size is 5MB');
    }

    setUploadingField(fieldKey);
    try {
      const response = await providerService.uploadKycFile(file);
      const fileUrl = response.url;
      
      targetSetter((prev) => ({
        ...prev,
        [fieldKey]: fileUrl
      }));
      
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Document upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const validateStep = () => {
    if (activeStep === 1) {
      if (!personalInfo.fullName) return 'Full Name is required';
      if (!personalInfo.dob) return 'Date of Birth is required';
      
      // Verify DOB age is at least 18
      const age = new Date().getFullYear() - new Date(personalInfo.dob).getFullYear();
      if (age < 18) return 'You must be at least 18 years old to verify your professional account';
      
      if (!personalInfo.mobileNumber) return 'Mobile number is required';
      if (!/^\d{10}$/.test(personalInfo.mobileNumber)) return 'Mobile number must be a valid 10-digit format';
    }

    if (activeStep === 2) {
      if (!addressInfo.houseNumber) return 'House/Flat number is required';
      if (!addressInfo.street) return 'Street address is required';
      if (!addressInfo.city) return 'City is required';
      if (!addressInfo.state) return 'State is required';
      if (!addressInfo.pinCode) return 'Pin Code is required';
      if (!/^\d{6}$/.test(addressInfo.pinCode)) return 'Pin Code must be a 6-digit number';
    }

    if (activeStep === 3) {
      if (!professionalInfo.profession) return 'Profession/Trade is required';
      if (!professionalInfo.experienceYears) return 'Years of experience is required';
      if (!professionalInfo.bio) return 'Short bio is required';
    }

    if (activeStep === 4) {
      if (!identityDocs.docNumber) return 'Identity Document ID Number is required';
      if (identityDocs.docType === 'aadhaar') {
        if (!/^\d{12}$/.test(identityDocs.docNumber)) return 'Aadhaar Card number must be 12 digits';
        if (!identityDocs.aadhaarFront || !identityDocs.aadhaarBack) return 'Aadhaar front and back scan files are required';
      }
      if (identityDocs.docType === 'pan') {
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(identityDocs.docNumber.toUpperCase())) return 'Invalid PAN card format';
        if (!identityDocs.panCard) return 'PAN card document scan is required';
      }
    }

    if (activeStep === 5) {
      if (!addressProof.fileUrl) return 'Address proof verification scan is required';
    }

    if (activeStep === 6) {
      if (!selfieInfo.liveSelfieUrl) return 'Live selfie validation photo is required';
      if (!selfieInfo.profilePhotoUrl) return 'Profile photograph is required';
    }

    if (activeStep === 7) {
      if (!bankDetails.accountHolderName) return 'Account holder name is required';
      if (!bankDetails.bankName) return 'Bank name is required';
      if (!bankDetails.accountNumber) return 'Account number is required';
      if (bankDetails.accountNumber !== bankDetails.confirmAccountNumber) return 'Account numbers do not match';
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankDetails.ifscCode.toUpperCase())) return 'Invalid IFSC code format (e.g. SBIN0001234)';
    }

    return null; // Passes validation
  };

  const handleNext = () => {
    const errorMsg = validateStep();
    if (errorMsg) {
      toast.error(errorMsg);
      return;
    }

    // Auto save draft to db on step progression
    saveDraftToDb(true);
    setActiveStep((prev) => prev + 1);
  };

  const handlePrevious = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleFinalSubmit = async () => {
    if (!agreements.termsAccepted || !agreements.privacyAccepted || !agreements.providerAgreementAccepted || !agreements.accuracyConfirmed) {
      return toast.error('Please accept all legal agreements and declarations');
    }

    setSubmitting(true);
    try {
      const payload = {
        personalInformation: personalInfo,
        address: addressInfo,
        professionalInformation: {
          ...professionalInfo,
          skills: professionalInfo.skills ? professionalInfo.skills.split(',').map(s => s.trim()) : [],
          languages: professionalInfo.languages ? professionalInfo.languages.split(',').map(l => l.trim()) : []
        },
        identityDocuments: identityDocs,
        addressProof: addressProof,
        selfie: selfieInfo,
        bankDetails: bankDetails,
        businessDetails: businessDetails
      };

      await providerService.submitDetailedKyc(payload);
      toast.success('KYC details submitted successfully! Compliance will review your files.');
      navigate('/provider/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Final submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, label: 'Personal', icon: FaUser },
    { num: 2, label: 'Address', icon: FaMapMarkerAlt },
    { num: 3, label: 'Profession', icon: FaBriefcase },
    { num: 4, label: 'Identity', icon: FaIdCard },
    { num: 5, label: 'Proof', icon: FaHome },
    { num: 6, label: 'Selfie', icon: FaCamera },
    { num: 7, label: 'Bank', icon: FaUniversity },
    { num: 8, label: 'Business', icon: FaBuilding },
    { num: 9, label: 'Agreements', icon: FaFileContract },
  ];

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6 text-white pb-10">
        
        {/* Title Header */}
        <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 flex justify-between items-center shadow-lg">
          <div>
            <h1 className="text-3xl font-extrabold flex items-center gap-2">
              <FaShieldAlt className="text-blue-500" /> Provider KYC Verification Wizard
            </h1>
            <p className="text-gray-400 text-xs mt-1">Fill out the verification fields. Drafts auto-save upon proceeding.</p>
          </div>
          <button 
            onClick={() => saveDraftToDb(false)}
            disabled={savingDraft}
            className="bg-gray-700 hover:bg-gray-600 border border-gray-600 px-4 py-2 rounded-lg text-sm transition"
          >
            {savingDraft ? 'Saving Draft...' : 'Save Draft'}
          </button>
        </div>

        {/* Progress Stepper Timeline */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 overflow-x-auto shadow-md">
          <div className="flex justify-between items-center min-w-[700px] px-4">
            {stepsList.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = activeStep > step.num;
              const isActive = activeStep === step.num;

              return (
                <React.Fragment key={step.num}>
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isCompleted 
                        ? 'bg-blue-600 border-blue-500 text-white' 
                        : isActive 
                        ? 'bg-gray-900 border-blue-500 text-blue-400 font-bold scale-110 shadow-lg shadow-blue-500/20' 
                        : 'bg-gray-900 border-gray-700 text-gray-500'
                    }`}>
                      {isCompleted ? <FaCheck size={14} /> : <Icon size={16} />}
                    </div>
                    <span className={`text-[10px] font-semibold tracking-wide uppercase transition ${
                      isActive ? 'text-blue-400 font-bold' : isCompleted ? 'text-gray-300' : 'text-gray-500'
                    }`}>{step.label}</span>
                  </div>

                  {idx < stepsList.length - 1 && (
                    <div className="flex-1 h-0.5 mx-2 bg-gray-700 rounded relative">
                      <div className="absolute top-0 left-0 h-full bg-blue-600 transition-all duration-300" style={{
                        width: isCompleted ? '100%' : '0%'
                      }} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Wizard Form Panels */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 shadow-xl relative min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ x: 15, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -15, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* STEP 1: Personal Info */}
              {activeStep === 1 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaUser className="text-blue-400" /> Step 1: Personal Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Full Legal Name *</label>
                      <input
                        type="text"
                        value={personalInfo.fullName}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Date of Birth *</label>
                      <input
                        type="date"
                        value={personalInfo.dob}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, dob: e.target.value })}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Gender *</label>
                      <select
                        value={personalInfo.gender}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, gender: e.target.value })}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Mobile Number *</label>
                      <input
                        type="tel"
                        value={personalInfo.mobileNumber}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, mobileNumber: e.target.value })}
                        placeholder="10-digit number"
                        maxLength={10}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Alternate Mobile Number</label>
                      <input
                        type="tel"
                        value={personalInfo.alternateMobileNumber}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, alternateMobileNumber: e.target.value })}
                        placeholder="10-digit number (Optional)"
                        maxLength={10}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Nationality *</label>
                      <input
                        type="text"
                        value={personalInfo.nationality}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, nationality: e.target.value })}
                        placeholder="e.g. Indian"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Address Info */}
              {activeStep === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaMapMarkerAlt className="text-blue-400" /> Step 2: Address Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">House / Flat / Block No. *</label>
                      <input
                        type="text"
                        value={addressInfo.houseNumber}
                        onChange={(e) => setAddressInfo({ ...addressInfo, houseNumber: e.target.value })}
                        placeholder="e.g. Flat 402, Block C"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Street / Area Address *</label>
                      <input
                        type="text"
                        value={addressInfo.street}
                        onChange={(e) => setAddressInfo({ ...addressInfo, street: e.target.value })}
                        placeholder="e.g. Park Street, Sector 2"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Landmark</label>
                      <input
                        type="text"
                        value={addressInfo.landmark}
                        onChange={(e) => setAddressInfo({ ...addressInfo, landmark: e.target.value })}
                        placeholder="e.g. Near Apollo Hospital (Optional)"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">City *</label>
                      <input
                        type="text"
                        value={addressInfo.city}
                        onChange={(e) => setAddressInfo({ ...addressInfo, city: e.target.value })}
                        placeholder="e.g. Kolkata"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">District *</label>
                      <input
                        type="text"
                        value={addressInfo.district}
                        onChange={(e) => setAddressInfo({ ...addressInfo, district: e.target.value })}
                        placeholder="e.g. South 24 Parganas"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">State *</label>
                      <input
                        type="text"
                        value={addressInfo.state}
                        onChange={(e) => setAddressInfo({ ...addressInfo, state: e.target.value })}
                        placeholder="e.g. West Bengal"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Country *</label>
                      <input
                        type="text"
                        value={addressInfo.country}
                        onChange={(e) => setAddressInfo({ ...addressInfo, country: e.target.value })}
                        placeholder="e.g. India"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">PIN Code *</label>
                      <input
                        type="text"
                        value={addressInfo.pinCode}
                        onChange={(e) => setAddressInfo({ ...addressInfo, pinCode: e.target.value })}
                        placeholder="6-digit PIN"
                        maxLength={6}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Professional Info */}
              {activeStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaBriefcase className="text-blue-400" /> Step 3: Professional Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Trade / Profession *</label>
                      <input
                        type="text"
                        value={professionalInfo.profession}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, profession: e.target.value })}
                        placeholder="e.g. Professional Plumber"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Years of Experience *</label>
                      <input
                        type="number"
                        value={professionalInfo.experienceYears}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, experienceYears: e.target.value })}
                        placeholder="e.g. 5"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Company Name</label>
                      <input
                        type="text"
                        value={professionalInfo.companyName}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, companyName: e.target.value })}
                        placeholder="e.g. Acme Plumbing Corp (Optional)"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Skills <span className="text-gray-500 font-normal italic">(Comma separated)</span></label>
                      <input
                        type="text"
                        value={professionalInfo.skills}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, skills: e.target.value })}
                        placeholder="e.g. Leak repairs, pipe fittings, drain cleaning"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-xs font-semibold text-gray-400">Languages Known <span className="text-gray-500 font-normal italic">(Comma separated)</span></label>
                      <input
                        type="text"
                        value={professionalInfo.languages}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, languages: e.target.value })}
                        placeholder="e.g. English, Hindi, Bengali"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-xs font-semibold text-gray-400">Short Professional Bio *</label>
                      <textarea
                        value={professionalInfo.bio}
                        onChange={(e) => setProfessionalInfo({ ...professionalInfo, bio: e.target.value })}
                        placeholder="Provide details about your expertise and quality of work..."
                        rows={4}
                        className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Identity Docs */}
              {activeStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaIdCard className="text-blue-400" /> Step 4: Identity Verification
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Select Primary Identity Document *</label>
                      <select
                        value={identityDocs.docType}
                        onChange={(e) => setIdentityDocs({ ...identityDocs, docType: e.target.value })}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      >
                        <option value="aadhaar">Aadhaar Card</option>
                        <option value="pan">PAN Card</option>
                        <option value="passport">Passport</option>
                        <option value="license">Driving License</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Identity Document Number *</label>
                      <input
                        type="text"
                        value={identityDocs.docNumber}
                        onChange={(e) => setIdentityDocs({ ...identityDocs, docNumber: e.target.value })}
                        placeholder="Document Number"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                  </div>

                  {/* Conditional Upload Areas */}
                  <div className="space-y-6 pt-4">
                    {identityDocs.docType === 'aadhaar' && (
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Aadhaar Front */}
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-semibold text-gray-300">Aadhaar Card Front Scan *</label>
                          {identityDocs.aadhaarFront ? (
                            <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                              <span className="truncate font-mono">{identityDocs.aadhaarFront.substring(identityDocs.aadhaarFront.lastIndexOf('/') + 1)}</span>
                              <button onClick={() => setIdentityDocs({ ...identityDocs, aadhaarFront: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                            </div>
                          ) : (
                            <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                              <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'aadhaarFront', setIdentityDocs)} className="absolute inset-0 opacity-0 cursor-pointer" />
                              <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                              <p className="text-xs font-semibold">{uploadingField === 'aadhaarFront' ? 'Uploading...' : 'Upload Front Scan'}</p>
                            </div>
                          )}
                        </div>

                        {/* Aadhaar Back */}
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-semibold text-gray-300">Aadhaar Card Back Scan *</label>
                          {identityDocs.aadhaarBack ? (
                            <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                              <span className="truncate font-mono">{identityDocs.aadhaarBack.substring(identityDocs.aadhaarBack.lastIndexOf('/') + 1)}</span>
                              <button onClick={() => setIdentityDocs({ ...identityDocs, aadhaarBack: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                            </div>
                          ) : (
                            <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                              <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'aadhaarBack', setIdentityDocs)} className="absolute inset-0 opacity-0 cursor-pointer" />
                              <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                              <p className="text-xs font-semibold">{uploadingField === 'aadhaarBack' ? 'Uploading...' : 'Upload Back Scan'}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {identityDocs.docType === 'pan' && (
                      <div className="flex flex-col gap-2 max-w-md">
                        <label className="text-xs font-semibold text-gray-300">PAN Card Scan *</label>
                        {identityDocs.panCard ? (
                          <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                            <span className="truncate font-mono">{identityDocs.panCard.substring(identityDocs.panCard.lastIndexOf('/') + 1)}</span>
                            <button onClick={() => setIdentityDocs({ ...identityDocs, panCard: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                          </div>
                        ) : (
                          <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'panCard', setIdentityDocs)} className="absolute inset-0 opacity-0 cursor-pointer" />
                            <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                            <p className="text-xs font-semibold">{uploadingField === 'panCard' ? 'Uploading...' : 'Upload PAN Scan'}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {identityDocs.docType === 'passport' && (
                      <div className="flex flex-col gap-2 max-w-md">
                        <label className="text-xs font-semibold text-gray-300">Passport Scan *</label>
                        {identityDocs.passport ? (
                          <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                            <span className="truncate font-mono">{identityDocs.passport.substring(identityDocs.passport.lastIndexOf('/') + 1)}</span>
                            <button onClick={() => setIdentityDocs({ ...identityDocs, passport: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                          </div>
                        ) : (
                          <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'passport', setIdentityDocs)} className="absolute inset-0 opacity-0 cursor-pointer" />
                            <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                            <p className="text-xs font-semibold">{uploadingField === 'passport' ? 'Uploading...' : 'Upload Passport Scan'}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {identityDocs.docType === 'license' && (
                      <div className="flex flex-col gap-2 max-w-md">
                        <label className="text-xs font-semibold text-gray-300">Driving License Scan *</label>
                        {identityDocs.license ? (
                          <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                            <span className="truncate font-mono">{identityDocs.license.substring(identityDocs.license.lastIndexOf('/') + 1)}</span>
                            <button onClick={() => setIdentityDocs({ ...identityDocs, license: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                          </div>
                        ) : (
                          <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'license', setIdentityDocs)} className="absolute inset-0 opacity-0 cursor-pointer" />
                            <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                            <p className="text-xs font-semibold">{uploadingField === 'license' ? 'Uploading...' : 'Upload Driving License'}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 5: Address Proof */}
              {activeStep === 5 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaHome className="text-blue-400" /> Step 5: Address Proof Verification
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6 items-start">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Select Address Proof Document *</label>
                      <select
                        value={addressProof.docType}
                        onChange={(e) => setAddressProof({ ...addressProof, docType: e.target.value })}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      >
                        <option value="aadhaar">Aadhaar Card</option>
                        <option value="electricity_bill">Electricity Bill</option>
                        <option value="water_bill">Water Bill</option>
                        <option value="bank_statement">Bank Statement</option>
                        <option value="rental_agreement">Rental Agreement</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-300">Address Proof Document Scan *</label>
                      {addressProof.fileUrl ? (
                        <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                          <span className="truncate font-mono">{addressProof.fileUrl.substring(addressProof.fileUrl.lastIndexOf('/') + 1)}</span>
                          <button onClick={() => setAddressProof({ ...addressProof, fileUrl: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                          <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'fileUrl', setAddressProof)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                          <p className="text-xs font-semibold">{uploadingField === 'fileUrl' ? 'Uploading...' : 'Upload Address Proof Scan'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Selfie Verification */}
              {activeStep === 6 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaCamera className="text-blue-400" /> Step 6: Photograph & Selfie Verification
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Profile Photograph */}
                    <div className="flex flex-col gap-3">
                      <label className="text-xs font-semibold text-gray-300">Professional Profile Photograph *</label>
                      {selfieInfo.profilePhotoUrl ? (
                        <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex flex-col gap-2 items-center text-xs">
                          <img src={selfieInfo.profilePhotoUrl} alt="Profile preview" className="h-24 w-24 object-cover rounded-lg border border-gray-700" />
                          <button onClick={() => setSelfieInfo({ ...selfieInfo, profilePhotoUrl: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                          <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'profilePhotoUrl', setSelfieInfo)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                          <p className="text-xs font-semibold">{uploadingField === 'profilePhotoUrl' ? 'Uploading...' : 'Upload Profile Photo'}</p>
                        </div>
                      )}
                    </div>

                    {/* Live Selfie */}
                    <div className="flex flex-col gap-3">
                      <label className="text-xs font-semibold text-gray-300">Live Selfie Photograph *</label>
                      {selfieInfo.liveSelfieUrl ? (
                        <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex flex-col gap-2 items-center text-xs">
                          <img src={selfieInfo.liveSelfieUrl} alt="Selfie preview" className="h-24 w-24 object-cover rounded-lg border border-gray-700" />
                          <button onClick={() => setSelfieInfo({ ...selfieInfo, liveSelfieUrl: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                          <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'liveSelfieUrl', setSelfieInfo)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                          <p className="text-xs font-semibold">{uploadingField === 'liveSelfieUrl' ? 'Uploading...' : 'Upload Live Selfie'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7: Bank Details */}
              {activeStep === 7 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaUniversity className="text-blue-400" /> Step 7: Settlement Bank Details
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Account Holder Name *</label>
                      <input
                        type="text"
                        value={bankDetails.accountHolderName}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Bank Name *</label>
                      <input
                        type="text"
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        placeholder="e.g. HDFC Bank"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Account Number *</label>
                      <input
                        type="password"
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        placeholder="Bank Account Number"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Confirm Account Number *</label>
                      <input
                        type="text"
                        value={bankDetails.confirmAccountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, confirmAccountNumber: e.target.value })}
                        placeholder="Re-enter Account Number"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">IFSC Code *</label>
                      <input
                        type="text"
                        value={bankDetails.ifscCode}
                        onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value })}
                        placeholder="e.g. HDFC0000123"
                        maxLength={11}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition uppercase"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">UPI ID <span className="text-gray-500 font-normal italic">(Optional)</span></label>
                      <input
                        type="text"
                        value={bankDetails.upiId}
                        onChange={(e) => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                        placeholder="e.g. johndoe@okaxis"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-xs font-semibold text-gray-300">Upload Cancelled Cheque Scan <span className="text-gray-500 font-normal italic">(Optional)</span></label>
                      {bankDetails.chequeUrl ? (
                        <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                          <span className="truncate font-mono">{bankDetails.chequeUrl.substring(bankDetails.chequeUrl.lastIndexOf('/') + 1)}</span>
                          <button onClick={() => setBankDetails({ ...bankDetails, chequeUrl: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                          <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'chequeUrl', setBankDetails)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                          <p className="text-xs font-semibold">{uploadingField === 'chequeUrl' ? 'Uploading...' : 'Upload Cheque Scan'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 8: Business Details (Optional) */}
              {activeStep === 8 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaBuilding className="text-blue-400" /> Step 8: Corporate / Business Details <span className="text-gray-500 text-sm font-normal italic">(Optional)</span>
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Registered Business Name</label>
                      <input
                        type="text"
                        value={businessDetails.businessName}
                        onChange={(e) => setBusinessDetails({ ...businessDetails, businessName: e.target.value })}
                        placeholder="e.g. ACME Handyman Services"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">GST Registration Number (GSTIN)</label>
                      <input
                        type="text"
                        value={businessDetails.gstNumber}
                        onChange={(e) => setBusinessDetails({ ...businessDetails, gstNumber: e.target.value })}
                        placeholder="15-character GSTIN"
                        maxLength={15}
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition uppercase"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Company Registration Number</label>
                      <input
                        type="text"
                        value={businessDetails.registrationNumber}
                        onChange={(e) => setBusinessDetails({ ...businessDetails, registrationNumber: e.target.value })}
                        placeholder="Registration Number"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-gray-400">Registered Business Address</label>
                      <input
                        type="text"
                        value={businessDetails.businessAddress}
                        onChange={(e) => setBusinessDetails({ ...businessDetails, businessAddress: e.target.value })}
                        placeholder="Full Office Address"
                        className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-blue-500 text-sm transition"
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-xs font-semibold text-gray-300">Upload Business Certificate scan</label>
                      {businessDetails.certificateUrl ? (
                        <div className="relative border border-gray-700 rounded-lg p-3 bg-gray-900 flex justify-between items-center text-xs">
                          <span className="truncate font-mono">{businessDetails.certificateUrl.substring(businessDetails.certificateUrl.lastIndexOf('/') + 1)}</span>
                          <button onClick={() => setBusinessDetails({ ...businessDetails, certificateUrl: '' })} className="text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-gray-700 p-6 rounded-lg text-center bg-gray-900/50">
                          <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileUpload(e, 'certificateUrl', setBusinessDetails)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <FaUpload className="mx-auto text-xl text-gray-500 mb-2" />
                          <p className="text-xs font-semibold">{uploadingField === 'certificateUrl' ? 'Uploading...' : 'Upload Certificate Scan'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 9: Agreements */}
              {activeStep === 9 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold border-b border-gray-700 pb-3 flex items-center gap-2">
                    <FaFileContract className="text-blue-400" /> Step 9: Agreements & Declarations
                  </h3>
                  
                  <div className="space-y-4">
                    <label className="flex items-start gap-3 cursor-pointer p-4 bg-gray-900/40 rounded-xl border border-gray-700/50 hover:border-gray-600 transition">
                      <input
                        type="checkbox"
                        checked={agreements.termsAccepted}
                        onChange={(e) => setAgreements({ ...agreements, termsAccepted: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-700 bg-gray-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-200">Accept Terms & Conditions *</p>
                        <p className="text-gray-400 text-xs mt-0.5">I agree to the platform provider rules and operational protocols.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer p-4 bg-gray-900/40 rounded-xl border border-gray-700/50 hover:border-gray-600 transition">
                      <input
                        type="checkbox"
                        checked={agreements.privacyAccepted}
                        onChange={(e) => setAgreements({ ...agreements, privacyAccepted: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-700 bg-gray-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-200">Accept Privacy Policy *</p>
                        <p className="text-gray-400 text-xs mt-0.5">I consent to the collection and verification processing of my identity documents.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer p-4 bg-gray-900/40 rounded-xl border border-gray-700/50 hover:border-gray-600 transition">
                      <input
                        type="checkbox"
                        checked={agreements.providerAgreementAccepted}
                        onChange={(e) => setAgreements({ ...agreements, providerAgreementAccepted: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-700 bg-gray-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-200">Accept Platform Provider Agreement *</p>
                        <p className="text-gray-400 text-xs mt-0.5">I understand my commission structures, billing responsibilities, and cancellation metrics.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer p-4 bg-gray-900/40 rounded-xl border border-gray-700/50 hover:border-gray-600 transition">
                      <input
                        type="checkbox"
                        checked={agreements.accuracyConfirmed}
                        onChange={(e) => setAgreements({ ...agreements, accuracyConfirmed: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-700 bg-gray-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-200">Accuracy Confirmation *</p>
                        <p className="text-gray-400 text-xs mt-0.5">I declare that all submitted identity details, bank settings, and files are completely accurate.</p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls Footer */}
          <div className="flex justify-between items-center border-t border-gray-700 pt-6 mt-8">
            <button
              onClick={handlePrevious}
              disabled={activeStep === 1}
              className="flex items-center gap-2 border border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white px-5 py-2.5 rounded-lg text-sm transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaArrowLeft /> Previous
            </button>

            {activeStep < 9 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm transition font-semibold shadow-md shadow-blue-500/20"
              >
                Next <FaArrowRight />
              </button>
            ) : (
              <button
                onClick={handleFinalSubmit}
                disabled={submitting}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg text-sm transition font-bold shadow-md shadow-green-500/20 disabled:opacity-50"
              >
                {submitting ? 'Submitting Verification...' : 'Submit KYC Details'}
              </button>
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};
