/**
 * validation.js
 * Form validation functions
 * Purpose: Validate user inputs across all forms
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
const isValidPassword = (password) => {
  if (!password) {
    return { isValid: false, message: 'Password is required' };
  }
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters' };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return { isValid: false, message: 'Password must contain uppercase and lowercase letters' };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, message: 'Password must contain at least one number' };
  }
  return { isValid: true, message: 'Password is strong' };
};

/**
 * Validate full name
 * @param {string} name - Name to validate
 * @returns {boolean} - Is valid name
 */
const isValidName = (name) => {
  return name && name.trim().length >= 2;
};

/**
 * Validate phone number
 * @param {string} phone - Phone number to validate
 * @returns {boolean} - Is valid phone
 */
const isValidPhone = (phone) => {
  if (!phone) return true; // Phone is optional
  const phoneRegex = /^[0-9\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone.trim());
};

/**
 * Validate that two passwords match
 * @param {string} password - First password
 * @param {string} confirm - Confirmation password
 * @returns {boolean} - Do passwords match
 */
const passwordsMatch = (password, confirm) => {
  return password && confirm && password === confirm;
};

/**
 * Validate required field is not empty
 * @param {string} value - Field value
 * @returns {boolean} - Is field filled
 */
const isNotEmpty = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Validate text length
 * @param {string} text - Text to validate
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @returns {boolean} - Is valid length
 */
const isValidLength = (text, minLength = 0, maxLength = 5000) => {
  const length = text ? text.trim().length : 0;
  return length >= minLength && length <= maxLength;
};

/**
 * Validate number field
 * @param {any} value - Value to validate
 * @returns {boolean} - Is valid number
 */
const isValidNumber = (value) => {
  if (!value) return false;
  const num = Number(value);
  return !isNaN(num) && isFinite(num) && num > 0;
};

/**
 * Validate login form
 * @param {string} email - Email or username
 * @param {string} password - Password
 * @returns {object} - { isValid: boolean, errors: {} }
 */
const validateLoginForm = (email, password) => {
  const errors = {};
  
  if (!email || email.trim() === '') {
    errors.user = 'Email or username is required';
  }
  
  if (!password || password.trim() === '') {
    errors.password = 'Password is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate registration form
 * @param {string} name - Full name
 * @param {string} email - Email
 * @param {string} password - Password
 * @param {string} confirm - Confirm password
 * @param {string} phone - Phone number (optional)
 * @returns {object} - { isValid: boolean, errors: {} }
 */
const validateRegistrationForm = (name, email, password, confirm, phone) => {
  const errors = {};
  
  if (!isValidName(name)) {
    errors.name = 'Full name must be at least 2 characters';
  }
  
  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  const passwordCheck = isValidPassword(password);
  if (!passwordCheck.isValid) {
    errors.password = passwordCheck.message;
  }
  
  if (!passwordsMatch(password, confirm)) {
    errors.confirm = 'Passwords do not match';
  }
  
  if (phone && !isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate consultation form
 * @param {object} data - Form data
 * @returns {object} - { isValid: boolean, errors: {} }
 */
const validateConsultationForm = (data) => {
  const errors = {};
  const { name, email, phone, details } = data;
  
  if (!isValidName(name)) {
    errors.name = 'Full name must be at least 2 characters';
  }
  
  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  if (phone && !isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number';
  }
  
  if (!details || details.trim() === '') {
    errors.details = 'Please describe your issue';
  } else if (!isValidLength(details, 10, 1000)) {
    errors.details = 'Description must be between 10 and 1000 characters';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate community post form
 * @param {object} data - Form data
 * @returns {object} - { isValid: boolean, errors: {} }
 */
const validateCommunityPostForm = (data) => {
  const errors = {};
  const { title, description, category } = data;
  
  if (!title || title.trim() === '') {
    errors.title = 'Title is required';
  } else if (!isValidLength(title, 5, 200)) {
    errors.title = 'Title must be between 5 and 200 characters';
  }
  
  if (!description || description.trim() === '') {
    errors.description = 'Description is required';
  } else if (!isValidLength(description, 20, 2000)) {
    errors.description = 'Description must be between 20 and 2000 characters';
  }
  
  if (!category || category === '') {
    errors.category = 'Please select a category';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate advisor response form
 * @param {object} data - Form data
 * @returns {object} - { isValid: boolean, errors: {} }
 */
const validateAdvisorResponseForm = (data) => {
  const errors = {};
  const { advisorName, response, rating } = data;
  
  if (!advisorName || advisorName.trim() === '') {
    errors.advisorName = 'Advisor name is required';
  }
  
  if (!response || response.trim() === '') {
    errors.response = 'Response is required';
  } else if (!isValidLength(response, 10, 1000)) {
    errors.response = 'Response must be between 10 and 1000 characters';
  }
  
  if (!isValidNumber(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Please provide a rating between 1 and 5';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Clear all validation errors from a form
 * @param {HTMLFormElement} form - Form element
 */
const clearFormErrors = (form) => {
  const inputs = form.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    clearFieldError(input);
  });
};

/**
 * Display validation errors on form fields
 * @param {HTMLFormElement} form - Form element
 * @param {object} errors - Error object from validation function
 */
const displayFormErrors = (form, errors) => {
  clearFormErrors(form);
  
  Object.keys(errors).forEach(fieldName => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (input) {
      showFieldError(input, errors[fieldName]);
    }
  });
};
