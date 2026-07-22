import React from 'react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { RegisterForm } from '../../components/forms/RegisterForm';
import { motion } from 'framer-motion';

export const RegisterPage = () => {
  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl border border-gray-700 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
            <p className="text-gray-400">Join Smart Service today</p>
          </div>

          <RegisterForm />
        </div>
      </motion.div>
    </AuthLayout>
  );
};
