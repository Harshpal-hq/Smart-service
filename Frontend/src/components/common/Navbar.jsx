import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaHome, FaTools, FaSearch, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';

export const Navbar = ({ onToggleSidebar }) => {
  const { isAuthenticated, user } = useAuth();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <nav className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-gray-700 sticky top-0 z-40 backdrop-blur-sm h-16 flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-full">
          
          {/* Mobile search is active overlay/full-width view */}
          {isMobileSearchOpen ? (
            <div className="flex items-center w-full gap-2 transition duration-200">
              <input
                type="text"
                autoFocus
                placeholder="Search services..."
                className="w-full bg-[#1f2937] border border-indigo-500 rounded-lg px-4 py-2 text-white outline-none text-sm placeholder-gray-400"
              />
              <button 
                onClick={() => setIsMobileSearchOpen(false)}
                className="text-gray-400 hover:text-white p-2 transition"
              >
                <FaTimes size={20} />
              </button>
            </div>
          ) : (
            <>
              {/* Left Side: Hamburger & Logo */}
              <div className="flex items-center gap-3">
                {isAuthenticated && (
                  <button
                    onClick={onToggleSidebar}
                    className="md:hidden text-white text-xl hover:text-blue-400 transition focus:outline-none"
                    aria-label="Toggle Navigation Drawer"
                  >
                    <FaBars />
                  </button>
                )}

                <Link to="/" className="flex items-center gap-2">
                  <FaTools className="text-2xl text-blue-500" />
                  <span className="font-bold text-lg text-white tracking-wide">Smart Service</span>
                </Link>
              </div>

              {/* Middle: Desktop Search Bar */}
              <div className="hidden md:flex flex-1 justify-center max-w-md mx-8">
                <div className="w-full flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-lg px-4 py-2 focus-within:border-blue-500 transition duration-150">
                  <FaSearch className="text-gray-400 text-sm flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search services..."
                    className="w-full bg-transparent outline-none text-white text-sm placeholder-gray-400"
                  />
                </div>
              </div>

              {/* Right Side: Home, Search Icon (Mobile), User Profile */}
              <div className="flex items-center gap-4">
                
                {/* Search Icon (Visible on Mobile only) */}
                <button
                  onClick={() => setIsMobileSearchOpen(true)}
                  className="md:hidden text-gray-400 hover:text-white p-2 transition"
                  aria-label="Open Search Bar"
                >
                  <FaSearch size={18} />
                </button>

                {/* Home Link (Visible on Desktop only) */}
                <Link
                  to="/"
                  className="hidden md:flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold"
                >
                  <FaHome /> Home
                </Link>

                {/* Profile Section */}
                {isAuthenticated ? (
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-700 hover:bg-gray-800 transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 text-xs font-bold overflow-hidden">
                      {user?.profileImage ? (
                        <img src={user.profileImage} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    <span className="hidden sm:inline text-white text-sm font-semibold truncate max-w-[120px]">
                      {user?.name}
                    </span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/login"
                      className="px-4 py-2 text-white hover:bg-gray-800 rounded-lg transition-colors text-sm font-semibold"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-bold shadow-md shadow-blue-900/20"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      </div>
    </nav>
  );
};
