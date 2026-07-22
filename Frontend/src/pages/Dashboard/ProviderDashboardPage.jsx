import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { AnalyticsCard } from '../../components/cards/AnalyticsCard';
import { Loader } from '../../components/loaders/Loader';
import { providerService } from '../../services/provider.service';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { FaCalendarAlt, FaDollarSign, FaChartBar, FaTools, FaClipboardCheck, FaUpload, FaFilePdf, FaImage } from 'react-icons/fa';

// KYC Zod validation schema
const kycSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  gstNumber: z.string().min(15, 'GST number must be 15 characters').max(15, 'GST number must be 15 characters'),
  panNumber: z.string().min(10, 'PAN number must be 10 characters').max(10, 'PAN number must be 10 characters'),
  documents: z.any().refine((files) => files && files.length > 0, 'At least one verification document is required'),
});

export const ProviderDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kycData, setKycData] = useState(null);
  const [kycLoading, setKycLoading] = useState(true);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(kycSchema),
  });

  useEffect(() => {
    fetchAnalytics();
    fetchKycStatus();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await providerService.getProviderAnalytics();
      setAnalytics(response.data || response);
    } catch (error) {
      toast.error('Failed to load provider analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchKycStatus = async () => {
    try {
      setKycLoading(true);
      const response = await providerService.getKycStatus();
      setKycData(response.data || response);
    } catch (error) {
      toast.error('Failed to load KYC status');
    } finally {
      setKycLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      toast.error('You can upload up to 5 files maximum');
      return;
    }
    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      toast.error('File size cannot exceed 10MB per document');
      return;
    }
    setSelectedFiles(files);
  };

  const onKycSubmit = async (data) => {
    setSubmittingKyc(true);
    try {
      const formData = new FormData();
      formData.append('businessName', data.businessName);
      formData.append('gstNumber', data.gstNumber);
      formData.append('panNumber', data.panNumber);

      // Append files
      if (selectedFiles && selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
          formData.append('documents', file);
        });
      }

      await providerService.submitKyc(formData);
      toast.success('KYC documents submitted successfully. Status is now pending.');
      reset();
      setSelectedFiles([]);
      fetchKycStatus();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit KYC details');
    } finally {
      setSubmittingKyc(false);
    }
  };

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <h1 className="text-3xl font-bold text-white">Provider Dashboard</h1>

        {/* Analytics cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnalyticsCard
            icon={FaCalendarAlt}
            label="Total Bookings"
            value={analytics?.totalBookings || 0}
          />
          <AnalyticsCard
            icon={FaDollarSign}
            label="Total Earnings"
            value={`₹${analytics?.totalEarnings || 0}`}
          />
          <AnalyticsCard
            icon={FaChartBar}
            label="Completion Rate"
            value={`${analytics?.completionRate || 0}%`}
          />
          <AnalyticsCard
            icon={FaTools}
            label="Active Services"
            value={analytics?.activeServices || 0}
          />
        </div>

        {/* KYC Verification Form / Panel */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-700 pb-4 mb-6">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FaClipboardCheck className="text-indigo-400" /> Provider KYC Status Verification
              </h3>
              <p className="text-gray-400 text-sm mt-1">Submit documents to verify your business and list services.</p>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider ${kycData?.kycStatus === 'verified'
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : kycData?.kycStatus === 'pending'
                  ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
              {kycLoading ? 'Loading...' : kycData?.kycStatus || 'Not Submitted'}
            </span>
          </div>

          {!kycLoading && kycData?.isKycVerified !== true && kycData?.kycStatus !== 'pending' && (
            <form onSubmit={handleSubmit(onKycSubmit)} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <Input
                  label="Registered Business Name"
                  placeholder="ACME Services Co."
                  {...register('businessName')}
                  error={errors.businessName?.message}
                />
                <Input
                  label="GSTIN Number (15 chars)"
                  placeholder="29AAAAA1111A1Z1"
                  maxLength={15}
                  {...register('gstNumber')}
                  error={errors.gstNumber?.message}
                />
                <Input
                  label="PAN Card Number (10 chars)"
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  {...register('panNumber')}
                  error={errors.panNumber?.message}
                />
              </div>

              {/* Document File Uploader */}
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-gray-300 mb-2">Upload Verification Documents (PDFs/Images, Max 5, 10MB each)</label>
                <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 bg-gray-900/50 flex flex-col items-center justify-center text-center cursor-pointer hover:border-indigo-500 transition relative">
                  <FaUpload className="text-4xl text-gray-500 mb-3" />
                  <p className="text-white font-medium text-sm">Drag files here or click to select files</p>
                  <p className="text-xs text-gray-400 mt-1">Supports PDF, PNG, JPG, or JPEG</p>
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    {...register('documents')}
                    onChange={(e) => {
                      register('documents').onChange(e);
                      handleFileChange(e);
                    }}
                  />
                </div>
                {errors.documents?.message && <p className="text-red-500 text-xs mt-1">{errors.documents.message}</p>}

                {/* Selected Files Preview List */}
                {selectedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-semibold text-gray-400">Selected Files:</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-900 px-3 py-2 rounded-lg text-xs text-gray-300 border border-gray-700">
                          {file.type === 'application/pdf' ? <FaFilePdf className="text-red-500" /> : <FaImage className="text-blue-500" />}
                          <span className="truncate flex-1">{file.name}</span>
                          <span className="text-gray-500">({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" disabled={submittingKyc}>
                  {submittingKyc ? 'Submitting KYC Verification...' : 'Submit Verification Docs'}
                </Button>
              </div>
            </form>
          )}

          {!kycLoading && kycData?.kycStatus === 'pending' && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 rounded-xl p-4 text-sm">
              Your verification request has been received and is under review. You'll be notified via socket/email when it is approved.
            </div>
          )}

          {!kycLoading && kycData?.isKycVerified === true && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl p-4 text-sm">
              Your account has been fully verified! You are authorized to list services and complete customer bookings.
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
};
