import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const menuVariants = {
    closed: { opacity: 0, y: -20 },
    open: { opacity: 1, y: 0 },
  };

  return (
    <nav className="bg-royal text-white shadow-xl border-b-4 border-glacier sticky top-0 z-50 backdrop-blur-sm bg-royal/95">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold tracking-wider flex items-center gap-2 hover:scale-105 transition-transform">
            <svg className="w-6 h-6 text-glacier" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L3 9h3v11h12V9h3L12 2zm0 2.8L18.5 9H5.5L12 4.8z"/>
            </svg>
            CivicConnect
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-100 hover:text-glacier transition-colors font-medium relative group">
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-glacier transition-all group-hover:w-full"></span>
            </Link>
            <Link to="/report" className="text-gray-100 hover:text-glacier transition-colors font-medium relative group">
              Report Issue
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-glacier transition-all group-hover:w-full"></span>
            </Link>
            <Link to="/track" className="text-gray-100 hover:text-glacier transition-colors font-medium relative group">
              Track Ticket
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-glacier transition-all group-hover:w-full"></span>
            </Link>
            {user?.role === 'Admin' && (
              <Link to="/admin" className="flex items-center gap-2 text-gray-100 hover:text-glacier transition-colors font-medium relative group">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
                </svg>
                Dashboard
              </Link>
            )}
            {user ? (
              <Link to="/profile" className="flex items-center justify-center rounded-full border border-white/20 bg-white/10 p-2 text-gray-100 hover:border-glacier hover:text-glacier transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            ) : (
              <>
                <Link to="/register" className="font-medium text-gray-100 hover:text-glacier transition-colors relative group">
                  Register
                </Link>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden text-white focus:outline-none"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial="closed"
              animate="open"
              exit="closed"
              variants={menuVariants}
              transition={{ duration: 0.3 }}
              className="md:hidden mt-4 pb-4 border-t border-glacier/30"
            >
              <div className="flex flex-col space-y-4 pt-4">
                <Link to="/" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium">
                  Home
                </Link>
                <Link to="/report" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium">
                  Report Issue
                </Link>
                <Link to="/track" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium">
                  Track Ticket
                </Link>

                {user?.role === 'Admin' && (
                  <Link to="/admin" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
                    </svg>
                    Dashboard
                  </Link>
                )}

                {user ? (
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Profile
                  </Link>
                ) : (
                  <>
                    <Link to="/register" onClick={() => setIsOpen(false)} className="text-gray-100 hover:text-glacier transition-colors font-medium">
                      Register
                    </Link>
                    <Link to="/login" onClick={() => setIsOpen(false)} className="btn-secondary">
                      Login
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;