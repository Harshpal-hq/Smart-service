import React from 'react';
import { motion } from 'framer-motion';

export const Loader = ({ size = 'md', fullScreen = false }) => {
  const sizeMap = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };

  const container = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    initial: { opacity: 0, scale: 0 },
    animate: { opacity: 1, scale: 1 },
    transition: { type: 'spring', stiffness: 200, damping: 15 },
  };

  const Component = (
    <div className="flex items-center justify-center gap-2">
      <motion.div
        variants={container}
        initial="initial"
        animate="animate"
        className="flex gap-2"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            variants={item}
            className={`${sizeMap[size]} rounded-full bg-gradient-to-r from-blue-500 to-blue-700`}
          />
        ))}
      </motion.div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
        {Component}
      </div>
    );
  }

  return Component;
};
