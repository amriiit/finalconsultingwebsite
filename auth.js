/**
 * auth.js
 * Authentication and user management functions
 * Purpose: Handle login, register, logout, and session management
 */

// ============================================
// USER OBJECT STRUCTURE
// ============================================

/**
 * User object structure:
 * {
 *   id: string (unique identifier)
 *   name: string (full name)
 *   email: string (email address)
 *   phone: string (phone number, optional)
 *   createdAt: number (timestamp)
 *   advisorType: string (for advisors - 'Medical', 'Astrology', 'Finance')
 *   points: number (advisor ranking points)
 * }
 */

// ============================================
// LOGIN FUNCTIONS
// ============================================

/**
 * Login user
 * @param {string} emailOrUsername - Email or username
 * @param {string} password - Password
 * @returns {object} - { success: boolean, user: object | null, message: string }
 */
const loginUser = (emailOrUsername, password) => {
  // Validate inputs
  const validation = validateLoginForm(emailOrUsername, password);
  if (!validation.isValid) {
    return {
      success: false,
      user: null,
      message: 'Please fill in all required fields',
      errors: validation.errors
    };
  }
  
  // Get registered users from storage
  const users = getFromStorage('users') || [];
  
  // Find user by email or username
  const user = users.find(u => 
    u.email === emailOrUsername || u.email === emailOrUsername.toLowerCase()
  );
  
  if (!user) {
    return {
      success: false,
      user: null,
      message: 'Email or password is incorrect'
    };
  }
  
  // In production, password should be hashed. For demo, we store plain text.
  // TODO: Replace with actual password hashing
  if (user.password !== password) {
    return {
      success: false,
      user: null,
      message: 'Email or password is incorrect'
    };
  }
  
  // Create session
  const sessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    advisorType: user.advisorType || null,
    points: user.points || 0,
    loginTime: Date.now()
  };
  
  // Save to localStorage
  saveToStorage('currentUser', sessionUser);
  saveToStorage('authToken', `token-${Date.now()}`);
  
  return {
    success: true,
    user: sessionUser,
    message: 'Login successful'
  };
};

/**
 * Check if user is logged in
 * @returns {boolean} - Is user logged in
 */
const isUserLoggedIn = () => {
  const user = getFromStorage('currentUser');
  const token = getFromStorage('authToken');
  return !!(user && token);
};

/**
 * Get current logged-in user
 * @returns {object|null} - Current user or null
 */
const getCurrentUser = () => {
  return getFromStorage('currentUser') || null;
};

/**
 * Get current auth token
 * @returns {string|null} - Auth token or null
 */
const getAuthToken = () => {
  return getFromStorage('authToken') || null;
};

/**
 * Logout user: clear session and redirect to login page.
 * Works reliably whether session values are stored as JSON or plain strings.
 * @param {string} [redirectTo='login.html'] - Page to redirect after logout; set to null to skip redirect
 * @returns {object} - { success: boolean, message: string }
 */
const logoutUser = (redirectTo = 'login.html') => {
  console.log('Logout invoked');

  try {
    // Remove via helper (handles JSON-parsed values)
    removeFromStorage('currentUser');
    removeFromStorage('authToken');

    // Also remove raw localStorage keys in case other code used setItem directly
    try {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
    } catch (err) {
      // ignore
    }

    console.log('Session cleared from localStorage');
  } catch (error) {
    console.error('Error clearing session during logout:', error);
  }

  // Redirect after a short delay to allow callers to show messages if needed
  if (redirectTo) {
    setTimeout(() => {
      try {
        redirect(redirectTo);
      } catch (err) {
        console.error('Redirect failed during logout:', err);
      }
    }, 150);
  }

  return {
    success: true,
    message: 'Logged out successfully'
  };
};

/**
 * Require login - check if user is logged in, if not redirect to login
 * @param {string} redirectPage - Page to redirect to (default: login.html)
 * @returns {boolean} - Is user logged in
 */
const requireLogin = (redirectPage = 'login.html') => {
  if (!isUserLoggedIn()) {
    // Add query parameter to redirect back after login
    const currentPage = getCurrentPage();
    const redirectUrl = `${redirectPage}?redirect=${encodeURIComponent(currentPage)}`;
    redirect(redirectUrl);
    return false;
  }
  return true;
};

// ============================================
// REGISTRATION FUNCTIONS
// ============================================

/**
 * Register new user
 * @param {string} name - Full name
 * @param {string} email - Email address
 * @param {string} password - Password
 * @param {string} confirmPassword - Confirm password
 * @param {string} phone - Phone number (optional)
 * @returns {object} - { success: boolean, user: object | null, message: string, errors: object }
 */
