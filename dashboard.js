/**
 * dashboard.js
 * Dashboard functionality and access control
 * Purpose: Manage dashboard display, user greeting, and analytics
 */

// ============================================
// DASHBOARD INITIALIZATION
// ============================================

/**
 * Initialize dashboard
 * Check if user is logged in and display appropriate content
 */
const initDashboard = () => {
  // Check if user is logged in
  const user = getCurrentUser();
  
  if (!user) {
    // Redirect to login if not authenticated
    redirect('login.html');
    return;
  }
  
  // Display user information
  displayUserGreeting(user);
  displayDashboardContent(user);
  displayDashboardStats(user);
  setupDashboardEventListeners(user);
};

/**
 * Display user greeting
 * @param {object} user - Current user object
 */
const displayUserGreeting = (user) => {
  const userNameElements = document.querySelectorAll('.user-name');
  userNameElements.forEach(el => {
    el.textContent = user.name.split(' ')[0]; // First name only
  });
  
  // Update header with logout button
  const mainNav = document.querySelector('.main-nav');
  if (mainNav) {
    // Remove login/register links
    const loginLink = mainNav.querySelector('a[href="login.html"]');
    const registerLink = mainNav.querySelector('a[href="register.html"]');
    
    if (loginLink) loginLink.remove();
    if (registerLink) registerLink.remove();
    
    // Add user profile and logout buttons
    const navCta = document.createElement('div');
    navCta.style.cssText = 'display: flex; gap: 10px;';
    navCta.innerHTML = `
      <a href="profile.html" class="nav-cta">Profile</a>
      <button id="logout-btn" class="nav-cta alt" style="border: none; background: none; cursor: pointer; font-family: inherit; font-size: inherit;">Logout</button>
    `;
    mainNav.appendChild(navCta);
  }
};

/**
 * Display dashboard content based on user type
 * @param {object} user - Current user object
 */
const displayDashboardContent = (user) => {
  const dashboardGrid = document.querySelector('.dashboard-grid');
  
  if (!dashboardGrid) return;
  
  // Create content based on user type
  let contentHTML = '';
  
  if (user.advisorType) {
    // Advisor dashboard
    contentHTML = `
      <div class="card">
        <h3>Your Responses</h3>
        <p class="muted" id="responses-count">Total responses: 0</p>
        <a href="community.html" class="btn btn-secondary">View Community</a>
      </div>
      <div class="card">
        <h3>Your Rank</h3>
        <p class="muted" id="advisor-rank">Rank: Beginner</p>
        <p class="muted" id="advisor-points">Points: 0</p>
      </div>
      <div class="card">
        <h3>My Profile</h3>
        <p class="muted">Update your profile and specialization.</p>
        <a href="profile.html" class="btn btn-secondary">Edit Profile</a>
      </div>
      <div class="card">
        <h3>Activity Log</h3>
        <p class="muted" id="recent-activity">No recent activity</p>
      </div>
    `;
  } else {
    // Regular user dashboard
    contentHTML = `
      <div class="card">
        <h3>My Consultations</h3>
        <p class="muted">You have no active consultations yet.</p>
      </div>
      <div class="card">
        <h3>Book New Consultation</h3>
        <p class="muted">Start a new consultation with a specialist.</p>
        <a href="consult.html" class="btn btn-secondary">Book Now</a>
      </div>
      <div class="card">
        <h3>Community Forum</h3>
        <p class="muted">Post questions or view answers from advisors.</p>
        <a href="community.html" class="btn btn-secondary">Visit Community</a>
      </div>
      <div class="card">
        <h3>Profile Settings</h3>
        <p class="muted">View and edit your profile information.</p>
        <a href="profile.html" class="btn btn-secondary">Edit Profile</a>
      </div>
    `;
  }
  
  dashboardGrid.innerHTML = contentHTML;
};

/**
 * Display dashboard statistics
 * @param {object} user - Current user object
 */
const displayDashboardStats = (user) => {
  const statsContainer = document.querySelector('.dashboard');
  
  if (!statsContainer) return;
  
  if (user.advisorType) {
    // Get advisor stats
    const stats = getAdvisorStats(user.id);
    
    if (stats) {
      const responsesEl = document.getElementById('responses-count');
      const rankEl = document.getElementById('advisor-rank');
      const pointsEl = document.getElementById('advisor-points');
      
      if (responsesEl) {
        responsesEl.innerHTML = `
          Total responses: ${stats.totalResponses}<br>
          <small>Helpful: ${stats.helpfulResponses} (${stats.helpfulPercentage}%)</small>
        `;
      }
      
      if (rankEl) {
        rankEl.textContent = `Rank: ${stats.rank}`;
      }
      
      if (pointsEl) {
        pointsEl.textContent = `Points: ${stats.points}`;
      }
    }
  }
};

/**
 * Setup dashboard event listeners
 * @param {object} user - Current user object
 */
const setupDashboardEventListeners = (user) => {
  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('Logout clicked (dashboard)');
      // Use logoutUser with explicit redirect to login page
      logoutUser('login.html');
    });
  }
  
  // Consultation booking
  const consultBtn = document.querySelector('.dashboard-grid a[href="consult.html"]');
  if (consultBtn) {
    consultBtn.addEventListener('click', (e) => {
      e.preventDefault();
      redirect('consult.html');
    });
  }
};

