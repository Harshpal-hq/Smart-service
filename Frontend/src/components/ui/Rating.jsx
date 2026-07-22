import React from 'react';
import { FaStar } from 'react-icons/fa';

export const Rating = ({
  value = 0,
  onChange = null,
  size = 'md',
  readonly = false,
  className = '',
}) => {
  const sizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readonly && onChange && onChange(star)}
          className={`${sizes[size]} transition-colors ${
            star <= value ? 'text-yellow-400' : 'text-gray-600'
          } ${readonly ? 'cursor-default' : 'cursor-pointer hover:text-yellow-400'}`}
          disabled={readonly}
        >
          <FaStar />
        </button>
      ))}
    </div>
  );
};
