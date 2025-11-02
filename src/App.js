import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import MealTracker from './components/MealTracker';
import WorkoutTracker from './components/WorkoutTracker';
import GoalTracker from './components/GoalTracker';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Services
import { getCurrentUser, testConnection } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Test API connection
      const connected = await testConnection();
      setApiConnected(connected);
      
      if (!connected) {
        toast.error('Unable to connect to server. Please check your connection.');
      }

      // Check if user is logged in
      const currentUser = getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      }
    } catch (error) {
      console.error('App initialization error:', error);
      toast.error('Failed to initialize application');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    toast.success(`Welcome back, ${userData.firstName}!`);
  };

  const handleLogout = () => {
    setUser(null);
    toast.info('You have been logged out');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4>Loading NutriTrack Pro...</h4>
          <p className="text-muted">Connecting to server...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {/* Navigation */}
        {user && <Navbar user={user} onLogout={handleLogout} />}
        
        {/* API Connection Status */}
        {!apiConnected && (
          <div className="alert alert-warning mb-0 text-center" role="alert">
            <strong>Warning:</strong> Unable to connect to server. Some features may not work properly.
          </div>
        )}

        {/* Main Content */}
        <main className={user ? 'container mt-4' : ''}>
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                !user ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              } 
            />
            
            <Route 
              path="/register" 
              element={
                !user ? (
                  <Register onLogin={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                user ? (
                  <Dashboard user={user} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/meals" 
              element={
                user ? (
                  <MealTracker user={user} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/workouts" 
              element={
                user ? (
                  <WorkoutTracker user={user} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/goals" 
              element={
                user ? (
                  <GoalTracker user={user} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/profile" 
              element={
                user ? (
                  <Profile user={user} setUser={setUser} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />

            {/* Default Route */}
            <Route 
              path="/" 
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />

            {/* 404 Page */}
            <Route 
              path="*" 
              element={
                <div className="text-center mt-5">
                  <h2>404 - Page Not Found</h2>
                  <p>The page you're looking for doesn't exist.</p>
                  <a href="/" className="btn btn-primary">Go Home</a>
                </div>
              } 
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-light text-center text-muted py-3 mt-5">
          <div className="container">
            <p className="mb-0">
              &copy; 2025 NutriTrack Pro. Built with React & MySQL. 
              {process.env.REACT_APP_VERSION && (
                <span className="ms-2">v{process.env.REACT_APP_VERSION}</span>
              )}
            </p>
          </div>
        </footer>

        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </div>
    </Router>
  );
}

export default App;
