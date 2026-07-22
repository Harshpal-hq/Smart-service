import React from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { FaHome } from 'react-icons/fa';

export const NotFoundPage = () => {
  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <div className="text-9xl font-bold text-blue-600 mb-4">404</div>
        <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
        <p className="text-xl text-gray-400 mb-8">The page you're looking for doesn't exist.</p>
        <Link to="/">
          <Button variant="primary" size="lg" className="flex items-center gap-2 mx-auto">
            <FaHome /> Back to Home
          </Button>
        </Link>
      </div>
    </MainLayout>
  );
};
