import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  getUserProfile, 
  updateUserProfile, 
  changePassword 
} from '../services/api';

const Profile = ({ user, setUser }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    currentWeight: '',
    height: '',
    targetWeight: '',
    activityLevel: 'Moderately Active',
    fitnessLevel: 'Beginner',
    healthConditions: '',
    measurementUnits: 'Metric',
    privacyLevel: 'Private',
    themePreference: 'Auto',
    dailyCalorieGoal: '',
    dailyProteinGoal: '',
    dailyCarbGoal: '',
    dailyFatGoal: ''
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await getUserProfile();
      setProfile(data);
      
      // Populate form with existing data
      setProfileData({
        firstName: data.First_Name || '',
        lastName: data.Last_Name || '',
        phone: data.Phone || '',
        currentWeight: data.Current_Weight || '',
        height: data.Height || '',
        targetWeight: data.Target_Weight || '',
        activityLevel: data.Activity_Level || 'Moderately Active',
        fitnessLevel: data.Fitness_Level || 'Beginner',
        healthConditions: data.Health_Conditions || '',
        measurementUnits: data.Measurement_Units || 'Metric',
        privacyLevel: data.Privacy_Level || 'Private',
        themePreference: data.Theme_Preference || 'Auto',
        dailyCalorieGoal: data.Daily_Calorie_Goal || '',
        dailyProteinGoal: data.Daily_Protein_Goal || '',
        dailyCarbGoal: data.Daily_Carb_Goal || '',
        dailyFatGoal: data.Daily_Fat_Goal || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      await updateUserProfile(profileData);
      toast.success('Profile updated successfully!');
      
      // Update user in parent component if name changed
      if (profileData.firstName !== user.firstName || profileData.lastName !== user.lastName) {
        setUser({
          ...user,
          firstName: profileData.firstName,
          lastName: profileData.lastName
        });
      }
      
      // Refresh profile data
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmNewPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully!');
      
      // Clear form
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Failed to change password');
    }
  };

  const calculateBMI = () => {
    if (!profile?.Current_Weight || !profile?.Height) return null;
    const heightInMeters = profile.Height / 100;
    return (profile.Current_Weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi) => {
    if (!bmi) return 'Unknown';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25.0) return 'Normal';
    if (bmi < 30.0) return 'Overweight';
    return 'Obese';
  };

  const calculateAge = () => {
    if (!profile?.Date_Of_Birth) return 'Unknown';
    const today = new Date();
    const birthDate = new Date(profile.Date_Of_Birth);
    return Math.floor((today - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
  };

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading profile...</span>
        </div>
      </div>
    );
  }

  const bmi = calculateBMI();
  const bmiCategory = getBMICategory(bmi);

  return (
    <div>
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="display-6">👤 Profile Settings</h1>
          <p className="lead text-muted">Manage your account and personalize your experience.</p>
        </div>
      </div>

      {/* Profile Summary Card */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="row">
                <div className="col-md-2 text-center">
                  <div className="display-1 text-white-50">👤</div>
                </div>
                <div className="col-md-10">
                  <h3>{profile?.First_Name} {profile?.Last_Name}</h3>
                  <p className="mb-2">@{profile?.Username} • {profile?.Email}</p>
                  
                  <div className="row">
                    <div className="col-md-2">
                      <strong>Age:</strong> {calculateAge()} years
                    </div>
                    <div className="col-md-2">
                      <strong>Height:</strong> {profile?.Height || 'Not set'} cm
                    </div>
                    <div className="col-md-2">
                      <strong>Weight:</strong> {profile?.Current_Weight || 'Not set'} kg
                    </div>
                    <div className="col-md-2">
                      <strong>BMI:</strong> {bmi || 'Not available'}
                    </div>
                    <div className="col-md-2">
                      <strong>Status:</strong> {bmiCategory}
                    </div>
                    <div className="col-md-2">
                      <strong>Level:</strong> {profile?.Fitness_Level}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            📝 Profile Information
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'fitness' ? 'active' : ''}`}
            onClick={() => setActiveTab('fitness')}
          >
            🏋️ Fitness Settings
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'goals' ? 'active' : ''}`}
            onClick={() => setActiveTab('goals')}
          >
            🎯 Daily Goals
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'preferences' ? 'active' : ''}`}
            onClick={() => setActiveTab('preferences')}
          >
            ⚙️ Preferences
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            🔒 Security
          </button>
        </li>
      </ul>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Profile Information Tab */}
        {activeTab === 'profile' && (
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">📝 Basic Information</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleProfileUpdate}>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      placeholder="+91-9876543210"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Gender</label>
                    <input
                      type="text"
                      className="form-control"
                      value={profile?.Gender || 'Not specified'}
                      disabled
                    />
                    <small className="text-muted">Contact support to change gender</small>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Health Conditions & Allergies</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={profileData.healthConditions}
                    onChange={(e) => setProfileData({...profileData, healthConditions: e.target.value})}
                    placeholder="List any health conditions, allergies, or medications..."
                  ></textarea>
                </div>

                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={updating}
                  >
                    {updating ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Updating...
                      </>
                    ) : (
                      'Update Profile'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Fitness Settings Tab */}
        {activeTab === 'fitness' && (
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">🏋️ Fitness & Body Metrics</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleProfileUpdate}>
                <div className="row mb-3">
                  <div className="col-md-4">
                    <label className="form-label">Current Weight (kg)</label>
                    <input
                      type="number"
                      className="form-control"
                      step="0.1"
                      min="1"
                      max="1000"
                      value={profileData.currentWeight}
                      onChange={(e) => setProfileData({...profileData, currentWeight: e.target.value})}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Height (cm)</label>
                    <input
                      type="number"
                      className="form-control"
                      min="50"
                      max="300"
                      value={profileData.height}
                      onChange={(e) => setProfileData({...profileData, height: e.target.value})}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Target Weight (kg)</label>
                    <input
                      type="number"
                      className="form-control"
                      step="0.1"
                      min="1"
                      max="1000"
                      value={profileData.targetWeight}
                      onChange={(e) => setProfileData({...profileData, targetWeight: e.target.value})}
                    />
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Activity Level</label>
                    <select
                      className="form-select"
                      value={profileData.activityLevel}
                      onChange={(e) => setProfileData({...profileData, activityLevel: e.target.value})}
                    >
                      <option value="Sedentary">Sedentary (little/no exercise)</option>
                      <option value="Lightly Active">Lightly Active (light exercise 1-3 days/week)</option>
                      <option value="Moderately Active">Moderately Active (moderate exercise 3-5 days/week)</option>
                      <option value="Very Active">Very Active (hard exercise 6-7 days/week)</option>
                      <option value="Extremely Active">Extremely Active (very hard exercise/physical job)</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Fitness Level</label>
                    <select
                      className="form-select"
                      value={profileData.fitnessLevel}
                      onChange={(e) => setProfileData({...profileData, fitnessLevel: e.target.value})}
                    >
                      <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* BMR and Calculated Info */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">BMR (Basal Metabolic Rate)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile?.BMR ? `${Math.round(profile.BMR)} kcal/day` : 'Not calculated'}
                    disabled
                  />
                  <small className="text-muted">Calculated automatically based on your metrics</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Current BMI</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={bmi || 'Not available'}
                      disabled
                    />
                    <span className={`input-group-text ${
                      bmi >= 18.5 && bmi < 25 ? 'bg-success text-white' : 'bg-warning'
                    }`}>
                      {bmiCategory}
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Updating...
                    </>
                  ) : (
                    'Update Fitness Settings'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Daily Goals Tab */}
      {activeTab === 'goals' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">🎯 Daily Nutrition Goals</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleProfileUpdate}>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Daily Calorie Goal</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      min="800"
                      max="10000"
                      value={profileData.dailyCalorieGoal}
                      onChange={(e) => setProfileData({...profileData, dailyCalorieGoal: e.target.value})}
                      placeholder="e.g., 2000"
                    />
                    <span className="input-group-text">kcal</span>
                  </div>
                  <small className="text-muted">
                    Recommended: {profile?.BMR ? Math.round(profile.BMR * 1.55) : 'Calculate BMR first'} kcal
                  </small>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Daily Protein Goal</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.1"
                      value={profileData.dailyProteinGoal}
                      onChange={(e) => setProfileData({...profileData, dailyProteinGoal: e.target.value})}
                      placeholder="e.g., 120"
                    />
                    <span className="input-group-text">g</span>
                  </div>
                  <small className="text-muted">
                    Recommended: {profileData.currentWeight ? Math.round(profileData.currentWeight * 1.6) : 'Set weight first'}g
                  </small>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Daily Carbs Goal</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.1"
                      value={profileData.dailyCarbGoal}
                      onChange={(e) => setProfileData({...profileData, dailyCarbGoal: e.target.value})}
                      placeholder="e.g., 250"
                    />
                    <span className="input-group-text">g</span>
                  </div>
                  <small className="text-muted">45-65% of total calories</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Daily Fat Goal</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.1"
                      value={profileData.dailyFatGoal}
                      onChange={(e) => setProfileData({...profileData, dailyFatGoal: e.target.value})}
                      placeholder="e.g., 80"
                    />
                    <span className="input-group-text">g</span>
                  </div>
                  <small className="text-muted">20-35% of total calories</small>
                </div>
              </div>

              <div className="alert alert-info">
                <strong>💡 Tip:</strong> These goals help you track your daily nutrition intake. 
                Adjust them based on your fitness goals and dietary preferences.
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Updating...
                    </>
                  ) : (
                    'Update Daily Goals'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">⚙️ App Preferences</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleProfileUpdate}>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label">Measurement Units</label>
                  <select
                    className="form-select"
                    value={profileData.measurementUnits}
                    onChange={(e) => setProfileData({...profileData, measurementUnits: e.target.value})}
                  >
                    <option value="Metric">Metric (kg, cm, km)</option>
                    <option value="Imperial">Imperial (lbs, ft, miles)</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Privacy Level</label>
                  <select
                    className="form-select"
                    value={profileData.privacyLevel}
                    onChange={(e) => setProfileData({...profileData, privacyLevel: e.target.value})}
                  >
                    <option value="Public">Public (visible to everyone)</option>
                    <option value="Friends">Friends (visible to connections)</option>
                    <option value="Private">Private (only you can see)</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Theme Preference</label>
                  <select
                    className="form-select"
                    value={profileData.themePreference}
                    onChange={(e) => setProfileData({...profileData, themePreference: e.target.value})}
                  >
                    <option value="Light">Light Theme</option>
                    <option value="Dark">Dark Theme</option>
                    <option value="Auto">Auto (system preference)</option>
                  </select>
                </div>
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Updating...
                    </>
                  ) : (
                    'Update Preferences'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">🔒 Security Settings</h5>
          </div>
          <div className="card-body">
            <div className="row mb-4">
              <div className="col-12">
                <h6>Account Information</h6>
                <table className="table table-sm">
                  <tbody>
                    <tr>
                      <td><strong>Username:</strong></td>
                      <td>{profile?.Username}</td>
                    </tr>
                    <tr>
                      <td><strong>Email:</strong></td>
                      <td>{profile?.Email}</td>
                    </tr>
                    <tr>
                      <td><strong>Account Status:</strong></td>
                      <td>
                        <span className="badge bg-success">Active</span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Member Since:</strong></td>
                      <td>{new Date(profile?.Registration_Date).toLocaleDateString()}</td>
                    </tr>
                    <tr>
                      <td><strong>Last Login:</strong></td>
                      <td>
                        {profile?.Last_Login 
                          ? new Date(profile.Last_Login).toLocaleString()
                          : 'Never'
                        }
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h6>Change Password</h6>
            <form onSubmit={handlePasswordChange}>
              <div className="mb-3">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  required
                />
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    minLength="6"
                    required
                  />
                  <small className="text-muted">At least 6 characters</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={passwordData.confirmNewPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmNewPassword: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="d-grid">
                <button type="submit" className="btn btn-warning">
                  🔒 Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  </div>
);
};

export default Profile;
