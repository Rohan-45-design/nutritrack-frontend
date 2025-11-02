import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  getWorkouts, 
  addWorkout, 
  searchExercises, 
  getWorkoutStats 
} from '../services/api';

const WorkoutTracker = ({ user }) => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [workoutStats, setWorkoutStats] = useState(null);
  const [showAddWorkout, setShowAddWorkout] = useState(false);
  
  // Add workout form state
  const [newWorkout, setNewWorkout] = useState({
    workoutName: '',
    workoutIntensity: 'Moderate',
    notes: '',
    exercises: []
  });
  
  // Exercise search state
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState([]);

  useEffect(() => {
    fetchWorkoutData();
  }, [selectedDate]);

  useEffect(() => {
    fetchWorkoutStats();
  }, []);

  const fetchWorkoutData = async () => {
    try {
      setLoading(true);
      const workoutsData = await getWorkouts(selectedDate);
      setWorkouts(workoutsData || []);
    } catch (error) {
      console.error('Error fetching workouts:', error);
      toast.error('Failed to load workouts');
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkoutStats = async () => {
    try {
      const stats = await getWorkoutStats(30);
      setWorkoutStats(stats);
    } catch (error) {
      console.error('Error fetching workout stats:', error);
    }
  };

  const handleSearchExercises = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await searchExercises(query, null, 10);
      setSearchResults(results || []);
    } catch (error) {
      console.error('Exercise search error:', error);
      toast.error('Failed to search exercises');
    } finally {
      setSearching(false);
    }
  };

  const addExerciseToWorkout = (exercise) => {
    const existingExercise = selectedExercises.find(e => e.ExerciseID === exercise.ExerciseID);
    
    if (existingExercise) {
      toast.warning('Exercise already added to this workout');
      return;
    }

    const defaultExerciseData = {
      ...exercise,
      sets: exercise.Exercise_Type === 'Strength' ? 3 : null,
      reps: exercise.Exercise_Type === 'Strength' ? 12 : null,
      weight: exercise.Exercise_Type === 'Strength' ? 0 : null,
      duration: exercise.Exercise_Type === 'Cardio' ? 30 : null,
      distance: exercise.Exercise_Type === 'Cardio' ? 0 : null,
      restTime: 60,
      perceivedExertion: 5,
      exerciseNotes: ''
    };

    setSelectedExercises([...selectedExercises, defaultExerciseData]);
    setExerciseSearch('');
    setSearchResults([]);
  };

  const updateExerciseData = (exerciseId, field, value) => {
    setSelectedExercises(selectedExercises.map(exercise => 
      exercise.ExerciseID === exerciseId 
        ? { ...exercise, [field]: value }
        : exercise
    ));
  };

  const removeExerciseFromWorkout = (exerciseId) => {
    setSelectedExercises(selectedExercises.filter(exercise => exercise.ExerciseID !== exerciseId));
  };

  const handleAddWorkout = async (e) => {
    e.preventDefault();

    if (selectedExercises.length === 0) {
      toast.warning('Please add at least one exercise');
      return;
    }

    try {
      const workoutData = {
        workoutDate: selectedDate,
        workoutName: newWorkout.workoutName || 'Custom Workout',
        workoutIntensity: newWorkout.workoutIntensity,
        notes: newWorkout.notes,
        exercises: selectedExercises.map(exercise => ({
          exerciseId: exercise.ExerciseID,
          sets: exercise.sets,
          reps: exercise.reps,
          weight: exercise.weight,
          duration: exercise.duration,
          distance: exercise.distance,
          restTime: exercise.restTime,
          perceivedExertion: exercise.perceivedExertion,
          exerciseNotes: exercise.exerciseNotes
        }))
      };

      await addWorkout(workoutData);
      toast.success('Workout added successfully!');
      
      // Reset form
      setNewWorkout({
        workoutName: '',
        workoutIntensity: 'Moderate',
        notes: '',
        exercises: []
      });
      setSelectedExercises([]);
      setShowAddWorkout(false);
      
      // Refresh data
      fetchWorkoutData();
      fetchWorkoutStats();
    } catch (error) {
      console.error('Error adding workout:', error);
      toast.error('Failed to add workout');
    }
  };

  const getIntensityColor = (intensity) => {
    const colors = {
      'Low': 'success',
      'Moderate': 'warning', 
      'High': 'orange',
      'Very High': 'danger'
    };
    return colors[intensity] || 'secondary';
  };

  const getExerciseTypeIcon = (category) => {
    const icons = {
      'Cardio': '🏃',
      'Strength': '💪',
      'Flexibility': '🧘',
      'Sports': '⚽',
      'Functional': '🏋️',
      'Yoga': '🧘‍♀️',
      'Pilates': '🤸',
      'CrossFit': '🏃‍♂️'
    };
    return icons[category] || '🏋️';
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '0 min';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading workouts...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-6">
          <h1 className="display-6">🏋️ Workout Tracker</h1>
          <p className="lead text-muted">Track your exercises and fitness progress.</p>
        </div>
        <div className="col-md-3">
          <label htmlFor="workoutDate" className="form-label fw-semibold">Select Date:</label>
          <input
            id="workoutDate"
            type="date"
            className="form-control"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button
            className="btn btn-success w-100"
            onClick={() => setShowAddWorkout(true)}
          >
            ➕ Add Workout
          </button>
        </div>
      </div>

      {/* Workout Stats */}
      {workoutStats && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card bg-light">
              <div className="card-body">
                <h5 className="card-title">📊 30-Day Workout Summary</h5>
                <div className="row">
                  <div className="col-md-3 text-center">
                    <div className="display-6 text-success">{workoutStats.summary?.total_workouts || 0}</div>
                    <small className="text-muted">Total Workouts</small>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 text-primary">{formatDuration(workoutStats.summary?.total_minutes || 0)}</div>
                    <small className="text-muted">Total Time</small>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 text-danger">{Math.round(workoutStats.summary?.total_calories_burned || 0)}</div>
                    <small className="text-muted">Calories Burned</small>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 text-info">{workoutStats.summary?.active_days || 0}</div>
                    <small className="text-muted">Active Days</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Workouts List */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                Workouts for {new Date(selectedDate).toLocaleDateString()}
                <span className="badge bg-success ms-2">{workouts.length}</span>
              </h5>
            </div>
            <div className="card-body">
              {workouts.length > 0 ? (
                <div className="list-group">
                  {workouts.map((workout) => (
                    <div key={workout.WorkoutID} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center mb-2">
                            <span className="fs-4 me-2">🏋️</span>
                            <div>
                              <h6 className="mb-0">
                                {workout.Workout_Name || 'Custom Workout'}
                              </h6>
                              <small className="text-muted">
                                {new Date(workout.Created_Date).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </small>
                            </div>
                            <span className={`badge bg-${getIntensityColor(workout.Workout_Intensity)} ms-2`}>
                              {workout.Workout_Intensity}
                            </span>
                          </div>
                          
                          {workout.Notes && (
                            <p className="mb-2 text-muted">{workout.Notes}</p>
                          )}
                          
                          <div className="row">
                            <div className="col-6 col-md-2">
                              <strong>{formatDuration(workout.Total_Duration || 0)}</strong>
                              <small className="text-muted d-block">Duration</small>
                            </div>
                            <div className="col-6 col-md-2">
                              <strong>{Math.round(workout.Total_Calories_Burned || 0)}</strong>
                              <small className="text-muted d-block">Calories</small>
                            </div>
                            <div className="col-6 col-md-2">
                              <strong>{workout.exercise_count || 0}</strong>
                              <small className="text-muted d-block">Exercises</small>
                            </div>
                            {workout.Average_Heart_Rate && (
                              <div className="col-6 col-md-2">
                                <strong>{Math.round(workout.Average_Heart_Rate)} bpm</strong>
                                <small className="text-muted d-block">Avg HR</small>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 text-muted mb-3">🏋️</div>
                  <h4 className="text-muted">No workouts logged for this date</h4>
                  <p className="text-muted">Start tracking your fitness by adding your first workout!</p>
                  <button
                    className="btn btn-success"
                    onClick={() => setShowAddWorkout(true)}
                  >
                    Add Your First Workout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Workout Modal */}
      {showAddWorkout && (
        <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">🏋️ Add New Workout</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowAddWorkout(false);
                    setSelectedExercises([]);
                    setNewWorkout({
                      workoutName: '',
                      workoutIntensity: 'Moderate',
                      notes: '',
                      exercises: []
                    });
                  }}
                ></button>
              </div>
              
              <form onSubmit={handleAddWorkout}>
                <div className="modal-body">
                  {/* Workout Basic Info */}
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Workout Name</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Morning Run, Chest Day, Full Body"
                        value={newWorkout.workoutName}
                        onChange={(e) => setNewWorkout({...newWorkout, workoutName: e.target.value})}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Intensity</label>
                      <select
                        className="form-select"
                        value={newWorkout.workoutIntensity}
                        onChange={(e) => setNewWorkout({...newWorkout, workoutIntensity: e.target.value})}
                      >
                        <option value="Low">🟢 Low</option>
                        <option value="Moderate">🟡 Moderate</option>
                        <option value="High">🟠 High</option>
                        <option value="Very High">🔴 Very High</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Any notes about this workout..."
                      value={newWorkout.notes}
                      onChange={(e) => setNewWorkout({...newWorkout, notes: e.target.value})}
                    ></textarea>
                  </div>

                  {/* Exercise Search */}
                  <div className="mb-3">
                    <label className="form-label">Search & Add Exercises</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search for exercises... (e.g., push ups, running, squats)"
                      value={exerciseSearch}
                      onChange={(e) => {
                        setExerciseSearch(e.target.value);
                        handleSearchExercises(e.target.value);
                      }}
                    />
                    
                    {/* Search Results */}
                    {searching && (
                      <div className="text-center mt-2">
                        <div className="spinner-border spinner-border-sm" role="status">
                          <span className="visually-hidden">Searching...</span>
                        </div>
                      </div>
                    )}
                    
                    {searchResults.length > 0 && (
                      <div className="list-group mt-2" style={{maxHeight: '200px', overflowY: 'auto'}}>
                        {searchResults.map((exercise) => (
                          <button
                            key={exercise.ExerciseID}
                            type="button"
                            className="list-group-item list-group-item-action"
                            onClick={() => addExerciseToWorkout(exercise)}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <span className="me-2">{getExerciseTypeIcon(exercise.Category)}</span>
                                <strong>{exercise.Exercise_Name}</strong>
                                <small className="text-muted d-block">
                                  {exercise.Category} • {exercise.Difficulty_Level}
                                  {exercise.Equipment_Needed && ` • ${exercise.Equipment_Needed}`}
                                </small>
                              </div>
                              <div className="text-end">
                                <div className="fw-bold">{exercise.Calories_Per_Minute} cal/min</div>
                                <small className="text-muted">{exercise.Muscle_Groups}</small>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected Exercises */}
                  {selectedExercises.length > 0 && (
                    <div className="mb-3">
                      <label className="form-label">
                        Selected Exercises 
                        <span className="badge bg-success ms-2">{selectedExercises.length}</span>
                      </label>
                      <div className="accordion" id="exerciseAccordion">
                        {selectedExercises.map((exercise, index) => (
                          <div key={exercise.ExerciseID} className="accordion-item">
                            <h2 className="accordion-header">
                              <button
                                className="accordion-button collapsed"
                                type="button"
                                data-bs-toggle="collapse"
                                data-bs-target={`#exercise${exercise.ExerciseID}`}
                                aria-expanded="false"
                              >
                                <span className="me-2">{getExerciseTypeIcon(exercise.Category)}</span>
                                {exercise.Exercise_Name}
                                <span className="badge bg-secondary ms-auto me-2">{exercise.Category}</span>
                              </button>
                            </h2>
                            <div
                              id={`exercise${exercise.ExerciseID}`}
                              className="accordion-collapse collapse"
                              data-bs-parent="#exerciseAccordion"
                            >
                              <div className="accordion-body">
                                <div className="row mb-3">
                                  {exercise.Exercise_Type === 'Strength' ? (
                                    <>
                                      <div className="col-md-3">
                                        <label className="form-label">Sets</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="1"
                                          value={exercise.sets || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'sets', parseInt(e.target.value))}
                                        />
                                      </div>
                                      <div className="col-md-3">
                                        <label className="form-label">Reps</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="1"
                                          value={exercise.reps || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'reps', parseInt(e.target.value))}
                                        />
                                      </div>
                                      <div className="col-md-3">
                                        <label className="form-label">Weight (kg)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="0"
                                          step="0.5"
                                          value={exercise.weight || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'weight', parseFloat(e.target.value))}
                                        />
                                      </div>
                                      <div className="col-md-3">
                                        <label className="form-label">Rest (sec)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="0"
                                          value={exercise.restTime || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'restTime', parseInt(e.target.value))}
                                        />
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="col-md-4">
                                        <label className="form-label">Duration (min)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="1"
                                          value={exercise.duration || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'duration', parseInt(e.target.value))}
                                        />
                                      </div>
                                      <div className="col-md-4">
                                        <label className="form-label">Distance (km)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          min="0"
                                          step="0.1"
                                          value={exercise.distance || ''}
                                          onChange={(e) => updateExerciseData(exercise.ExerciseID, 'distance', parseFloat(e.target.value))}
                                        />
                                      </div>
                                    </>
                                  )}
                                  
                                  <div className="col-md-4">
                                    <label className="form-label">Perceived Exertion (1-10)</label>
                                    <input
                                      type="number"
                                      className="form-control"
                                      min="1"
                                      max="10"
                                      value={exercise.perceivedExertion || ''}
                                      onChange={(e) => updateExerciseData(exercise.ExerciseID, 'perceivedExertion', parseInt(e.target.value))}
                                    />
                                  </div>
                                </div>

                                <div className="mb-3">
                                  <label className="form-label">Exercise Notes</label>
                                  <textarea
                                    className="form-control"
                                    rows="2"
                                    placeholder="Any notes for this exercise..."
                                    value={exercise.exerciseNotes || ''}
                                    onChange={(e) => updateExerciseData(exercise.ExerciseID, 'exerciseNotes', e.target.value)}
                                  ></textarea>
                                </div>

                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => removeExerciseFromWorkout(exercise.ExerciseID)}
                                >
                                  🗑️ Remove Exercise
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddWorkout(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={selectedExercises.length === 0}
                  >
                    Add Workout ({selectedExercises.length} exercises)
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

export default WorkoutTracker;
