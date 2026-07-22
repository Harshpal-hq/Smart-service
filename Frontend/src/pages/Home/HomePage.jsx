import React, { useState } from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaWrench, 
  FaBolt, 
  FaBroom, 
  FaHammer, 
  FaPaintRoller, 
  FaWind, 
  FaTv, 
  FaSpa, 
  FaMapMarkerAlt, 
  FaSearch, 
  FaShieldAlt, 
  FaStar, 
  FaPercentage, 
  FaCheckCircle, 
  FaArrowRight 
} from 'react-icons/fa';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Search States
  const [selectedCity, setSelectedCity] = useState('New Delhi');
  const [searchQuery, setSearchQuery] = useState('');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);

  if (isAuthenticated && user) {
    const redirectPath = 
      user.role === 'admin' 
        ? '/admin/dashboard' 
        : user.role === 'provider' 
        ? '/provider/dashboard' 
        : '/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  const cities = ['New Delhi', 'Mumbai', 'Kolkata', 'Bangalore', 'Chennai', 'Hyderabad'];

  const categoriesList = [
    { name: 'AC Repair', icon: FaWind, pathName: 'AC Repair', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
    { name: 'Electrical', icon: FaBolt, pathName: 'Electrical', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { name: 'Cleaning', icon: FaBroom, pathName: 'Cleaning', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { name: 'Plumbing', icon: FaWrench, pathName: 'Plumbing', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { name: 'Carpentry', icon: FaHammer, pathName: 'Carpentry', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
    { name: 'Painting', icon: FaPaintRoller, pathName: 'Painting', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { name: 'Appliance Repair', icon: FaTv, pathName: 'Appliance Repair', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
    { name: 'Beauty & Wellness', icon: FaSpa, pathName: 'Beauty & Wellness', color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' }
  ];

  const promos = [
    { title: 'AC General Service', discount: 'Flat 20% Off', rating: '4.8 ★', desc: 'Expert cleaning and gas checkup before summer hits.', price: '₹499' },
    { title: 'Deep House Cleaning', discount: 'Save ₹500', rating: '4.9 ★', desc: 'Full deep cleanup of rooms, kitchen, and washrooms.', price: '₹1,299' },
    { title: 'Plumbing Diagnostic', discount: 'Free Checkup', rating: '4.7 ★', desc: 'Free visit and leak audit by certified technicians.', price: '₹0' },
    { title: 'Spa & Salon Package', discount: '15% Off Code', rating: '4.9 ★', desc: 'Relaxing aromatherapy massage and facial treatment.', price: '₹899' }
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/services');
    }
  };

  const handleCategoryClick = (catName) => {
    navigate(`/services?category=${encodeURIComponent(catName)}`);
  };

  return (
    <MainLayout>
      <div className="text-white space-y-16 pb-20">
        
        {/* Hero Section: Urban Company Header banner */}
        <section className="relative overflow-hidden bg-[#0a0f1d] border-b border-gray-800 py-24 lg:py-32">
          {/* Decorative backdrop gradients */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/10 rounded-full blur-2xl -z-10" />

          <div className="max-w-4xl mx-auto text-center px-4 space-y-8">
            <motion.div
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
                Home services, <span className="text-blue-500">on demand.</span>
              </h1>
              <p className="text-gray-400 text-lg max-w-xl mx-auto">
                Book verified professionals for plumbing, electrical work, deep cleaning, and appliance servicing instantly.
              </p>
            </motion.div>

            {/* City + Search Inputs Bar Wrapper */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="bg-gray-800 border border-gray-700/60 p-2 rounded-2xl flex flex-col md:flex-row items-center gap-2 max-w-2xl mx-auto shadow-2xl relative z-20"
            >
              {/* City Picker dropdown */}
              <div className="relative w-full md:w-48 border-b md:border-b-0 md:border-r border-gray-700 pb-2 md:pb-0">
                <button
                  type="button"
                  onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 font-semibold hover:text-white transition"
                >
                  <span className="flex items-center gap-2 truncate">
                    <FaMapMarkerAlt className="text-blue-500" /> {selectedCity}
                  </span>
                  <span className="text-gray-500 text-xs">▼</span>
                </button>

                {cityDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-full bg-gray-900 border border-gray-700 rounded-lg shadow-xl py-1 z-30 text-left">
                    {cities.map((city) => (
                      <button
                        key={city}
                        onClick={() => {
                          setSelectedCity(city);
                          setCityDropdownOpen(false);
                        }}
                        className="w-full block px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-gray-800 hover:text-white transition"
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Global search input */}
              <form onSubmit={handleSearchSubmit} className="w-full flex items-center gap-2 px-3 py-1 flex-1">
                <FaSearch className="text-gray-500 text-sm" />
                <input
                  type="text"
                  placeholder="Search for AC repair, deep clean, plumber..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-white placeholder-gray-500 outline-none"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow"
                >
                  Find
                </button>
              </form>
            </motion.div>

            {/* Quick tag suggestions */}
            <div className="flex flex-wrap justify-center gap-2.5 text-xs text-gray-500">
              <span className="text-gray-400">Popular:</span>
              {['AC Servicing', 'Sofa Cleaning', 'Bathroom Deep Clean', 'Plumbers'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setSearchQuery(tag);
                    navigate(`/services?search=${encodeURIComponent(tag)}`);
                  }}
                  className="hover:text-blue-400 hover:underline transition"
                >
                  {tag}
                </button>
              ))}
            </div>

          </div>
        </section>

        {/* Categories Services Grid Section */}
        <section className="max-w-5xl mx-auto px-4 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold">Services Offered</h2>
            <p className="text-gray-400 text-xs">Select a category to locate verified technicians near you.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {categoriesList.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <motion.div
                  key={cat.name}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleCategoryClick(cat.pathName)}
                  className="bg-gray-800/40 hover:bg-gray-800 border border-gray-700/60 hover:border-gray-600 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4 cursor-pointer transition-all duration-200 group hover:-translate-y-1 shadow-lg"
                >
                  <div className={`p-4 rounded-xl border flex items-center justify-center text-2xl transition duration-200 group-hover:scale-110 ${cat.color}`}>
                    <Icon />
                  </div>
                  <span className="font-bold text-sm tracking-wide group-hover:text-blue-400 transition">{cat.name}</span>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Promo Slider/Discounts Row */}
        <section className="max-w-5xl mx-auto px-4 space-y-6 pt-4">
          <div className="flex justify-between items-end border-b border-gray-800 pb-3">
            <div>
              <h2 className="text-2xl font-bold">Trending & Noteworthy</h2>
              <p className="text-gray-400 text-xs mt-0.5">Top-booked offers by clients this week.</p>
            </div>
            <Link to="/services" className="text-blue-400 hover:text-blue-300 font-semibold text-xs flex items-center gap-1 transition">
              See all <FaArrowRight size={10} />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {promos.map((promo, idx) => (
              <div key={idx} className="bg-gray-800 border border-gray-700/80 rounded-xl p-5 shadow flex flex-col justify-between space-y-4 hover:border-gray-600 transition">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                      <FaPercentage /> {promo.discount}
                    </span>
                    <span className="text-[10px] font-bold text-amber-400">{promo.rating}</span>
                  </div>
                  <h4 className="font-bold text-sm text-white">{promo.title}</h4>
                  <p className="text-gray-400 text-[11px] leading-relaxed">{promo.desc}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-700/60">
                  <span className="font-extrabold text-sm text-gray-200">{promo.price}</span>
                  <button 
                    onClick={() => navigate('/services')}
                    className="text-[11px] font-bold text-blue-500 hover:text-white bg-blue-600/10 hover:bg-blue-600 px-3 py-1.5 rounded-lg border border-blue-500/20 transition"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* The UC Promise / Guarantee Cards */}
        <section className="bg-gray-850 py-16 border-y border-gray-800">
          <div className="max-w-5xl mx-auto px-4 space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold flex items-center justify-center gap-2">
                The <span className="text-blue-500">Smart Service</span> Guarantee
              </h2>
              <p className="text-gray-400 text-sm max-w-md mx-auto">Providing a safe, transparent, and premium service checkup at every appointment.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex flex-col gap-3 shadow hover:border-blue-500/20 transition">
                <FaCheckCircle className="text-3xl text-blue-400" />
                <h4 className="font-bold text-base">Verified & Certified Pros</h4>
                <p className="text-xs text-gray-400 leading-relaxed">Every professional goes through rigorous background checks, document verification, and skill certification trials.</p>
              </div>
              <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex flex-col gap-3 shadow hover:border-blue-500/20 transition">
                <FaShieldAlt className="text-3xl text-indigo-400" />
                <h4 className="font-bold text-base">Upfront Billing Transparency</h4>
                <p className="text-xs text-gray-400 leading-relaxed">No hidden fees or unexpected changes. Receive items-wise billing receipts detailing diagnostic prices beforehand.</p>
              </div>
              <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex flex-col gap-3 shadow hover:border-blue-500/20 transition">
                <FaStar className="text-3xl text-amber-400" />
                <h4 className="font-bold text-base">Post-Service Warranty Cover</h4>
                <p className="text-xs text-gray-400 leading-relaxed">All jobs are protected by our 15-day service warrantee. Any repairs needed post-service are handled free of charge.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Provider CTA Banner */}
        <section className="max-w-5xl mx-auto px-4">
          <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-blue-900/40 border border-blue-500/20 rounded-3xl p-10 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-2xl font-bold">Offer services on Smart Service?</h3>
              <p className="text-gray-400 text-xs max-w-sm">Join a community of 50,000+ professionals offering plumbing, spa, cleaning, and maintenance.</p>
            </div>
            <Link to="/become-a-partner">
              <Button variant="primary" size="lg" className="flex items-center gap-2">
                Join as Provider <FaArrowRight />
              </Button>
            </Link>
          </div>
        </section>

      </div>
    </MainLayout>
  );
};
