// Utility helper functions for NutriTrack Pro Frontend

// ==============================================
// DATE UTILITIES
// ==============================================

export const formatDate = (date) => {
    if (!date) return '';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    return d.toISOString().split('T')[0];
  };
  
  export const formatDateTime = (date) => {
    if (!date) return '';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    return d.toLocaleString();
  };
  
  export const formatTime = (time) => {
    if (!time) return '';
    
    try {
      const [hours, minutes] = time.split(':');
      const timeObj = new Date();
      timeObj.setHours(parseInt(hours), parseInt(minutes));
      
      return timeObj.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return time;
    }
  };
  
  export const getDaysAgo = (days) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return formatDate(date);
  };
  
  export const getDaysFromNow = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDate(date);
  };
  
  export const getDateRangeString = (startDate, endDate) => {
    const start = new Date(startDate).toLocaleDateString();
    const end = new Date(endDate).toLocaleDateString();
    return `${start} - ${end}`;
  };
  
  // ==============================================
  // VALIDATION UTILITIES
  // ==============================================
  
  export const validateEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.toLowerCase());
  };
  
  export const validatePassword = (password) => {
    if (!password || typeof password !== 'string') {
      return {
        isValid: false,
        errors: ['Password is required']
      };
    }
    
    const errors = [];
    
    if (password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    
    if (!/[a-zA-Z]/.test(password)) {
      errors.push('Password must contain at least one letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password should contain at least one number');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      strength: password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password) ? 'Strong' : 'Weak'
    };
  };
  
  export const validatePhoneNumber = (phone) => {
    if (!phone || typeof phone !== 'string') return false;
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if it's a valid length (10-15 digits)
    return cleaned.length >= 10 && cleaned.length <= 15;
  };
  
  export const validateAge = (dateOfBirth, minAge = 13) => {
    if (!dateOfBirth) return false;
    
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    
    if (isNaN(birthDate.getTime())) return false;
    
    const age = Math.floor((today - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
    return age >= minAge;
  };
  
  // ==============================================
  // CALCULATION UTILITIES
  // ==============================================
  
  export const calculateBMI = (weight, height) => {
    if (!weight || !height || weight <= 0 || height <= 0) return null;
    
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    
    return Math.round(bmi * 10) / 10; // Round to 1 decimal place
  };
  
  export const getBMICategory = (bmi) => {
    if (!bmi || bmi <= 0) return 'Invalid';
    
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25.0) return 'Normal';
    if (bmi < 30.0) return 'Overweight';
    return 'Obese';
  };
  
  export const getBMICategoryColor = (bmi) => {
    const category = getBMICategory(bmi);
    const colors = {
      'Underweight': 'warning',
      'Normal': 'success',
      'Overweight': 'warning',
      'Obese': 'danger',
      'Invalid': 'secondary'
    };
    return colors[category] || 'secondary';
  };
  
  export const calculateBMR = (weight, height, age, gender) => {
    if (!weight || !height || !age || !gender) return null;
    if (weight <= 0 || height <= 0 || age <= 0) return null;
    
    let bmr;
    
    if (gender.toLowerCase() === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else if (gender.toLowerCase() === 'female') {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    } else {
      // For 'other' gender, use average of male and female
      const maleBMR = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
      const femaleBMR = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
      bmr = (maleBMR + femaleBMR) / 2;
    }
    
    return Math.round(bmr);
  };
  
  export const calculateTDEE = (bmr, activityLevel) => {
    if (!bmr || bmr <= 0) return null;
    
    const activityMultipliers = {
      'Sedentary': 1.2,
      'Lightly Active': 1.375,
      'Moderately Active': 1.55,
      'Very Active': 1.725,
      'Extremely Active': 1.9
    };
    
    const multiplier = activityMultipliers[activityLevel] || 1.55;
    return Math.round(bmr * multiplier);
  };
  
  export const calculateCaloriesBurned = (exerciseCaloriesPerMinute, durationMinutes, userWeight = 70) => {
    if (!exerciseCaloriesPerMinute || !durationMinutes || exerciseCaloriesPerMinute <= 0 || durationMinutes <= 0) {
      return 0;
    }
    
    const weightFactor = userWeight / 70; // 70kg baseline
    const calories = exerciseCaloriesPerMinute * durationMinutes * weightFactor;
    
    return Math.round(calories * 10) / 10; // Round to 1 decimal place
  };
  
  export const calculateGoalProgress = (currentValue, targetValue, goalType = 'default') => {
    if (!targetValue || targetValue <= 0) return 0;
    if (currentValue < 0) return 0;
    
    let progress;
    
    if (goalType === 'Weight Loss') {
      // For weight loss, progress is inverse (lower current value = higher progress)
      progress = Math.max(0, ((targetValue - currentValue) / targetValue) * 100);
    } else {
      // For other goals, higher current value = higher progress
      progress = (currentValue / targetValue) * 100;
    }
    
    return Math.min(100, Math.max(0, Math.round(progress * 10) / 10));
  };
  
  // ==============================================
  // FORMATTING UTILITIES
  // ==============================================
  
  export const formatNumber = (num, decimals = 1) => {
    if (num === null || num === undefined || isNaN(num)) return '0';
    
    return Number(num).toFixed(decimals);
  };
  
  export const formatDuration = (minutes) => {
    if (!minutes || minutes <= 0) return '0 min';
    
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    
    if (remainingMinutes === 0) {
      return `${hours} hr`;
    }
    
    return `${hours}h ${remainingMinutes}m`;
  };
  
  export const formatWeight = (weight, unit = 'kg') => {
    if (!weight || weight <= 0) return `0 ${unit}`;
    
    return `${formatNumber(weight, 1)} ${unit}`;
  };
  
  export const formatHeight = (height, unit = 'cm') => {
    if (!height || height <= 0) return `0 ${unit}`;
    
    if (unit === 'ft') {
      const feet = Math.floor(height / 30.48);
      const inches = Math.round((height / 2.54) % 12);
      return `${feet}'${inches}"`;
    }
    
    return `${Math.round(height)} ${unit}`;
  };
  
  export const formatCalories = (calories) => {
    if (!calories || calories < 0) return '0 cal';
    
    if (calories >= 1000) {
      return `${(calories / 1000).toFixed(1)}k cal`;
    }
    
    return `${Math.round(calories)} cal`;
  };
  
  export const formatMacros = (protein, carbs, fat) => {
    return `${Math.round(protein)}p • ${Math.round(carbs)}c • ${Math.round(fat)}f`;
  };
  
  // ==============================================
  // UI UTILITIES
  // ==============================================
  
  export const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'success';
    if (percentage >= 75) return 'info';
    if (percentage >= 50) return 'warning';
    if (percentage >= 25) return 'orange';
    return 'danger';
  };
  
  export const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'success',
      'Medium': 'warning',
      'High': 'orange',
      'Critical': 'danger'
    };
    return colors[priority] || 'secondary';
  };
  
  export const getStatusColor = (status) => {
    const colors = {
      'Active': 'primary',
      'Completed': 'success',
      'Paused': 'warning',
      'Cancelled': 'secondary',
      'Overdue': 'danger',
      'Inactive': 'muted'
    };
    return colors[status] || 'secondary';
  };
  
  export const getIntensityColor = (intensity) => {
    const colors = {
      'Low': 'success',
      'Moderate': 'warning',
      'High': 'orange',
      'Very High': 'danger'
    };
    return colors[intensity] || 'secondary';
  };
  
  // ==============================================
  // DATA UTILITIES
  // ==============================================
  
  export const sanitizeString = (str, maxLength = 255) => {
    if (!str || typeof str !== 'string') return '';
    
    return str.trim().substring(0, maxLength);
  };
  
  export const capitalizeFirst = (str) => {
    if (!str || typeof str !== 'string') return '';
    
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };
  
  export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };
  
  export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };
  
  export const throttle = (func, limit) => {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };
  
  // ==============================================
  // STORAGE UTILITIES
  // ==============================================
  
  export const saveToLocalStorage = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
      return false;
    }
  };
  
  export const getFromLocalStorage = (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Failed to get from localStorage:', error);
      return defaultValue;
    }
  };
  
  export const removeFromLocalStorage = (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
      return false;
    }
  };
  
  // ==============================================
  // EXPORT ALL UTILITIES
  // ==============================================
  
  export default {
    // Date utilities
    formatDate,
    formatDateTime,
    formatTime,
    getDaysAgo,
    getDaysFromNow,
    getDateRangeString,
    
    // Validation utilities
    validateEmail,
    validatePassword,
    validatePhoneNumber,
    validateAge,
    
    // Calculation utilities
    calculateBMI,
    getBMICategory,
    getBMICategoryColor,
    calculateBMR,
    calculateTDEE,
    calculateCaloriesBurned,
    calculateGoalProgress,
    
    // Formatting utilities
    formatNumber,
    formatDuration,
    formatWeight,
    formatHeight,
    formatCalories,
    formatMacros,
    
    // UI utilities
    getProgressColor,
    getPriorityColor,
    getStatusColor,
    getIntensityColor,
    
    // Data utilities
    sanitizeString,
    capitalizeFirst,
    generateId,
    debounce,
    throttle,
    
    // Storage utilities
    saveToLocalStorage,
    getFromLocalStorage,
    removeFromLocalStorage
  };
  