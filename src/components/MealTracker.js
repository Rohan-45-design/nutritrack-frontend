import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  getMeals, 
  addMeal, 
  searchFoods, 
  getDailySummary 
} from '../services/api';

const MealTracker = ({ user }) => {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailySummary, setDailySummary] = useState(null);
  const [showAddMeal, setShowAddMeal] = useState(false);
  
  // Add meal form state
  const [newMeal, setNewMeal] = useState({
    mealType: 'Breakfast',
    mealTime: '08:00',
    notes: '',
    foodItems: []
  });
  
  // Food search state
  const [foodSearch, setFoodSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedFoods, setSelectedFoods] = useState([]);

  useEffect(() => {
    fetchMealsData();
  }, [selectedDate]);

  const fetchMealsData = async () => {
    try {
      setLoading(true);
      const [mealsData, summaryData] = await Promise.all([
        getMeals(selectedDate),
        getDailySummary(selectedDate)
      ]);
      
      setMeals(mealsData || []);
      setDailySummary(summaryData || {});
    } catch (error) {
      console.error('Error fetching meals:', error);
      toast.error('Failed to load meals data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchFoods = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await searchFoods(query, 10);
      setSearchResults(results || []);
    } catch (error) {
      console.error('Food search error:', error);
      toast.error('Failed to search foods');
    } finally {
      setSearching(false);
    }
  };

  const addFoodToMeal = (food) => {
    const existingFood = selectedFoods.find(f => f.FoodID === food.FoodID);
    
    if (existingFood) {
      toast.warning('Food already added to this meal');
      return;
    }

    setSelectedFoods([
      ...selectedFoods,
      {
        ...food,
        quantity: 1,
        totalCalories: food.Calories_Per_Serving
      }
    ]);
    
    setFoodSearch('');
    setSearchResults([]);
  };

  const updateFoodQuantity = (foodId, quantity) => {
    if (quantity <= 0) {
      removeFoodFromMeal(foodId);
      return;
    }

    setSelectedFoods(selectedFoods.map(food => 
      food.FoodID === foodId 
        ? {
            ...food,
            quantity,
            totalCalories: food.Calories_Per_Serving * quantity
          }
        : food
    ));
  };

  const removeFoodFromMeal = (foodId) => {
    setSelectedFoods(selectedFoods.filter(food => food.FoodID !== foodId));
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();

    if (selectedFoods.length === 0) {
      toast.warning('Please add at least one food item');
      return;
    }

    try {
      const mealData = {
        mealType: newMeal.mealType,
        mealDate: selectedDate,
        mealTime: newMeal.mealTime,
        notes: newMeal.notes,
        foodItems: selectedFoods.map(food => ({
          foodId: food.FoodID,
          quantity: food.quantity
        }))
      };

      await addMeal(mealData);
      toast.success('Meal added successfully!');
      
      // Reset form
      setNewMeal({
        mealType: 'Breakfast',
        mealTime: '08:00',
        notes: '',
        foodItems: []
      });
      setSelectedFoods([]);
      setShowAddMeal(false);
      
      // Refresh data
      fetchMealsData();
    } catch (error) {
      console.error('Error adding meal:', error);
      toast.error('Failed to add meal');
    }
  };

  const getTotalSelectedCalories = () => {
    return selectedFoods.reduce((total, food) => total + food.totalCalories, 0);
  };

  const getMealTypeIcon = (mealType) => {
    const icons = {
      'Breakfast': '🌅',
      'Lunch': '🌞', 
      'Dinner': '🌙',
      'Snack': '🍿',
      'Pre-Workout': '💪',
      'Post-Workout': '🥤'
    };
    return icons[mealType] || '🍽️';
  };

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading meals...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-6">
          <h1 className="display-6">🍽️ Meal Tracker</h1>
          <p className="lead text-muted">Track your daily nutrition and meals.</p>
        </div>
        <div className="col-md-3">
          <label htmlFor="mealDate" className="form-label fw-semibold">Select Date:</label>
          <input
            id="mealDate"
            type="date"
            className="form-control"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button
            className="btn btn-primary w-100"
            onClick={() => setShowAddMeal(true)}
          >
            ➕ Add Meal
          </button>
        </div>
      </div>

      {/* Daily Summary */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card bg-light">
            <div className="card-body">
              <h5 className="card-title">📊 Daily Nutrition Summary</h5>
              <div className="row">
                <div className="col-md-3 text-center">
                  <div className="display-6 text-primary">{Math.round(dailySummary.Daily_Calories_Consumed || 0)}</div>
                  <small className="text-muted">Calories</small>
                </div>
                <div className="col-md-3 text-center">
                  <div className="display-6 text-danger">{Math.round(dailySummary.Daily_Protein || 0)}g</div>
                  <small className="text-muted">Protein</small>
                </div>
                <div className="col-md-3 text-center">
                  <div className="display-6 text-warning">{Math.round(dailySummary.Daily_Carbs || 0)}g</div>
                  <small className="text-muted">Carbs</small>
                </div>
                <div className="col-md-3 text-center">
                  <div className="display-6 text-info">{Math.round(dailySummary.Daily_Fat || 0)}g</div>
                  <small className="text-muted">Fat</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meals List */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                Meals for {new Date(selectedDate).toLocaleDateString()}
                <span className="badge bg-primary ms-2">{meals.length}</span>
              </h5>
            </div>
            <div className="card-body">
              {meals.length > 0 ? (
                <div className="list-group">
                  {meals.map((meal) => (
                    <div key={meal.MealID} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center mb-2">
                            <span className="fs-4 me-2">
                              {getMealTypeIcon(meal.Meal_Type)}
                            </span>
                            <div>
                              <h6 className="mb-0">{meal.Meal_Type}</h6>
                              <small className="text-muted">
                                {new Date(`2000-01-01T${meal.Meal_Time}`).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </small>
                            </div>
                          </div>
                          
                          {meal.Notes && (
                            <p className="mb-2 text-muted">{meal.Notes}</p>
                          )}
                          
                          <div className="row">
                            <div className="col-6 col-md-3">
                              <strong>{Math.round(meal.Total_Calories || 0)}</strong>
                              <small className="text-muted d-block">Calories</small>
                            </div>
                            <div className="col-6 col-md-3">
                              <strong>{Math.round(meal.Total_Protein || 0)}g</strong>
                              <small className="text-muted d-block">Protein</small>
                            </div>
                            <div className="col-6 col-md-3">
                              <strong>{Math.round(meal.Total_Carbs || 0)}g</strong>
                              <small className="text-muted d-block">Carbs</small>
                            </div>
                            <div className="col-6 col-md-3">
                              <strong>{Math.round(meal.Total_Fat || 0)}g</strong>
                              <small className="text-muted d-block">Fat</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 text-muted mb-3">🍽️</div>
                  <h4 className="text-muted">No meals logged for this date</h4>
                  <p className="text-muted">Start tracking your nutrition by adding your first meal!</p>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowAddMeal(true)}
                  >
                    Add Your First Meal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Meal Modal */}
      {showAddMeal && (
        <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">➕ Add New Meal</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowAddMeal(false);
                    setSelectedFoods([]);
                    setNewMeal({
                      mealType: 'Breakfast',
                      mealTime: '08:00',
                      notes: '',
                      foodItems: []
                    });
                  }}
                ></button>
              </div>
              
              <form onSubmit={handleAddMeal}>
                <div className="modal-body">
                  {/* Meal Basic Info */}
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Meal Type</label>
                      <select
                        className="form-select"
                        value={newMeal.mealType}
                        onChange={(e) => setNewMeal({...newMeal, mealType: e.target.value})}
                      >
                        <option value="Breakfast">🌅 Breakfast</option>
                        <option value="Lunch">🌞 Lunch</option>
                        <option value="Dinner">🌙 Dinner</option>
                        <option value="Snack">🍿 Snack</option>
                        <option value="Pre-Workout">💪 Pre-Workout</option>
                        <option value="Post-Workout">🥤 Post-Workout</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={newMeal.mealTime}
                        onChange={(e) => setNewMeal({...newMeal, mealTime: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Any notes about this meal..."
                      value={newMeal.notes}
                      onChange={(e) => setNewMeal({...newMeal, notes: e.target.value})}
                    ></textarea>
                  </div>

                  {/* Food Search */}
                  <div className="mb-3">
                    <label className="form-label">Search & Add Foods</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search for foods... (e.g., chicken breast, rice, banana)"
                      value={foodSearch}
                      onChange={(e) => {
                        setFoodSearch(e.target.value);
                        handleSearchFoods(e.target.value);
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
                        {searchResults.map((food) => (
                          <button
                            key={food.FoodID}
                            type="button"
                            className="list-group-item list-group-item-action"
                            onClick={() => addFoodToMeal(food)}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <strong>{food.Food_Name}</strong>
                                {food.Brand && <small className="text-muted d-block">{food.Brand}</small>}
                                <small className="text-muted">{food.Serving_Size}</small>
                              </div>
                              <div className="text-end">
                                <div className="fw-bold">{food.Calories_Per_Serving} cal</div>
                                <small className="text-muted">
                                  {food.Protein}p {food.Carbohydrates}c {food.Fat}f
                                </small>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected Foods */}
                  {selectedFoods.length > 0 && (
                    <div className="mb-3">
                      <label className="form-label">
                        Selected Foods 
                        <span className="badge bg-primary ms-2">{getTotalSelectedCalories()} cal</span>
                      </label>
                      <div className="list-group">
                        {selectedFoods.map((food) => (
                          <div key={food.FoodID} className="list-group-item">
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="flex-grow-1">
                                <strong>{food.Food_Name}</strong>
                                <small className="text-muted d-block">{food.Serving_Size}</small>
                              </div>
                              <div className="d-flex align-items-center">
                                <input
                                  type="number"
                                  className="form-control form-control-sm me-2"
                                  style={{width: '80px'}}
                                  min="0.1"
                                  step="0.1"
                                  value={food.quantity}
                                  onChange={(e) => updateFoodQuantity(food.FoodID, parseFloat(e.target.value))}
                                />
                                <span className="me-2 fw-bold">{Math.round(food.totalCalories)} cal</span>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => removeFoodFromMeal(food.FoodID)}
                                >
                                  ❌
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
                    onClick={() => setShowAddMeal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={selectedFoods.length === 0}
                  >
                    Add Meal ({getTotalSelectedCalories()} cal)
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

export default MealTracker;
