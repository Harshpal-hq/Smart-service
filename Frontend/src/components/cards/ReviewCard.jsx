import React from 'react';
import { Rating } from '../ui/Rating';
import { formatDate } from '../../utils/formatDate';
import { getInitials } from '../../utils/helpers';

export const ReviewCard = ({ review }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">
            {getInitials(review.user?.name || 'User')}
          </span>
        </div>

        <div className="flex-1">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-semibold text-white">
                {review.user?.name || 'Anonymous'}
              </p>
              <p className="text-gray-400 text-sm">
                {formatDate(review.createdAt, 'relative')}
              </p>
            </div>
          </div>

          <Rating value={review.rating} readonly />

          <p className="text-gray-300 mt-3 text-sm">{review.comment}</p>
        </div>
      </div>
    </div>
  );
};
