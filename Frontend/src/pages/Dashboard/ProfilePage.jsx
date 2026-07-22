import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/user.service';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaCamera, FaKey } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// Validation Schemas
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional().refine((val) => {
    if (!val) return true;
    return /^[0-9+\-\s()]{10,15}$/.test(val);
  }, { message: 'Invalid phone number format' }),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional().refine((val) => {
    if (!val) return true;
    return /^\d{4,10}$/.test(val);
  }, { message: 'Invalid pincode format (4-10 digits)' }),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Forms
  const { register: registerProfile, handleSubmit: handleProfileSubmit, setValue, formState: { errors: profileErrors } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword, formState: { errors: passwordErrors } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await userService.getProfile();
      const prof = response.data || response.user || response;
      
      setValue('name', prof.name || '');
      setValue('phone', prof.phone || '');
      setValue('street', prof.address?.street || '');
      setValue('city', prof.address?.city || '');
      setValue('state', prof.address?.state || '');
      setValue('pincode', prof.address?.pincode || '');

      // Sync AuthContext if values changed
      updateUser(prof);
    } catch (error) {
      toast.error('Failed to load profile details');
    } finally {
      setLoading(false);
    }
  };

  const onProfileSave = async (data) => {
    setProfileSaving(true);
    try {
      const payload = {
        name: data.name,
        phone: data.phone,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
        }
      };

      const response = await userService.updateProfile(payload);
      const updatedUser = response.data || response.user || response;
      updateUser(updatedUser);
      toast.success('Profile updated successfully');
      setEditMode(false);
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const onPasswordChangeSubmit = async (data) => {
    setPasswordSaving(true);
    try {
      await authService.changePassword(data.currentPassword, data.newPassword);
      toast.success('Password changed successfully. You will be logged out of other devices.');
      resetPassword();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image file exceeds the 5MB limit');
      return;
    }

    setImageUploading(true);
    try {
      const response = await userService.uploadProfileImage(file);
      toast.success('Profile image updated!');
      // Update profile picture locally
      updateUser({ profileImage: response.profileImage });
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setImageUploading(false);
    }
  };

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <h1 className="text-3xl font-bold text-white">My Profile</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Avatar & Image upload */}
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 flex flex-col items-center justify-center space-y-4">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-500 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-extrabold shadow-lg">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-full cursor-pointer shadow-lg transition-transform hover:scale-105 border border-white/20">
                <FaCamera className="text-sm" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={imageUploading}
                />
              </label>
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-gray-400 capitalize text-sm mt-1">{user?.role}</p>
            </div>
            {imageUploading && <p className="text-xs text-indigo-400 animate-pulse">Uploading new avatar...</p>}
          </div>

          {/* Right Column: Edit Profile details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-700 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FaUser className="text-indigo-400" /> Personal Details
                </h3>
                <button
                  type="button"
                  onClick={() => setEditMode(!editMode)}
                  className="bg-slate-700 hover:bg-slate-650 px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-2"
                >
                  <FaEdit /> {editMode ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              <form onSubmit={handleProfileSubmit(onProfileSave)} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    disabled={!editMode}
                    {...registerProfile('name')}
                    error={profileErrors.name?.message}
                  />
                  <div className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-500 text-sm outline-none cursor-not-allowed opacity-60"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Phone Number"
                    disabled={!editMode}
                    {...registerProfile('phone')}
                    error={profileErrors.phone?.message}
                  />
                  <Input
                    label="Pincode"
                    disabled={!editMode}
                    {...registerProfile('pincode')}
                    error={profileErrors.pincode?.message}
                  />
                </div>

                <Input
                  label="Address Street"
                  disabled={!editMode}
                  {...registerProfile('street')}
                  error={profileErrors.street?.message}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="City"
                    disabled={!editMode}
                    {...registerProfile('city')}
                    error={profileErrors.city?.message}
                  />
                  <Input
                    label="State"
                    disabled={!editMode}
                    {...registerProfile('state')}
                    error={profileErrors.state?.message}
                  />
                </div>

                {editMode && (
                  <Button type="submit" variant="primary" disabled={profileSaving} className="flex items-center gap-2">
                    <FaSave /> {profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}
                  </Button>
                )}
              </form>
            </div>

            {/* Change Password Panel */}
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-gray-700 pb-4">
                <FaKey className="text-indigo-400" /> Change Account Password
              </h3>

              <form onSubmit={handlePasswordSubmit(onPasswordChangeSubmit)} className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="••••••••"
                  {...registerPassword('currentPassword')}
                  error={passwordErrors.currentPassword?.message}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    {...registerPassword('newPassword')}
                    error={passwordErrors.newPassword?.message}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="••••••••"
                    {...registerPassword('confirmPassword')}
                    error={passwordErrors.confirmPassword?.message}
                  />
                </div>

                <Button type="submit" variant="primary" disabled={passwordSaving}>
                  {passwordSaving ? 'Updating Password...' : 'Change Password'}
                </Button>
              </form>
            </div>

            {/* Account Panel */}
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-gray-700 pb-4">
                Account
              </h3>
              <div className="flex flex-col space-y-4">
                <p className="text-sm text-gray-400">
                  Manage your account status and session settings.
                </p>
                <div className="border-t border-gray-700/50 pt-4">
                  <button
                    onClick={() => setIsLogoutConfirmOpen(true)}
                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition duration-200 shadow-md shadow-red-900/20"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </motion.div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {isLogoutConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-sm w-full p-6 text-white"
            >
              <h3 className="text-lg font-bold text-white mb-2">Logout</h3>
              <p className="text-gray-400 text-sm mb-6">Are you sure you want to logout?</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsLogoutConfirmOpen(false)}
                  className="px-4 py-2 bg-gray-750 hover:bg-gray-700 text-gray-300 rounded-lg text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      await authService.logout();
                      logout();
                      toast.success('Logged out successfully');
                      navigate('/');
                    } catch (error) {
                      toast.error('Failed to logout');
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};
