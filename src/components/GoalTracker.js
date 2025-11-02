import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  getGoals, 
  createGoal, 
  updateGoalProgress, 
  updateGoalStatus,
  getGoalsStats 
} from '../services/api';

const GoalTracker = ({ user }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [goalStats, setGoalStats] = useState(null);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('Active');
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  
  // Add goal form state
  const [newGoal, setNewGoal] = useState({
    goalType: 'Weight Loss',
    goalTitle: '',
    targetValue: '',
    unit: 'kg',
    startDate: new Date().toISOString().split('T')[0],
    targetDate: '',
    priority: 'Medium',
    category: 'Fitness',
    description: ''
  });

  // Progress update state
  const [progressUpdate, setProgressUpdate] = useState({
    currentValue: '',
    notes: ''
  });

  useEffect(() => {
    fetchGoalsData();
    fetchGoalsStats();
  }, [selectedStatus]);

  const fetchGoalsData = async () => {
    try {
      setLoading(true);
      const goalsData = await getGoals(selectedStatus === 'All' ? null : selectedStatus);
      setGoals(goalsData || []);
    } catch (error) {
      console.error('Error fetching goals:', error);
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const fetchGoalsStats = async () => {
    try {
      const stats = await getGoalsStats();
      setGoalStats(stats);
    } catch (error) {
      console.error('Error fetching goal stats:', error);
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();

    if (!newGoal.goalTitle || !newGoal.targetValue || !newGoal.targetDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (new Date(newGoal.targetDate) <= new Date(newGoal.startDate)) {
      toast.error('Target date must be after start date');
      return;
    }

    try {
      await createGoal(newGoal);
      toast.success('Goal created successfully!');
      
      // Reset form
      setNewGoal({
        goalType: 'Weight Loss',
        goalTitle: '',
        targetValue: '',
        unit: 'kg',
        startDate: new Date().toISOString().split('T')[0],
        targetDate: '',
        priority: 'Medium',
        category: 'Fitness',
        description: ''
      });
      setShowAddGoal(false);
      
      // Refresh data
      fetchGoalsData();
      fetchGoalsStats();
    } catch (error) {
      console.error('Error creating goal:', error);
      toast.error('Failed to create goal');
    }
  };

  const handleUpdateProgress = async (e) => {
    e.preventDefault();

    if (!progressUpdate.currentValue) {
      toast.error('Please enter a progress value');
      return;
    }

    try {
      await updateGoalProgress(
        selectedGoal.GoalID, 
        parseFloat(progressUpdate.currentValue), 
        progressUpdate.notes
      );
      
      toast.success('Progress updated successfully!');
      
      // Reset form
      setProgressUpdate({ currentValue: '', notes: '' });
      setShowProgressModal(false);
      setSelectedGoal(null);
      
      // Refresh data
      fetchGoalsData();
      fetchGoalsStats();
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const handleStatusChange = async (goalId, newStatus) => {
    try {
      await updateGoalStatus(goalId, newStatus);
      toast.success(`Goal status updated to ${newStatus}`);
      fetchGoalsData();
      fetchGoalsStats();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update goal status');
    }
  };

  const openProgressModal = (goal) => {
    setSelectedGoal(goal);
    setProgressUpdate({
      currentValue: goal.Current_Value?.toString() || '',
      notes: ''
    });
    setShowProgressModal(true);
  };

  const getGoalTypeIcon = (goalType) => {
    const icons = {
      'Weight Loss': '⬇️',
      'Weight Gain': '⬆️',
      'Muscle Gain': '💪',
      'Cardio Improvement': '❤️',
      'Strength': '🏋️',
      'Endurance': '🏃',
      'Flexibility': '🤸',
      'Custom': '🎯'
    };
    return icons[goalType] || '🎯';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'success',
      'Medium': 'warning',
      'High': 'danger',
      'Critical': 'dark'
    };
    return colors[priority] || 'secondary';
  };

  const getStatusColor = (status) => {
    const colors = {
      'Active': 'primary',
      'Completed': 'success',
      'Paused': 'warning',
      'Cancelled': 'secondary',
      'Overdue': 'danger'
    };
    return colors[status] || 'secondary';
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'success';
    if (percentage >= 75) return 'info';
    if (percentage >= 50) return 'warning';
    return 'danger';
  };

  const getDaysRemaining = (targetDate) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDefaultUnit = (goalType) => {
    const units = {
      'Weight Loss': 'kg',
      'Weight Gain': 'kg',
      'Muscle Gain': 'kg',
      'Cardio Improvement': 'minutes',
      'Strength': 'kg',
      'Endurance': 'km',
      'Flexibility': 'poses',
      'Custom': 'unit'
    };
    return units[goalType] || 'unit';
  };

  useEffect(() => {
    setNewGoal(prev => ({
      ...prev,
      unit: getDefaultUnit(prev.goalType)
    }));
  }, [newGoal.goalType]);

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading goals...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-6">
          <h1 className="display-6">🎯 Goal Tracker</h1>
          <p className="lead text-muted">Set, track, and achieve your fitness goals.</p>
        </div>
        <div className="col-md-6 d-flex align-items-end justify-content-end">
          <button
            className="btn btn-primary"
            onClick={() => setShowAddGoal(true)}
          >
            ➕ Create New Goal
          </button>
        </div>
      </div>

      {/* Goal Stats */}
      {goalStats && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card bg-light">
              <div className="card-body">
                <h5 className="card-title">📊 Goals Overview</h5>
                <div className="row">
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-primary">{goalStats.summary?.total_goals || 0}</div>
                    <small className="text-muted">Total Goals</small>
                  </div>
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-success">{goalStats.summary?.completed_goals || 0}</div>
                    <small className="text-muted">Completed</small>
                  </div>
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-warning">{goalStats.summary?.active_goals || 0}</div>
                    <small className="text-muted">Active</small>
                  </div>
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-info">{goalStats.summary?.paused_goals || 0}</div>
                    <small className="text-muted">Paused</small>
                  </div>
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-secondary">{goalStats.summary?.cancelled_goals || 0}</div>
                    <small className="text-muted">Cancelled</small>
                  </div>
                  <div className="col-md-2 text-center">
                    <div className="display-6 text-dark">{Math.round(goalStats.summary?.avg_progress || 0)}%</div>
                    <small className="text-muted">Avg Progress</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Filter */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="btn-group" role="group">
            {['All', 'Active', 'Completed', 'Paused', 'Cancelled'].map(status => (
              <button
                key={status}
                type="button"
                className={`btn btn-outline-primary ${selectedStatus === status ? 'active' : ''}`}
                onClick={() => setSelectedStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Goals List */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                Your Goals
                <span className="badge bg-primary ms-2">{goals.length}</span>
              </h5>
            </div>
            <div className="card-body">
              {goals.length > 0 ? (
                <div className="row">
                  {goals.map((goal) => {
                    const daysRemaining = getDaysRemaining(goal.Target_Date);
                    const progressPercentage = goal.progress_percentage || 0;
                    
                    return (
                      <div key={goal.GoalID} className="col-md-6 col-lg-4 mb-4">
                        <div className="card h-100 border">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div className="d-flex align-items-center">
                                <span className="fs-3 me-2">
                                  {getGoalTypeIcon(goal.Goal_Type)}
                                </span>
                                <div>
                                  <h6 className="card-title mb-0">{goal.Goal_Title}</h6>
                                  <small className="text-muted">{goal.Goal_Type}</small>
                                </div>
                              </div>
                              <div className="text-end">
                                <span className={`badge bg-${getPriorityColor(goal.Priority)} mb-1`}>
                                  {goal.Priority}
                                </span>
                                <br />
                                <span className={`badge bg-${getStatusColor(goal.Status)}`}>
                                  {goal.Status}
                                </span>
                              </div>
                            </div>

                            {goal.Description && (
                              <p className="card-text text-muted small mb-3">
                                {goal.Description}
                              </p>
                            )}

                            {/* Progress Bar */}
                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <small className="text-muted">Progress</small>
                                <small className="fw-bold">
                                  {Math.round(progressPercentage)}%
                                </small>
                              </div>
                              <div className="progress">
                                <div 
                                  className={`progress-bar bg-${getProgressColor(progressPercentage)}`}
                                  style={{width: `${Math.min(progressPercentage, 100)}%`}}
                                ></div>
                              </div>
                              <div className="d-flex justify-content-between align-items-center mt-1">
                                <small className="text-muted">
                                  {goal.Current_Value} / {goal.Target_Value} {goal.Unit}
                                </small>
                                <small className={`text-${daysRemaining > 0 ? 'muted' : 'danger'}`}>
                                  {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                                </small>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="d-grid gap-2">
                              {goal.Status === 'Active' && (
                                <button
                                  className="btn btn-primary btn-sm"
                                  onClick={() => openProgressModal(goal)}
                                >
                                  📈 Update Progress
                                </button>
                              )}
                              
                              <div className="btn-group btn-group-sm">
                                {goal.Status === 'Active' && (
                                  <>
                                    <button
                                      className="btn btn-outline-warning"
                                      onClick={() => handleStatusChange(goal.GoalID, 'Paused')}
                                    >
                                      ⏸️ Pause
                                    </button>
                                    <button
                                      className="btn btn-outline-success"
                                      onClick={() => handleStatusChange(goal.GoalID, 'Completed')}
                                    >
                                      ✅ Complete
                                    </button>
                                  </>
                                )}
                                
                                {goal.Status === 'Paused' && (
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleStatusChange(goal.GoalID, 'Active')}
                                  >
                                    ▶️ Resume
                                  </button>
                                )}
                                
                                {(goal.Status === 'Active' || goal.Status === 'Paused') && (
                                  <button
                                    className="btn btn-outline-secondary"
                                    onClick={() => handleStatusChange(goal.GoalID, 'Cancelled')}
                                  >
                                    ❌ Cancel
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="card-footer text-muted">
                            <small>
                              Created: {new Date(goal.Created_Date).toLocaleDateString()}
                            </small>
                            {goal.Completed_Date && (
                              <small className="d-block">
                                Completed: {new Date(goal.Completed_Date).toLocaleDateString()}
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 text-muted mb-3">🎯</div>
                  <h4 className="text-muted">No {selectedStatus.toLowerCase()} goals found</h4>
                  <p className="text-muted">
                    {selectedStatus === 'All' 
                      ? 'Start your fitness journey by creating your first goal!' 
                      : `You don't have any ${selectedStatus.toLowerCase()} goals right now.`}
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowAddGoal(true)}
                  >
                    Create Your First Goal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Goal Modal */}
      {showAddGoal && (
        <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">🎯 Create New Goal</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddGoal(false)}
                ></button>
              </div>
              
              <form onSubmit={handleCreateGoal}>
                <div className="modal-body">
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Goal Type *</label>
                      <select
                        className="form-select"
                        value={newGoal.goalType}
                        onChange={(e) => setNewGoal({...newGoal, goalType: e.target.value})}
                        required
                      >
                        <option value="Weight Loss">⬇️ Weight Loss</option>
                        <option value="Weight Gain">⬆️ Weight Gain</option>
                        <option value="Muscle Gain">💪 Muscle Gain</option>
                        <option value="Cardio Improvement">❤️ Cardio Improvement</option>
                        <option value="Strength">🏋️ Strength</option>
                        <option value="Endurance">🏃 Endurance</option>
                        <option value="Flexibility">🤸 Flexibility</option>
                        <option value="Custom">🎯 Custom</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Priority</label>
                      <select
                        className="form-select"
                        value={newGoal.priority}
                        onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
                      >
                        <option value="Low">🟢 Low</option>
                        <option value="Medium">🟡 Medium</option>
                        <option value="High">🔴 High</option>
                        <option value="Critical">⚫ Critical</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Goal Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Lose 10kg for summer, Run 5K without stopping"
                      value={newGoal.goalTitle}
                      onChange={(e) => setNewGoal({...newGoal, goalTitle: e.target.value})}
                      required
                    />
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-8">
                      <label className="form-label">Target Value *</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="e.g., 70, 30, 100"
                        step="0.1"
                        value={newGoal.targetValue}
                        onChange={(e) => setNewGoal({...newGoal, targetValue: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Unit</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="kg, minutes, reps"
                        value={newGoal.unit}
                        onChange={(e) => setNewGoal({...newGoal, unit: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Start Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={newGoal.startDate}
                        onChange={(e) => setNewGoal({...newGoal, startDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Target Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={newGoal.targetDate}
                        onChange={(e) => setNewGoal({...newGoal, targetDate: e.target.value})}
                        min={newGoal.startDate}
                        required
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Category</label>
                      <select
                        className="form-select"
                        value={newGoal.category}
                        onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                      >
                        <option value="Fitness">🏋️ Fitness</option>
                        <option value="Nutrition">🍎 Nutrition</option>
                        <option value="Health">❤️ Health</option>
                        <option value="Lifestyle">🌟 Lifestyle</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Description (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Describe your goal and why it's important to you..."
                      value={newGoal.description}
                      onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                    ></textarea>
                  </div>
                </div>
                
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddGoal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    🎯 Create Goal
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Update Progress Modal */}
      {showProgressModal && selectedGoal && (
        <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">📈 Update Progress</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowProgressModal(false);
                    setSelectedGoal(null);
                    setProgressUpdate({ currentValue: '', notes: '' });
                  }}
                ></button>
              </div>
              
              <form onSubmit={handleUpdateProgress}>
                <div className="modal-body">
                  <div className="mb-3">
                    <h6>{selectedGoal.Goal_Title}</h6>
                    <p className="text-muted">
                      Current: {selectedGoal.Current_Value} / {selectedGoal.Target_Value} {selectedGoal.Unit}
                    </p>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">New Progress Value *</label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control"
                        step="0.1"
                        placeholder={`Enter new value (${selectedGoal.Unit})`}
                        value={progressUpdate.currentValue}
                        onChange={(e) => setProgressUpdate({...progressUpdate, currentValue: e.target.value})}
                        required
                      />
                      <span className="input-group-text">{selectedGoal.Unit}</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Any notes about your progress..."
                      value={progressUpdate.notes}
                      onChange={(e) => setProgressUpdate({...progressUpdate, notes: e.target.value})}
                    ></textarea>
                  </div>
                </div>
                
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowProgressModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    📈 Update Progress
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalTracker;
