import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaKey, FaChevronRight } from 'react-icons/fa';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional().refine((val) => {
    if (!val) return true;
    return /^[0-9+\-\s()]{10,15}$/.test(val);
  }, { message: 'Invalid phone number format' }),
  role: z.enum(['user', 'provider']),
  otp: z.string().optional(),
});

export const RegisterForm = () => {
  const [regMethod, setRegMethod] = useState('password'); // 'password' | 'otp'
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      role: 'user',
      otp: '',
    },
  });

  const nameValue = watch('name');
  const emailValue = watch('email');
  const passwordValue = watch('password');
  const phoneValue = watch('phone');
  const roleValue = watch('role');

  const handleSendOTP = async () => {
    if (!emailValue || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setError('email', { type: 'manual', message: 'Enter a valid email first' });
      return;
    }

    setLoading(true);
    try {
      await authService.sendOTP(emailValue, 'registration');
      setOtpSent(true);
      toast.success('Verification OTP sent to ' + emailValue);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let response;
      if (regMethod === 'password') {
        if (data.role === 'provider') {
          response = await authService.registerProvider(data.name, data.email, data.password, data.phone);
        } else {
          response = await authService.register(data.name, data.email, data.password);
        }
      } else {
        if (!otpSent) {
          await handleSendOTP();
          setLoading(false);
          return;
        }

        if (!data.otp || !/^\d{6}$/.test(data.otp)) {
          setError('otp', { type: 'manual', message: 'OTP must be exactly 6 digits' });
          setLoading(false);
          return;
        }

        if (data.role === 'provider') {
          response = await authService.registerProviderWithOtp(data.email, data.otp, data.name, data.password, data.phone);
        } else {
          response = await authService.registerWithOtp(data.email, data.otp, data.name, data.password);
        }
      }

      login(response.user);
      toast.success('Registration successful! Welcome, ' + response.user.name);
      navigate(data.role === 'provider' ? '/provider/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toggles */}
      <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-700/50">
        <button
          type="button"
          onClick={() => {
            setRegMethod('password');
            setOtpSent(false);
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            regMethod === 'password'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Password Signup
        </button>
        <button
          type="button"
          onClick={() => {
            setRegMethod('otp');
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            regMethod === 'otp'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          OTP Signup
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="relative">
          <Input
            label="Full Name"
            placeholder="John Doe"
            {...register('name')}
            error={errors.name?.message}
          />
          <span className="absolute right-3 top-9 text-slate-500">
            <FaUser />
          </span>
        </div>

        <div className="relative">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            error={errors.email?.message}
            disabled={otpSent}
          />
          <span className="absolute right-3 top-9 text-slate-500">
            <FaEnvelope />
          </span>
        </div>

        <div className="relative">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
          />
          <span className="absolute right-3 top-9 text-slate-500">
            <FaLock />
          </span>
        </div>

        <div className="relative">
          <Input
            label="Phone Number (Optional)"
            type="text"
            placeholder="+919876543210"
            {...register('phone')}
            error={errors.phone?.message}
          />
          <span className="absolute right-3 top-9 text-slate-500">
            <FaPhone />
          </span>
        </div>

        <Select
          label="Account Type"
          {...register('role')}
          options={[
            { label: 'Client / User', value: 'user' },
            { label: 'Service Provider', value: 'provider' },
          ]}
        />

        {regMethod === 'otp' && otpSent && (
          <div className="relative">
            <Input
              label="Enter 6-Digit OTP"
              type="text"
              placeholder="123456"
              maxLength={6}
              {...register('otp')}
              error={errors.otp?.message}
            />
            <span className="absolute right-3 top-9 text-slate-500">
              <FaKey />
            </span>
          </div>
        )}

        <div className="pt-2">
          {regMethod === 'otp' && !otpSent ? (
            <Button
              type="button"
              onClick={handleSendOTP}
              disabled={loading}
              variant="primary"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center gap-2"
            >
              {loading ? 'Sending OTP...' : 'Send Verification OTP'}
              <FaChevronRight className="text-xs" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={loading}
              variant="primary"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center gap-2"
            >
              {loading ? 'Processing...' : 'Register Account'}
              <FaChevronRight className="text-xs" />
            </Button>
          )}
        </div>
      </form>

      <p className="text-center text-sm text-gray-400 pt-4 border-t border-slate-800">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">
          Login
        </Link>
      </p>
    </div>
  );
};
