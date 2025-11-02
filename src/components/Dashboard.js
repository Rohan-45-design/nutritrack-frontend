import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  getUserProfile, 
  getUserDashboard, 
  getDailySummary,
  getGoals 
} from '../services/api';

const Dashboard = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [dailySummary, setDailySummary] = useState(null);
  const [activeGoals, setActiveGoals] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedDate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [
        profileData,
        statsData,
        summaryData,
        goalsData
      ] = await Promise.all([
        getUserProfile(),
        getUserDashboard(),
        getDailySummary(selectedDate),
        getGoals('Active')
      ]);

      setProfile(profileData);
      setDashboardStats(statsData);
      setDailySummary(summaryData);
      setActiveGoals(goalsData.slice(0, 3)); // Show top 3 goals

    } catch (error) {
      console.error('Dashboard data fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateCalorieBalance = () => {
    if (!dailySummary || !profile) return 0;
    
    const consumed = dailySummary.Daily_Calories_Consumed || 0;
    const burned = dailySummary.Daily_Calories_Burned || 0;
    const bmr = profile.BMR || 0;
    
    return consumed - burned - bmr;
  };

  const getBMICategory = (bmi) => {
    if (!bmi || bmi <= 0) return 'Unknown';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25.0) return 'Normal';
    if (bmi < 30.0) return 'Overweight';
    return 'Obese';
  };

  const getCalorieGoalPercentage = () => {
    if (!profile?.Daily_Calorie_Goal || !dailySummary?.Daily_Calories_Consumed) return 0;
    return Math.round((dailySummary.Daily_Calories_Consumed / profile.Daily_Calorie_Goal) * 100);
  };

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  const calorieBalance = calculateCalorieBalance();
  const calorieGoalPercentage = getCalorieGoalPercentage();

  return (
    <div>
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-8">
          <h1 className="display-6">Welcome back, {user.firstName}! 👋</h1>
          <p className="lead text-muted">
            Here's your nutrition and fitness overview for {new Date(selectedDate).toLocaleDateString()}.
          </p>
        </div>
        <div className="col-md-4">
          <label htmlFor="dateSelect" className="form-label fw-semibold">Select Date:</label>
          <input
            id="dateSelect"
            type="date"
            className="form-control"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card h-100 border-primary">
            <div className="card-body text-center">
              <div className="display-6 text-primary mb-2">🍽️</div>
              <h5 className="card-title text-primary">Calories Consumed</h5>
              <h2 className="display-4 text-primary mb-2">
                {dailySummary?.Daily_Calories_Consumed || 0}
              </h2>
              <small className="text-muted">
                Goal: {profile?.Daily_Calorie_Goal || 'Not set'} kcal
              </small>
              {profile?.Daily_Calorie_Goal && (
                <div className="progress mt-2">
                  <div 
                    className="progress-bar bg-primary" 
                    style={{width: `${Math.min(calorieGoalPercentage, 100)}%`}}
                    aria-valuenow={calorieGoalPercentage}
                    aria-valuemin="0" 
                    aria-valuemax="100"
                  ></div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100 border-success">
            <div className="card-body text-center">
              <div className="display-6 text-success mb-2">🔥</div>
              <h5 className="card-title text-success">Calories Burned</h5>
              <h2 className="display-4 text-success mb-2">
                {dashboardStats?.today?.calories_burned || 0}
              </h2>
              <small className="text-muted">from {dashboardStats?.today?.workouts_completed || 0} workouts</small>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100 border-info">
            <div className="card-body text-center">
              <div className="display-6 text-info mb-2">⚖️</div>
              <h5 className="card-title text-info">Net Calories</h5>
              <h2 className={`display-4 mb-2 ${calorieBalance > 0 ? 'text-warning' : 'text-success'}`}>
                {calorieBalance > 0 ? '+' : ''}{Math.round(calorieBalance)}
              </h2>
              <small className="text-muted">calorie balance</small>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card h-100 border-secondary">
            <div className="card-body text-center">
              <div className="display-6 text-secondary mb-2">📏</div>
              <h5 className="card-title text-secondary">BMI</h5>
              <h2 className="display-4 text-secondary mb-2">
                {profile?.BMI || 'N/A'}
              </h2>
              <small className={`badge ${
                profile?.BMI >= 18.5 && profile?.BMI < 25 ? 'bg-success' : 'bg-warning'
              }`}>
                {getBMICategory(profile?.BMI)}
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Macronutrients Progress */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">📊 Daily Macronutrients</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="text-center">
                    <h6 className="text-danger">🥩 Protein</h6>
                    <div className="progress mb-2" style={{height: '10px'}}>
                      <div 
                        className="progress-bar bg-danger" 
                        style={{width: `${Math.min((dailySummary?.Daily_Protein || 0) / (profile?.Daily_Protein_Goal || 150) * 100, 100)}%`}}
                      ></div>
                    </div>
                    <p className="mb-0">
                      <strong>{Math.round(dailySummary?.Daily_Protein || 0)}g</strong> / {profile?.Daily_Protein_Goal || 150}g
                    </p>
                  </div>
                </div>
                
                <div className="col-md-4">
                  <div className="text-center">
                    <h6 className="text-warning">🍞 Carbs</h6>
                    <div className="progress mb-2" style={{height: '10px'}}>
                      <div 
                        className="progress-bar bg-warning" 
                        style={{width: `${Math.min((dailySummary?.Daily_Carbs || 0) / (profile?.Daily_Carb_Goal || 300) * 100, 100)}%`}}
                      ></div>
                    </div>
                    <p className="mb-0">
                      <strong>{Math.round(dailySummary?.Daily_Carbs || 0)}g</strong> / {profile?.Daily_Carb_Goal || 300}g
                    </p>
                  </div>
                </div>
                
                <div className="col-md-4">
                  <div className="text-center">
                    <h6 className="text-info">🧈 Fat</h6>
                    <div className="progress mb-2" style={{height: '10px'}}>
                      <div 
                        className="progress-bar bg-info" 
                        style={{width: `${Math.min((dailySummary?.Daily_Fat || 0) / (profile?.Daily_Fat_Goal || 80) * 100, 100)}%`}}
                      ></div>
                    </div>
                    <p className="mb-0">
                      <strong>{Math.round(dailySummary?.Daily_Fat || 0)}g</strong> / {profile?.Daily_Fat_Goal || 80}g
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Summary and Quick Actions */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header">
              <h5 className="mb-0">🎯 Today's Activity</h5>
            </div>
            <div className="card-body">
              <div className="row text-center mb-3">
                <div className="col-6">
                  <div className="display-6 text-primary">
                    {dailySummary?.Meals_Count || 0}
                  </div>
                  <p className="text-muted mb-0">Meals Logged</p>
                </div>
                <div className="col-6">
                  <div className="display-6 text-success">
                    {dashboardStats?.today?.workouts_completed || 0}
                  </div>
                  <p className="text-muted mb-0">Workouts Done</p>
                </div>
              </div>
              
              <div className="d-grid gap-2">
                <Link to="/meals" className="btn btn-primary">
                  🍽️ Log Meal
                </Link>
                <Link to="/workouts" className="btn btn-success">
                  🏋️ Add Workout
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">🎯 Active Goals</h5>
              <Link to="/goals" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {activeGoals.length > 0 ? (
                <div className="list-group list-group-flush">
                  {activeGoals.map((goal) => (
                    <div key={goal.GoalID} className="list-group-item px-0">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{goal.Goal_Title}</h6>
                          <div className="progress mb-1" style={{height: '6px'}}>
                            <div 
                              className={`progress-bar ${
                                goal.progress_percentage >= 100 ? 'bg-success' : 'bg-primary'
                              }`}
                              style={{width: `${Math.min(goal.progress_percentage, 100)}%`}}
                            ></div>
                          </div>
                          <small className="text-muted">
                            {goal.Current_Value} / {goal.Target_Value} {goal.Unit}
                          </small>
                        </div>
                        <span className={`badge ${
                          goal.progress_percentage >= 100 ? 'bg-success' : 'bg-primary'
                        } ms-2`}>
                          {Math.round(goal.progress_percentage)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted py-3">
                  <p>No active goals set</p>
                  <Link to="/goals" className="btn btn-outline-primary btn-sm">
                    Create Your First Goal
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Summary */}
      {profile && (
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">👤 Profile Summary</h5>
                <Link to="/profile" className="btn btn-sm btn-outline-primary">
                  Edit Profile
                </Link>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-3">
                    <p><strong>Current Weight:</strong> {profile.Current_Weight || 'Not set'} kg</p>
                    <p><strong>Target Weight:</strong> {profile.Target_Weight || 'Not set'} kg</p>
                  </div>
                  <div className="col-md-3">
                    <p><strong>Height:</strong> {profile.Height || 'Not set'} cm</p>
                    <p><strong>BMR:</strong> {Math.round(profile.BMR || 0)} kcal/day</p>
                  </div>
                  <div className="col-md-3">
                    <p><strong>Activity Level:</strong> {profile.Activity_Level || 'Not set'}</p>
                    <p><strong>Fitness Level:</strong> {profile.Fitness_Level || 'Not set'}</p>
                  </div>
                  <div className="col-md-3">
                    <p><strong>Age:</strong> {
                      profile.Date_Of_Birth 
                        ? Math.floor((new Date() - new Date(profile.Date_Of_Birth)) / (365.25 * 24 * 60 * 60 * 1000))
                        : 'Not set'
                    } years</p>
                    <p><strong>Member Since:</strong> {
                      new Date(profile.Registration_Date).toLocaleDateString()
                    }</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
