import React from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaUserCheck, 
  FaWallet, 
  FaCalendarAlt, 
  FaShieldAlt, 
  FaBriefcase, 
  FaQuestionCircle, 
  FaArrowRight, 
  FaStar 
} from 'react-icons/fa';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const ProviderLandingPage = () => {
  const { isAuthenticated, user } = useAuth();

  // Redirect if logged in as provider already
  if (isAuthenticated && user?.role === 'provider') {
    return <Navigate to="/provider/dashboard" replace />;
  }

  const benefits = [
    {
      icon: FaWallet,
      title: 'High Earnings & Weekly Payouts',
      desc: 'Earn up to ₹35,000+ per month. Get your earnings transferred directly to your bank account every week without delay.'
    },
    {
      icon: FaCalendarAlt,
      title: 'Be Your Own Boss',
      desc: 'Complete control over your schedule. Choose your working hours, accept jobs when you want, and take holidays at your convenience.'
    },
    {
      icon: FaBriefcase,
      title: 'Steady Stream of Jobs',
      desc: 'No more waiting for customers or printing flyers. We connect you with verified local clients looking for your trade in real-time.'
    },
    {
      icon: FaShieldAlt,
      title: 'Partner Safety & Insurance',
      desc: 'Your safety is our priority. Every partner is covered under our premium insurance policy during active job bookings.'
    }
  ];

  const onboardingSteps = [
    { num: '1', title: 'Register Online', desc: 'Create your partner profile, input your trade, experience, and contact details.' },
    { num: '2', title: 'KYC Document Validation', desc: 'Upload Aadhaar, PAN Card, and bank details inside your uploader.' },
    { num: '3', title: 'Onboarding & Activation', desc: 'Attend a brief online training and verify your service listing parameters.' },
    { num: '4', title: 'Start Earning', desc: 'Go active on the platform, receive customer bookings, and start billing!' }
  ];

  const faqs = [
    {
      q: 'How do I receive service jobs on the platform?',
      a: 'Once your KYC check is approved and you list your services, nearby clients search and book you. You will receive booking notifications on your dashboard.'
    },
    {
      q: 'What are the document requirements for KYC checks?',
      a: 'You will need to submit one primary identity card (Aadhaar or Passport or Driving License), address proof scans, a live selfie photo, and settlement bank details.'
    },
    {
      q: 'When are payouts completed for completed jobs?',
      a: 'We clear partner payouts on a weekly cycle. All completed and validated electronic booking payments are settled directly to your bank account.'
    }
  ];

  return (
    <MainLayout>
      <div className="text-white space-y-20 pb-20 bg-[#080d19]">
        
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 sm:py-32 border-b border-gray-800">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl -z-10" />

          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <span className="bg-blue-600/15 border border-blue-500/30 text-blue-400 font-bold text-xs px-3 py-1.5 rounded-full uppercase tracking-wider">
                Smart Service Partners
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
                Grow your business. <span className="text-blue-500">Earn more money.</span>
              </h1>
              <p className="text-gray-455 text-base sm:text-lg leading-relaxed text-gray-400">
                Join India's largest home services community. Partner with us to receive regular local bookings, steady payments, and complete flexible hours.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/register?role=provider">
                  <Button variant="primary" size="lg" className="flex items-center gap-2 font-bold shadow-md shadow-blue-500/20">
                    Register as Partner <FaArrowRight />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg" className="font-semibold text-gray-300 hover:text-white">
                    Partner Log In
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Visual Stats Widget Panel */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gray-850 border border-gray-700/80 p-8 rounded-3xl shadow-2xl relative"
            >
              <div className="grid grid-cols-2 gap-6">
                <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-800 text-center space-y-1">
                  <p className="text-3xl font-extrabold text-blue-400">50,000+</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Active Partners</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-800 text-center space-y-1">
                  <p className="text-3xl font-extrabold text-indigo-400">₹30,000+</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Avg. Monthly Earnings</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-800 text-center space-y-1">
                  <p className="text-3xl font-extrabold text-emerald-400">30+</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Cities Covered</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-800 text-center space-y-1">
                  <p className="text-3xl font-extrabold text-amber-400">4.8 ★</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Average Rating</p>
                </div>
              </div>

              {/* Verified badge decal */}
              <div className="mt-6 p-4 bg-blue-500/10 rounded-2xl border border-blue-500/25 flex items-center gap-3 text-sm">
                <FaUserCheck className="text-blue-400 text-2xl flex-shrink-0" />
                <p className="text-xs text-gray-300">ISO certified partner safety checkups and validations on listings.</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="max-w-5xl mx-auto px-4 space-y-10">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Why Join Smart Service?</h2>
            <p className="text-gray-400 text-sm max-w-sm mx-auto">Get absolute support, regular job flows, and clear settlements.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-8">
            {benefits.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <motion.div 
                  key={idx}
                  whileHover={{ y: -3 }}
                  className="bg-gray-800/40 border border-gray-700/60 p-6 rounded-2xl flex items-start gap-4 shadow transition duration-200"
                >
                  <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 flex-shrink-0 mt-1">
                    <Icon size={20} />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-base text-gray-200">{benefit.title}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{benefit.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Onboarding Wizard Steps */}
        <section className="bg-gray-850 py-16 border-y border-gray-800">
          <div className="max-w-5xl mx-auto px-4 space-y-12">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Simple 4-Step Onboarding</h2>
              <p className="text-gray-400 text-sm max-w-sm mx-auto">Follow this process to start taking customer bookings.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {onboardingSteps.map((step) => (
                <div key={step.num} className="bg-gray-900 border border-gray-800 p-6 rounded-2xl relative space-y-3 shadow">
                  <div className="h-10 w-10 bg-blue-600/15 border border-blue-500/30 text-blue-400 text-lg font-extrabold rounded-full flex items-center justify-center">
                    {step.num}
                  </div>
                  <h4 className="font-bold text-sm text-gray-200">{step.title}</h4>
                  <p className="text-gray-400 text-xs leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Success Stories / Reviews */}
        <section className="max-w-5xl mx-auto px-4 space-y-10">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Hear From Our Partners</h2>
            <p className="text-gray-400 text-sm max-w-sm mx-auto">Stories of service professionals growing their businesses.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gray-800 border border-gray-700/80 p-6 rounded-2xl space-y-4 shadow">
              <div className="flex gap-1 text-amber-400"><FaStar /><FaStar /><FaStar /><FaStar /><FaStar /></div>
              <p className="text-gray-300 text-xs italic leading-relaxed">
                "Signing up was the best decision. Earlier I used to depend on regular contracts or local contacts, but now I get 3 to 4 verified electrician jobs daily. Payouts are directly sent to my bank card every Tuesday."
              </p>
              <div className="flex items-center gap-3 border-t border-gray-700/50 pt-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-extrabold text-sm">R</div>
                <div>
                  <h5 className="font-bold text-xs text-gray-200">Rajesh Sharma</h5>
                  <p className="text-gray-500 text-[10px]">Electrician Partner (Delhi NCR)</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 border border-gray-700/80 p-6 rounded-2xl space-y-4 shadow">
              <div className="flex gap-1 text-amber-400"><FaStar /><FaStar /><FaStar /><FaStar /><FaStar /></div>
              <p className="text-gray-300 text-xs italic leading-relaxed">
                "I offer home cleaning and disinfection. The platform gives me absolute flexibility. I go active on the app only on weekends as I run other chores on weekdays. The customer billing details are completely transparent."
              </p>
              <div className="flex items-center gap-3 border-t border-gray-700/50 pt-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-extrabold text-sm">P</div>
                <div>
                  <h5 className="font-bold text-xs text-gray-200">Pooja Verma</h5>
                  <p className="text-gray-500 text-[10px]">Home Cleaning Specialist (Mumbai)</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto px-4 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            <p className="text-gray-400 text-sm">Got questions? We have answers for our partner community.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-gray-800 border border-gray-700/60 p-5 rounded-2xl space-y-2 shadow">
                <h4 className="font-bold text-sm text-gray-200 flex items-center gap-2">
                  <FaQuestionCircle className="text-blue-500" /> {faq.q}
                </h4>
                <p className="text-gray-400 text-xs leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </MainLayout>
  );
};
