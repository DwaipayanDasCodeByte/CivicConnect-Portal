import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-blue-800 text-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold tracking-wider">
            CivicConnect Portal
          </Link>
          <div className="flex space-x-6">
            <Link to="/report" className="hover:text-blue-200 transition-colors">
              Report Issue
            </Link>
            <Link to="/track" className="hover:text-blue-200 transition-colors">
              Track Ticket
            </Link>
            <Link to="/admin" className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition-colors">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;