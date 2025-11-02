import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { logout } from '../services/api';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  const handleLogout = () => {
    logout();
    onLogout();
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand fw-bold" to="/dashboard">
          🥗 NutriTrack Pro
        </Link>

        {/* Mobile menu button */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation items */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActive('/dashboard')}`} 
                to="/dashboard"
              >
                📊 Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActive('/meals')}`} 
                to="/meals"
              >
                🍽️ Meals
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActive('/workouts')}`} 
                to="/workouts"
              >
                🏋️ Workouts
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActive('/goals')}`} 
                to="/goals"
              >
                🎯 Goals
              </Link>
            </li>
          </ul>

          {/* User menu */}
          <ul className="navbar-nav">
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                👤 {user.firstName}
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link className="dropdown-item" to="/profile">
                    ⚙️ Profile Settings
                  </Link>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <button 
                    className="dropdown-item text-danger" 
                    onClick={handleLogout}
                  >
                    🚪 Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
