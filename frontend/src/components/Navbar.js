import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Fish, Menu, X, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)',
      padding: '1rem 0',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          textDecoration: 'none',
          color: 'white',
          fontSize: '1.5rem',
          fontWeight: 'bold'
        }}>
          <Fish size={32} style={{ marginRight: '0.5rem' }} />
          SDG 14 Ocean
        </Link>

        {/* Desktop Menu */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem'
        }} className="desktop-menu">
          {user ? (
            <>
              <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>
                Dashboard
              </Link>
              <Link to="/marketplace" style={{ color: 'white', textDecoration: 'none' }}>
                Marketplace
              </Link>
              {user.role === 'fisher' && (
                <Link to="/chatbot" style={{ color: 'white', textDecoration: 'none' }}>
                  Fish Assistant
                </Link>
              )}
              <Link to="/cleanup" style={{ color: 'white', textDecoration: 'none' }}>
                Cleanup Map
              </Link>
              <Link to="/guidelines" style={{ color: 'white', textDecoration: 'none' }}>
                Guidelines
              </Link>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                color: 'white'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={20} />
                  <span>{user.username}</span>
                  <span style={{
                    background: 'rgba(255,255,255,0.2)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.875rem'
                  }}>
                    {user.points} pts
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    color: 'white',
                    padding: '0.5rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/guidelines" style={{ color: 'white', textDecoration: 'none' }}>
                Guidelines
              </Link>
              <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{
                background: 'white',
                color: '#1e40af',
                padding: '0.5rem 1rem',
                borderRadius: '6px'
              }}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            display: 'none'
          }}
          className="mobile-menu-btn"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div style={{
          background: '#1e40af',
          padding: '1rem',
          display: 'none'
        }} className="mobile-menu">
          {user ? (
            <>
              <Link to="/dashboard" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Dashboard
              </Link>
              <Link to="/marketplace" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Marketplace
              </Link>
              {user.role === 'fisher' && (
                <Link to="/chatbot" onClick={closeMenu} style={{
                  display: 'block',
                  color: 'white',
                  textDecoration: 'none',
                  padding: '0.5rem 0'
                }}>
                  Fish Assistant
                </Link>
              )}
              <Link to="/cleanup" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Cleanup Map
              </Link>
              <Link to="/guidelines" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Guidelines
              </Link>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0',
                color: 'white'
              }}>
                <span>{user.username} ({user.points} pts)</span>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/guidelines" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Guidelines
              </Link>
              <Link to="/login" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Login
              </Link>
              <Link to="/register" onClick={closeMenu} style={{
                display: 'block',
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 0'
              }}>
                Register
              </Link>
            </>
          )}
        </div>
      )}

      <style jsx>{`
        @media (max-width: 768px) {
          .desktop-menu {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
          .mobile-menu {
            display: block !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;