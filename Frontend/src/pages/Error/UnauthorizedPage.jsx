import React from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { FaLock, FaHome } from 'react-icons/fa';

export const UnauthorizedPage = () => {
  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <FaLock className="text-9xl text-red-600 mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-white mb-4">Access Denied</h1>
        <p className="text-xl text-gray-400 mb-8">You don't have permission to access this page.</p>
        <Link to="/">
          <Button variant="primary" size="lg" className="flex items-center gap-2 mx-auto">
            <FaHome /> Back to Home
          </Button>
        </Link>
      </div>
    </MainLayout>
  );
};
