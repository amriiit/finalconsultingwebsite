/**
 * utils.js
 * Utility functions for storage, notifications, and helpers
 * Purpose: Centralized functions for localStorage, DOM manipulation, and alerts
 */

// ============================================
// STORAGE UTILITIES
// ============================================

/**
 * Get value from localStorage
 * @param {string} key - The key to retrieve
 * @returns {any} - Parsed value or null
 */
const getFromStorage = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Error getting ${key} from storage:`, error);
    return null;
  }
};

/**
 * Save value to localStorage
 * @param {string} key - The key to store
 * @param {any} value - The value to save
 * @returns {boolean} - Success status
 */
const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);
    return false;
  }
};

/**
 * Remove value from localStorage
 * @param {string} key - The key to remove
 */
const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing ${key} from storage:`, error);
  }
};

/**
 * Clear all localStorage
 */
const clearAllStorage = () => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

// ============================================
// NOTIFICATION UTILITIES
// ============================================

/**
 * Show notification message
 * @param {string} message - Message to display
 * @param {string} type - 'success', 'error', 'info', or 'warning'
 * @param {number} duration - Duration in milliseconds (default 3000)
 */
const showNotification = (message, type = 'info', duration = 3000) => {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.setAttribute('role', 'alert');
  notification.textContent = message;
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 20px;
    border-radius: 4px;
    font-weight: 500;
    z-index: 9999;
    animation: slideIn 0.3s ease-in-out;
    max-width: 400px;
  `;
  
  // Set color based on type
  const colors = {
    success: '#4caf50',
    error: '#f44336',
    info: '#2196f3',
    warning: '#ff9800'
  };
  
  notification.style.backgroundColor = colors[type] || colors.info;
  notification.style.color = 'white';
  
  // Add to page
  document.body.appendChild(notification);
  
  // Remove after duration
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in-out';
    setTimeout(() => notification.remove(), 300);
  }, duration);
};

/**
 * Show error message
 * @param {string} message - Error message
 */
const showError = (message) => {
  showNotification(message, 'error', 4000);
};

/**
 * Show success message
 * @param {string} message - Success message
 */
const showSuccess = (message) => {
  showNotification(message, 'success', 3000);
};

/**
 * Show info message
 * @param {string} message - Info message
 */
const showInfo = (message) => {
  showNotification(message, 'info', 3000);
};

/**
 * Show inline error message under a form field
 * @param {HTMLElement} inputElement - The input element
 * @param {string} message - Error message
 */
const showFieldError = (inputElement, message) => {
  // Remove existing error if present
  const existingError = inputElement.parentElement.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }
  
  // Create error element
  if (message) {
    const errorEl = document.createElement('span');
    errorEl.className = 'error-message';
    errorEl.style.cssText = `
      display: block;
      color: #f44336;
      font-size: 12px;
      margin-top: 4px;
      font-weight: 500;
    `;
    errorEl.textContent = message;
    
    // Add red border to input
    inputElement.style.borderColor = '#f44336';
    inputElement.parentElement.appendChild(errorEl);
  }
};

/**
 * Clear field error message
 * @param {HTMLElement} inputElement - The input element
 */
const clearFieldError = (inputElement) => {
  const existingError = inputElement.parentElement.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }
  inputElement.style.borderColor = '';
};

// ============================================
// DOM UTILITIES
// ============================================

/**
 * Get element by ID
 * @param {string} id - Element ID
 * @returns {HTMLElement|null}
 */
const getById = (id) => document.getElementById(id);

/**
 * Get elements by selector
 * @param {string} selector - CSS selector
 * @returns {NodeList}
 */
const getBySelector = (selector) => document.querySelectorAll(selector);

/**
 * Check if element exists in DOM
 * @param {string} id - Element ID
 * @returns {boolean}
 */
const elementExists = (id) => document.getElementById(id) !== null;

/**
 * Get form data as object
 * @param {HTMLFormElement} form - Form element
 * @returns {object} - Form data as key-value pairs
 */
const getFormData = (form) => {
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  return data;
};

/**
 * Redirect to page
 * @param {string} url - URL to redirect to
 */
const redirect = (url) => {
  window.location.href = url;
};

/**
 * Get current page filename
 * @returns {string} - Current page filename
 */
const getCurrentPage = () => {
  return window.location.pathname.split('/').pop() || 'index.html';
};

/**
 * Add CSS animation styles to document
 */
const addAnimationStyles = () => {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
};

/**
 * Format date for display
 * @param {Date} date - Date to format
 * @returns {string} - Formatted date string
 */
const formatDate = (date) => {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Generate unique ID
 * @returns {string} - Unique ID
 */
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// ============================================
// PLACEHOLDER FUNCTIONS FOR FUTURE BACKEND
// ============================================

/**
 * Fetch user data from API (placeholder for backend)
 * @param {string} userId - User ID
 * @returns {Promise<object>} - User data
 */
const fetchUserData = async (userId) => {
  // TODO: Replace with actual API call
  // return await fetch(`/api/users/${userId}`).then(res => res.json());
  console.log('Fetching user data for:', userId);
  return getFromStorage('currentUser') || {};
};

/**
 * Save post to backend (placeholder for backend)
 * @param {object} postData - Post data to save
 * @returns {Promise<object>} - Server response
 */
const savePost = async (postData) => {
  // TODO: Replace with actual API call
  // return await fetch('/api/posts', { method: 'POST', body: JSON.stringify(postData) }).then(res => res.json());
  console.log('Saving post:', postData);
  return { success: true, id: generateId() };
};

/**
 * Get advisor rank from backend (placeholder for backend)
 * @param {string} advisorId - Advisor ID
 * @returns {Promise<object>} - Advisor rank data
 */
const getAdvisorRank = async (advisorId) => {
  // TODO: Replace with actual API call
  // return await fetch(`/api/advisors/${advisorId}/rank`).then(res => res.json());
  console.log('Getting advisor rank for:', advisorId);
  return { rank: 'Beginner', points: 0 };
};

/**
 * Authenticate user with backend (placeholder for backend)
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>} - Auth response
 */
const authenticateUser = async (email, password) => {
  // TODO: Replace with actual API call
  // return await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }).then(res => res.json());
  console.log('Authenticating user:', email);
  return { success: true, token: 'mock-token', user: { email } };
};

// Export functions (for modular use if needed)
// Note: Using global scope for simplicity in browser environment