const registerUser = (name, email, password, confirmPassword, phone = '') => {
  // Validate inputs
  const validation = validateRegistrationForm(name, email, password, confirmPassword, phone);
  if (!validation.isValid) {
    return {
      success: false,
      user: null,
      message: 'Please fix the errors below',
      errors: validation.errors
    };
  }
  
  // Check if email already exists
  const users = getFromStorage('users') || [];
  const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (emailExists) {
    return {
      success: false,
      user: null,
      message: 'An account with this email already exists',
      errors: { email: 'Email already in use' }
    };
  }
  
  // Create new user object
  const newUser = {
    id: generateId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password, // In production, hash this!
    phone: phone.trim() || '',
    createdAt: Date.now(),
    points: 0
  };
  
  // Save user to storage
  users.push(newUser);
  saveToStorage('users', users);
  
  // Return user without password
  const userWithoutPassword = { ...newUser };
  delete userWithoutPassword.password;
  
  return {
    success: true,
    user: userWithoutPassword,
    message: 'Registration successful! Please log in.'
  };
};

// ============================================
// PASSWORD RESET FUNCTIONS
// ============================================

/**
 * Request password reset (send token)
 * @param {string} email - User email
 * @returns {object} - { success: boolean, message: string }
 */
const requestPasswordReset = (email) => {
  if (!email || !isValidEmail(email)) {
    return {
      success: false,
      message: 'Please enter a valid email address'
    };
  }
  
  const users = getFromStorage('users') || [];
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    // For security, don't reveal if email exists
    return {
      success: true,
      message: 'If an account exists with this email, you will receive a reset link'
    };
  }
  
  // Generate reset token (in production, use a secure token)
  const resetToken = {
    email: user.email,
    token: generateId(),
    expiresAt: Date.now() + (60 * 60 * 1000) // 1 hour
  };
  
  saveToStorage(`resetToken-${email}`, resetToken);
  
  return {
    success: true,
    message: 'If an account exists with this email, you will receive a reset link'
  };
};

/**
 * Reset password with token
 * @param {string} email - User email
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Confirm password
 * @returns {object} - { success: boolean, message: string, errors: object }
 */
const resetPassword = (email, token, newPassword, confirmPassword) => {
  // Validate new password
  const passwordCheck = isValidPassword(newPassword);
  if (!passwordCheck.isValid) {
    return {
      success: false,
      message: passwordCheck.message,
      errors: { password: passwordCheck.message }
    };
  }
  
  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: 'Passwords do not match',
      errors: { confirm: 'Passwords do not match' }
    };
  }
  
  // Verify reset token
  const resetToken = getFromStorage(`resetToken-${email}`);
  if (!resetToken || resetToken.token !== token) {
    return {
      success: false,
      message: 'Invalid or expired reset token'
    };
  }
  
  if (resetToken.expiresAt < Date.now()) {
    removeFromStorage(`resetToken-${email}`);
    return {
      success: false,
      message: 'Reset token has expired'
    };
  }
  
  // Update user password
  const users = getFromStorage('users') || [];
  const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (userIndex === -1) {
    return {
      success: false,
      message: 'User not found'
    };
  }
  
  users[userIndex].password = newPassword;
  saveToStorage('users', users);
  removeFromStorage(`resetToken-${email}`);
  
  return {
    success: true,
    message: 'Password reset successful. Please log in with your new password.'
  };
};

// ============================================
// ADVISOR PROFILE FUNCTIONS
// ============================================

/**
 * Create advisor profile
 * @param {object} advisorData - Advisor data
 * @returns {object} - { success: boolean, message: string }
 */
const createAdvisorProfile = (advisorData) => {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, message: 'You must be logged in' };
  }
  
  const users = getFromStorage('users') || [];
  const userIndex = users.findIndex(u => u.id === user.id);
  
  if (userIndex === -1) {
    return { success: false, message: 'User not found' };
  }
  
  // Add advisor profile data
  users[userIndex].advisorType = advisorData.type;
  users[userIndex].specialization = advisorData.specialization;
  users[userIndex].experience = advisorData.experience;
  users[userIndex].bio = advisorData.bio;
  users[userIndex].rating = 0;
  users[userIndex].points = 0;
  
  saveToStorage('users', users);
  
  return { success: true, message: 'Advisor profile created' };
};

/**
 * Update user points (for advisor rankings)
 * @param {string} userId - User ID
 * @param {number} points - Points to add
 * @returns {object} - { success: boolean, message: string }
 */
const updateUserPoints = (userId, points) => {
  const users = getFromStorage('users') || [];
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return { success: false, message: 'User not found' };
  }
  
  users[userIndex].points = (users[userIndex].points || 0) + points;
  saveToStorage('users', users);
  
  return { success: true, message: 'Points updated' };
};

/**
 * Get advisor rank based on points
 * @param {number} points - Advisor points
 * @returns {string} - Rank level
 */
const getAdvisorRankLevel = (points) => {
  if (points >= 500) return 'Expert';
  if (points >= 300) return 'Pro';
  if (points >= 100) return 'Intermediate';
  return 'Beginner';
};

/**
 * Get all advisors for a specialty, sorted by points
 * @param {string} specialty - Specialty type ('Medical', 'Astrology', 'Finance')
 * @returns {array} - Array of advisors
 */
const getAdvisorsBySpecialty = (specialty) => {
  const users = getFromStorage('users') || [];
  return users
    .filter(u => u.advisorType === specialty)
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .map(advisor => ({
      ...advisor,
      rank: getAdvisorRankLevel(advisor.points || 0)
    }))
    .filter(a => !a.password); // Don't expose passwords
};