// ============================================
// PROFILE PAGE FUNCTIONS
// ============================================

/**
 * Initialize profile page
 */
const initProfilePage = () => {
  const user = getCurrentUser();
  
  if (!user) {
    redirect('login.html');
    return;
  }
  
  displayProfileData(user);
  setupProfileEventListeners(user);
};

/**
 * Display profile data
 * @param {object} user - User object
 */
const displayProfileData = (user) => {
  // Update user name
  const nameElements = document.querySelectorAll('[data-profile-name]');
  nameElements.forEach(el => {
    el.textContent = user.name;
  });
  
  // Update email
  const emailElements = document.querySelectorAll('[data-profile-email]');
  emailElements.forEach(el => {
    el.textContent = user.email;
  });
  
  // Update phone
  const phoneElements = document.querySelectorAll('[data-profile-phone]');
  phoneElements.forEach(el => {
    el.textContent = user.phone || 'Not provided';
  });
  
  // Update advisor info if applicable
  if (user.advisorType) {
    const typeElements = document.querySelectorAll('[data-advisor-type]');
    typeElements.forEach(el => {
      el.textContent = user.advisorType;
    });
    
    const pointsElements = document.querySelectorAll('[data-advisor-points]');
    pointsElements.forEach(el => {
      el.textContent = user.points || 0;
    });
  }
};

/**
 * Setup profile page event listeners
 * @param {object} user - User object
 */
const setupProfileEventListeners = (user) => {
  // Edit profile button
  const editBtn = document.getElementById('edit-profile-btn');
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      const profileForm = document.getElementById('profile-form');
      if (profileForm) {
        profileForm.style.display = 'block';
      }
    });
  }
  
  // Save profile button
  const saveBtn = document.getElementById('save-profile-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const form = document.getElementById('profile-form');
      if (form) {
        const formData = getFormData(form);
        
        // Update user
        const users = getFromStorage('users') || [];
        const userIndex = users.findIndex(u => u.id === user.id);
        
        if (userIndex !== -1) {
          users[userIndex].name = formData.name || user.name;
          users[userIndex].email = formData.email || user.email;
          users[userIndex].phone = formData.phone || user.phone;
          
          saveToStorage('users', users);
          
          // Update current session
          const updatedUser = users[userIndex];
          delete updatedUser.password;
          saveToStorage('currentUser', updatedUser);
          
          showSuccess('Profile updated successfully');
          form.style.display = 'none';
          displayProfileData(updatedUser);
        }
      }
    });
  }
};

// ============================================
// CONSULTATION FORM FUNCTIONS
// ============================================

/**
 * Initialize consultation page
 */
const initConsultationPage = () => {
  const user = getCurrentUser();
  
  if (!user) {
    showInfo('Please log in to book a consultation');
    setTimeout(() => {
      redirect('login.html?redirect=consult.html');
    }, 2000);
    return;
  }
  
  setupConsultationForm(user);
};

/**
 * Setup consultation form
 * @param {object} user - Current user
 */
const setupConsultationForm = (user) => {
  const form = document.getElementById('consult-form');
  
  if (!form) return;
  
  // Pre-fill user data
  const nameInput = form.querySelector('input[name="name"]');
  const emailInput = form.querySelector('input[name="email"]');
  const phoneInput = form.querySelector('input[name="phone"]');
  
  if (nameInput) nameInput.value = user.name;
  if (emailInput) emailInput.value = user.email;
  if (phoneInput) phoneInput.value = user.phone || '';
  
  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    const validation = validateConsultationForm(formData);
    
    if (!validation.isValid) {
      displayFormErrors(form, validation.errors);
      return;
    }
    
    clearFormErrors(form);
    
    // Save consultation
    const consultation = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      ...formData,
      createdAt: Date.now(),
      status: 'pending',
      type: getCurrentPage().includes('medical') ? 'Medical' :
            getCurrentPage().includes('astro') ? 'Astrology' : 'Finance'
    };
    
    const consultations = getFromStorage('consultations') || [];
    consultations.push(consultation);
    saveToStorage('consultations', consultations);
    // If timeline is loaded elsewhere, notify it to reload data
    if (typeof reloadConsultations === 'function') {
      try { reloadConsultations(); } catch (e) { /* ignore */ }
    }
    
    // TODO: Send to backend
    savePost(consultation);
    
    showSuccess('Your consultation request has been submitted. An advisor will contact you soon.');
    form.reset();
    
    setTimeout(() => {
      redirect('dashboard.html');
    }, 2000);
  });
};

/**
 * Protect page - require login
 * @param {string} redirectTo - Page to redirect to if not logged in
 */
const protectPage = (redirectTo = 'login.html') => {
  if (!isUserLoggedIn()) {
    showInfo('Please log in to access this page');
    setTimeout(() => {
      const currentPage = getCurrentPage();
      redirect(`${redirectTo}?redirect=${encodeURIComponent(currentPage)}`);
    }, 1000);
    return false;
  }
  return true;
};
