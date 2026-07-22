import React from 'react';
import { Navbar } from '../components/common/Navbar';
import { Toaster } from 'react-hot-toast';

export const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 flex flex-col">
      <Navbar />
      <main className="flex-grow flex items-center justify-center px-4">
        {children}
      </main>
      <Toaster position="top-right" />
    </div>
  );
};
