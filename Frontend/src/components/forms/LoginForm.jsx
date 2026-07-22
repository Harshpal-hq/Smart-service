import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGoogle, FaEnvelope, FaLock, FaKey, FaChevronRight } from 'react-icons/fa';

// Define validation schemas matching backend validators
const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().optional(),
  otp: z.string().optional(),
});

export const LoginForm = () => {
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp' | 'google'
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
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      otp: '',
    },
  });

  const emailValue = watch('email');
  const passwordValue = watch('password');
  const otpValue = watch('otp');

  // Request OTP from backend
  const handleSendOTP = async () => {
    if (!emailValue || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setError('email', { type: 'manual', message: 'Enter a valid email first' });
      return;
    }

    setLoading(true);
    try {
      await authService.sendOTP(emailValue, 'login');
      setOtpSent(true);
      toast.success('OTP sent successfully to your email!');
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
      if (loginMethod === 'password') {
        if (!data.password || data.password.length < 6) {
          setError('password', { type: 'manual', message: 'Password must be at least 6 characters' });
          setLoading(false);
          return;
        }
        response = await authService.login(data.email, data.password);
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
        response = await authService.loginWithOtp(data.email, data.otp);
      }

      // Sync and log in
      login(response.user, response.token);
      toast.success('Welcome back, ' + response.user.name + '!');
      
      const role = response.user.role;
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'provider') {
        navigate('/provider/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Google Login mockup (simulates sending the ID token to the server)
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Stub values simulating successful client SDK integration
      const googleToken = 'dummy_google_jwt_token_string';
      const email = 'google-user@example.com';
      const name = 'Google User';
      const googleId = '1234567890';

      const response = await authService.loginWithGoogle(googleToken, email, name, googleId);
      login(response.user, response.token);
      toast.success('Logged in with Google!');
      navigate(response.user.role === 'provider' ? '/provider/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toggles */}
      <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-700/50">
        {['password', 'otp', 'google'].map((method) => (
          <button
            key={method}
            onClick={() => {
              setLoginMethod(method);
              setOtpSent(false);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
              loginMethod === method
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {method === 'otp' ? 'OTP' : method}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {loginMethod !== 'google' ? (
          <motion.form
            key="login-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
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

            {loginMethod === 'password' && (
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
            )}

            {loginMethod === 'otp' && otpSent && (
              <div className="relative">
                <Input
                  label="6-Digit OTP"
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
              {loginMethod === 'otp' && !otpSent ? (
                <Button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={loading}
                  variant="primary"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending...' : 'Send Verification OTP'}
                  <FaChevronRight className="text-xs" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={loading}
                  variant="primary"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center gap-2"
                >
                  {loading ? 'Processing...' : loginMethod === 'password' ? 'Login with Password' : 'Verify & Log In'}
                  <FaChevronRight className="text-xs" />
                </Button>
              )}
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="google-login"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4 text-center"
          >
            <p className="text-sm text-gray-400">Authenticate instantly using your Google credentials.</p>
            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="outline"
              className="w-full py-3 border border-slate-700 bg-slate-900 text-white flex items-center justify-center gap-3 hover:bg-slate-800"
            >
              <FaGoogle className="text-red-500 text-lg" />
              {loading ? 'Connecting Google Account...' : 'Continue with Google'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-sm text-gray-400 pt-4 border-t border-slate-800">
        Don't have an account?{' '}
        <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium">
          Sign up
        </Link>
      </p>
    </div>
  );
};
