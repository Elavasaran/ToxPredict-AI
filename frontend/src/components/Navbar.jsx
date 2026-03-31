import { Link, useLocation } from 'react-router-dom';
import { Activity, Home, BarChart2 } from 'lucide-react';
import React from 'react';

const Navbar = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'Predict', path: '/predict', icon: <Activity size={20} /> },
    { name: 'Dashboard', path: '/dashboard', icon: <BarChart2 size={20} /> },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <Activity color="var(--primary)" size={28} />
        <span className="text-gradient">ToxPredict AI</span>
      </Link>
      
      <div className="nav-links">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {link.icon}
            {link.name}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
