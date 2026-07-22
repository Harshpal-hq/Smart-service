import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { adminService } from '../../services/admin.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaShieldAlt, 
  FaSearch, 
  FaFilter, 
  FaEye, 
  FaCheck, 
  FaTimes, 
  FaDownload, 
  FaSearchPlus, 
  FaSearchMinus,
  FaUndo,
  FaUser,
  FaMapMarkerAlt,
  FaBriefcase,
  FaUniversity,
  FaBuilding,
  FaExclamationCircle
} from 'react-icons/fa';

export const AdminKycPage = () => {
  const [kycRequests, setKycRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [sortBy, setSortBy] = useState('submittedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal / Detail States
  const [selectedKyc, setSelectedKyc] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Zoom / Image View Modal State
  const [activeZoomUrl, setActiveZoomUrl] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [rotateAngle, setRotateAngle] = useState(0);

  useEffect(() => {
    fetchKycRequests();
  }, [statusFilter, sortBy, sortOrder]);

  const fetchKycRequests = async () => {
    try {
      setLoading(true);
      const response = await adminService.getPendingKycList({
        status: statusFilter,
        sortBy,
        order: sortOrder,
        search: searchTerm
      });
      setKycRequests(response.data || response || []);
    } catch (error) {
      toast.error('Failed to load pending KYC requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchKycRequests();
  };

  const handleApprove = async (kycId) => {
    if (!window.confirm('Are you sure you want to approve this provider?')) return;
    setActionLoading(true);
    try {
      await adminService.approveDetailedKyc(kycId);
      toast.success('KYC verification approved successfully!');
      setIsDetailModalOpen(false);
      fetchKycRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.error('Rejection reason description is required');
    setActionLoading(true);
    try {
      await adminService.rejectDetailedKyc(selectedKyc._id, rejectionReason);
      toast.success('KYC verification rejected successfully');
      setIsRejectModalOpen(false);
      setIsDetailModalOpen(false);
      fetchKycRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Rejection operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenReject = () => {
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  // Image Zoom / Rotate Helpers
  const handleOpenZoom = (url) => {
    if (url.endsWith('.pdf')) {
      // Direct download or new tab for PDFs
      window.open(url, '_blank');
      return;
    }
    setActiveZoomUrl(url);
    setZoomScale(1);
    setRotateAngle(0);
  };

  if (loading && kycRequests.length === 0) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 text-white">
        
        {/* Header Title */}
        <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg flex items-center gap-4">
          <div className="p-4 bg-indigo-500/10 rounded-xl text-indigo-400">
            <FaShieldAlt size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">KYC Verification Registry</h1>
            <p className="text-gray-400 text-sm mt-1">Review professional trades, identify proof scans, and verify billing information.</p>
          </div>
        </div>

        {/* Filter & Search Bar Controls */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md flex flex-col md:flex-row justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-500 text-sm" />
              <input
                type="text"
                placeholder="Search by provider name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg bg-gray-900 border border-gray-700 pl-10 pr-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition"
              />
            </div>
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-white font-semibold text-sm transition">
              Find
            </button>
          </form>

          <div className="flex flex-wrap gap-3 items-center">
            {/* Status Filter buttons */}
            <div className="flex bg-gray-950 p-1 rounded-lg border border-gray-700">
              {['all', 'pending', 'approved', 'rejected'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-md font-semibold text-xs capitalize transition ${
                    statusFilter === st ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Sort order toggle */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs font-semibold"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Request Grid */}
        {kycRequests.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 border border-gray-700 text-center shadow-lg">
            <p className="text-gray-400">No verification requests found matching current filters.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kycRequests.map((kyc) => (
              <div key={kyc._id} className="bg-gray-800 border border-gray-700 hover:border-gray-600 rounded-xl p-5 shadow-lg flex flex-col justify-between transition duration-200">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-bold text-white tracking-wide text-sm">{kyc.personalInformation?.fullName}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      kyc.verificationStatus === 'approved'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                        : kyc.verificationStatus === 'pending'
                        ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {kyc.verificationStatus}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-400 mb-6">
                    <p><span className="text-gray-500 font-medium">Trade:</span> {kyc.professionalInformation?.profession}</p>
                    <p><span className="text-gray-500 font-medium">Email:</span> {kyc.personalInformation?.emailAddress}</p>
                    <p><span className="text-gray-500 font-medium">Nationality:</span> {kyc.personalInformation?.nationality}</p>
                    <p><span className="text-gray-500 font-medium">Submitted:</span> {kyc.submittedAt ? new Date(kyc.submittedAt).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedKyc(kyc);
                    setIsDetailModalOpen(true);
                  }}
                  className="w-full bg-gray-900 border border-gray-700 hover:border-indigo-500 text-indigo-400 hover:text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <FaEye /> View Submitted Details
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Verification Detailed Modal Drawer */}
      <AnimatePresence>
        {isDetailModalOpen && selectedKyc && (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="bg-gray-800 border-l border-gray-700 w-full max-w-2xl h-full flex flex-col justify-between text-white shadow-2xl relative"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedKyc.personalInformation?.fullName}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Verification Case ID: {selectedKyc._id}</p>
                </div>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="text-gray-400 hover:text-white transition"
                >
                  <FaTimes size={20} />
                </button>
              </div>

              {/* Drawer Body Scroll Content */}
              <div className="p-6 flex-1 overflow-y-auto space-y-8 text-sm">
                
                {/* 1. Personal Info */}
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 border-b border-gray-750 pb-1.5"><FaUser /> Personal Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div><span className="text-gray-500 block">DOB</span><span className="text-gray-200 font-semibold">{new Date(selectedKyc.personalInformation?.dob).toLocaleDateString()}</span></div>
                    <div><span className="text-gray-500 block">Gender</span><span className="text-gray-200 font-semibold capitalize">{selectedKyc.personalInformation?.gender}</span></div>
                    <div><span className="text-gray-500 block">Mobile No.</span><span className="text-gray-200 font-semibold">{selectedKyc.personalInformation?.mobileNumber}</span></div>
                    {selectedKyc.personalInformation?.alternateMobileNumber && (
                      <div><span className="text-gray-500 block">Alt Mobile</span><span className="text-gray-200 font-semibold">{selectedKyc.personalInformation?.alternateMobileNumber}</span></div>
                    )}
                    <div><span className="text-gray-500 block">Email Address</span><span className="text-gray-200 font-semibold">{selectedKyc.personalInformation?.emailAddress}</span></div>
                    <div><span className="text-gray-500 block">Nationality</span><span className="text-gray-200 font-semibold">{selectedKyc.personalInformation?.nationality}</span></div>
                  </div>
                </div>

                {/* 2. Address Info */}
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 border-b border-gray-750 pb-1.5"><FaMapMarkerAlt /> Address Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div><span className="text-gray-500 block">House No.</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.houseNumber}</span></div>
                    <div><span className="text-gray-500 block">Street / Area</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.street}</span></div>
                    {selectedKyc.address?.landmark && (
                      <div><span className="text-gray-500 block">Landmark</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.landmark}</span></div>
                    )}
                    <div><span className="text-gray-500 block">City</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.city}</span></div>
                    <div><span className="text-gray-500 block">District / State</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.district}, {selectedKyc.address?.state}</span></div>
                    <div><span className="text-gray-500 block">PIN Code</span><span className="text-gray-200 font-semibold">{selectedKyc.address?.pinCode}</span></div>
                  </div>
                </div>

                {/* 3. Professional Info */}
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 border-b border-gray-750 pb-1.5"><FaBriefcase /> Professional Info</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div><span className="text-gray-500 block">Trade</span><span className="text-gray-200 font-semibold">{selectedKyc.professionalInformation?.profession}</span></div>
                    <div><span className="text-gray-500 block">Experience</span><span className="text-gray-200 font-semibold">{selectedKyc.professionalInformation?.experienceYears} Years</span></div>
                    <div className="col-span-2"><span className="text-gray-500 block">Skills</span><span className="text-gray-200 font-semibold">{selectedKyc.professionalInformation?.skills?.join(', ')}</span></div>
                    <div className="col-span-2"><span className="text-gray-500 block">Bio Details</span><span className="text-gray-300 font-medium leading-relaxed block mt-1 bg-gray-900/40 p-2.5 rounded border border-gray-750">{selectedKyc.professionalInformation?.bio}</span></div>
                  </div>
                </div>

                {/* 4. Document Verification Uploader Files */}
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 border-b border-gray-750 pb-1.5"><FaIdCard /> Document Verification Scans</h4>
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    {/* Identity Scans */}
                    {selectedKyc.identityDocuments?.aadhaarFront && (
                      <div onClick={() => handleOpenZoom(selectedKyc.identityDocuments.aadhaarFront)} className="border border-gray-700 bg-gray-900/60 p-3 rounded-lg flex flex-col gap-2 items-center cursor-pointer hover:border-indigo-500/60 transition">
                        <span className="text-gray-500 block font-semibold">Aadhaar Card Front</span>
                        <div className="h-20 w-full bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                          <img src={selectedKyc.identityDocuments.aadhaarFront} alt="Aadhaar Front" className="object-cover h-full w-full" />
                        </div>
                      </div>
                    )}
                    {selectedKyc.identityDocuments?.aadhaarBack && (
                      <div onClick={() => handleOpenZoom(selectedKyc.identityDocuments.aadhaarBack)} className="border border-gray-700 bg-gray-900/60 p-3 rounded-lg flex flex-col gap-2 items-center cursor-pointer hover:border-indigo-500/60 transition">
                        <span className="text-gray-500 block font-semibold">Aadhaar Card Back</span>
                        <div className="h-20 w-full bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                          <img src={selectedKyc.identityDocuments.aadhaarBack} alt="Aadhaar Back" className="object-cover h-full w-full" />
                        </div>
                      </div>
                    )}
                    {selectedKyc.identityDocuments?.panCard && (
                      <div onClick={() => handleOpenZoom(selectedKyc.identityDocuments.panCard)} className="border border-gray-700 bg-gray-900/60 p-3 rounded-lg flex flex-col gap-2 items-center cursor-pointer hover:border-indigo-500/60 transition">
                        <span className="text-gray-500 block font-semibold">PAN Card Scan</span>
                        <div className="h-20 w-full bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                          <img src={selectedKyc.identityDocuments.panCard} alt="PAN Card" className="object-cover h-full w-full" />
                        </div>
                      </div>
                    )}
                    
                    {/* Address Proof scan */}
                    {selectedKyc.addressProof?.fileUrl && (
                      <div onClick={() => handleOpenZoom(selectedKyc.addressProof.fileUrl)} className="border border-gray-700 bg-gray-900/60 p-3 rounded-lg flex flex-col gap-2 items-center cursor-pointer hover:border-indigo-500/60 transition">
                        <span className="text-gray-500 block font-semibold">Address Proof ({selectedKyc.addressProof.docType})</span>
                        <div className="h-20 w-full bg-gray-800 rounded flex items-center justify-center overflow-hidden text-lg text-indigo-400">
                          {selectedKyc.addressProof.fileUrl.endsWith('.pdf') ? <FaFileAlt /> : <img src={selectedKyc.addressProof.fileUrl} alt="Address Proof" className="object-cover h-full w-full" />}
                        </div>
                      </div>
                    )}

                    {/* Selfie Proof */}
                    {selectedKyc.selfie?.liveSelfieUrl && (
                      <div onClick={() => handleOpenZoom(selectedKyc.selfie.liveSelfieUrl)} className="border border-gray-700 bg-gray-900/60 p-3 rounded-lg flex flex-col gap-2 items-center cursor-pointer hover:border-indigo-500/60 transition">
                        <span className="text-gray-500 block font-semibold">Live Selfie Verification</span>
                        <div className="h-20 w-full bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                          <img src={selectedKyc.selfie.liveSelfieUrl} alt="Selfie Photo" className="object-cover h-full w-full" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Bank Account Details */}
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 border-b border-gray-750 pb-1.5"><FaUniversity /> Settlement Bank Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div><span className="text-gray-500 block">Holder Name</span><span className="text-gray-200 font-semibold">{selectedKyc.bankDetails?.accountHolderName}</span></div>
                    <div><span className="text-gray-500 block">Bank / IFSC</span><span className="text-gray-200 font-semibold">{selectedKyc.bankDetails?.bankName} ({selectedKyc.bankDetails?.ifscCode})</span></div>
                    <div className="col-span-2"><span className="text-gray-500 block">Account Number</span><span className="text-gray-200 font-mono font-semibold">{selectedKyc.bankDetails?.accountNumber}</span></div>
                  </div>
                </div>

              </div>

              {/* Drawer Action Controls */}
              {selectedKyc.verificationStatus === 'pending' && (
                <div className="p-6 border-t border-gray-700 bg-gray-900/40 flex gap-4">
                  <button
                    onClick={handleOpenReject}
                    disabled={actionLoading}
                    className="flex-1 bg-red-600/10 hover:bg-red-600/25 border border-red-500/30 text-red-400 hover:text-white py-3 rounded-lg font-bold text-sm transition flex items-center justify-center gap-2"
                  >
                    <FaTimes /> Reject Credentials
                  </button>
                  <button
                    onClick={() => handleApprove(selectedKyc._id)}
                    disabled={actionLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-green-500/10"
                  >
                    <FaCheck /> Approve Verification
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject Modal */}
      <AnimatePresence>
        {isRejectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative text-white"
            >
              <button 
                onClick={() => setIsRejectModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <h2 className="text-xl font-bold mb-2 text-red-400 flex items-center gap-2"><FaExclamationCircle /> Reject KYC Verification</h2>
              <p className="text-gray-400 text-sm mb-4">
                Please provide a descriptive explanation for rejecting the credentials of{' '}
                <span className="text-white font-semibold">{selectedKyc?.personalInformation?.fullName}</span>.
              </p>

              <form onSubmit={handleRejectSubmit} className="space-y-4">
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Describe why documents or details were rejected..."
                  required
                  rows={4}
                  className="w-full rounded-lg bg-gray-900 border border-gray-700 p-3 text-white placeholder-gray-500 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 text-sm"
                />
                
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsRejectModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition font-semibold text-sm"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition font-semibold text-sm disabled:opacity-50"
                  >
                    {actionLoading ? 'Rejecting...' : 'Reject Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Zoom / Lightbox Modal Viewer */}
      <AnimatePresence>
        {activeZoomUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <button
              onClick={() => setActiveZoomUrl(null)}
              className="absolute top-4 right-4 text-white bg-gray-800 hover:bg-gray-700 p-2.5 rounded-full transition"
            >
              <FaTimes size={24} />
            </button>

            {/* Interactive Image Display */}
            <div className="flex flex-col items-center justify-center max-w-full max-h-full gap-4">
              <motion.div 
                style={{ scale: zoomScale, rotate: `${rotateAngle}deg` }}
                className="overflow-hidden bg-gray-900 border border-gray-850 p-2 rounded-lg max-w-[85vw] max-h-[75vh]"
              >
                <img src={activeZoomUrl} alt="Zoomed document" className="object-contain w-full h-full" />
              </motion.div>

              {/* View control bar */}
              <div className="flex items-center gap-5 bg-gray-800 border border-gray-700/80 px-4 py-2 rounded-xl text-white text-sm">
                <button onClick={() => setZoomScale(prev => Math.min(3, prev + 0.25))} className="hover:text-indigo-400 transition" title="Zoom In"><FaSearchPlus /></button>
                <button onClick={() => setZoomScale(prev => Math.max(0.5, prev - 0.25))} className="hover:text-indigo-400 transition" title="Zoom Out"><FaSearchMinus /></button>
                <button onClick={() => setRotateAngle(prev => prev + 90)} className="hover:text-indigo-400 transition" title="Rotate"><FaUndo /></button>
                <div className="w-px h-4 bg-gray-600" />
                <a href={activeZoomUrl} download target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition flex items-center gap-1"><FaDownload /> Download</a>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};
