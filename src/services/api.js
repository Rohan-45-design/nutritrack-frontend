import axios from 'axios';

// Smart API URL detection
const getApiBaseUrl = () => {
  // Production: Use environment variable
  if (process.env.NODE_ENV === 'production') {
    return process.env.REACT_APP_API_URL || 'https://nutritrack-backend.onrender.com/api';
  }
  
  // Development: Use local backend
  return process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
};

// Create axios instance
const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000, // 30 seconds for free hosting
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log requests in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Log errors
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ==============================================
// AUTH API FUNCTIONS
// ==============================================

export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};

// ==============================================
// USER API FUNCTIONS
// ==============================================

export const getUserProfile = async () => {
  try {
    const response = await api.get('/users/profile');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateUserProfile = async (profileData) => {
  try {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getUserDashboard = async () => {
  try {
    const response = await api.get('/users/dashboard');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const changePassword = async (currentPassword, newPassword) => {
  try {
    const response = await api.put('/users/password', {
      currentPassword,
      newPassword
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==============================================
// MEALS API FUNCTIONS
// ==============================================

export const getMeals = async (date) => {
  try {
    const url = date ? `/meals?date=${date}` : '/meals';
    const response = await api.get(url);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getMealById = async (mealId) => {
  try {
    const response = await api.get(`/meals/${mealId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const addMeal = async (mealData) => {
  try {
    const response = await api.post('/meals', mealData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getDailySummary = async (date) => {
  try {
    const response = await api.get(`/meals/summary/${date}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const searchFoods = async (query, limit = 20) => {
  try {
    const response = await api.get(`/meals/foods/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==============================================
// WORKOUTS API FUNCTIONS
// ==============================================

export const getWorkouts = async (date) => {
  try {
    const url = date ? `/workouts?date=${date}` : '/workouts';
    const response = await api.get(url);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getWorkoutById = async (workoutId) => {
  try {
    const response = await api.get(`/workouts/${workoutId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const addWorkout = async (workoutData) => {
  try {
    const response = await api.post('/workouts', workoutData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const searchExercises = async (query, category = null, limit = 20) => {
  try {
    let url = `/workouts/exercises/search?q=${encodeURIComponent(query)}&limit=${limit}`;
    if (category) {
      url += `&category=${encodeURIComponent(category)}`;
    }
    const response = await api.get(url);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getWorkoutStats = async (period = 30) => {
  try {
    const response = await api.get(`/workouts/stats/summary?period=${period}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==============================================
// GOALS API FUNCTIONS
// ==============================================

export const getGoals = async (status = null) => {
  try {
    const url = status ? `/goals?status=${status}` : '/goals';
    const response = await api.get(url);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getGoalById = async (goalId) => {
  try {
    const response = await api.get(`/goals/${goalId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const createGoal = async (goalData) => {
  try {
    const response = await api.post('/goals', goalData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateGoalProgress = async (goalId, currentValue, notes = '') => {
  try {
    const response = await api.put(`/goals/${goalId}/progress`, {
      currentValue,
      notes
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateGoalStatus = async (goalId, status) => {
  try {
    const response = await api.put(`/goals/${goalId}/status`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getGoalsStats = async () => {
  try {
    const response = await api.get('/goals/stats/summary');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==============================================
// UTILITY FUNCTIONS
// ==============================================

export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Test API connection
export const testConnection = async () => {
  try {
    const response = await api.get('/');
    console.log('✅ API Connection successful:', response.data);
    return true;
  } catch (error) {
    console.error('❌ API Connection failed:', error);
    return false;
  }
};

export default api;
