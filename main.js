/**
 * main.js
 * Main initialization and event delegation
 * Purpose: Initialize pages and manage global event listeners
 */

// ============================================
// PAGE INITIALIZATION
// ============================================

/**
 * Initialize the page based on current location
 */
const initPage = () => {
  // Add animation styles
  addAnimationStyles();
  
  const currentPage = getCurrentPage();
  
  // Route to appropriate initialization
  switch (currentPage) {
    case 'login.html':
      initLoginPage();
      break;
      
    case 'register.html':
      initRegisterPage();
      break;
      
    case 'forgot-password.html':
      initForgotPasswordPage();
      break;
      
    case 'dashboard.html':
      initDashboard();
      break;
      
    case 'profile.html':
      initProfilePage();
      break;
      
    case 'consult.html':
    case 'medical.html':
    case 'astro-consult.html':
    case 'finance-consult.html':
      initConsultationPage();
      break;
      
    case 'community.html':
      initCommunityPage();
      break;
      
    case 'community-post.html':
      initCommunityPostPage();
      break;
      
    case 'index.html':
    case '':
      initHomePage();
      break;
      
    default:
      initPublicPage();
  }
  
  // Setup global navigation
  setupGlobalNavigation();
};

/**
 * Initialize home page
 */
const initHomePage = () => {
  // Check if user is logged in and update nav
  updateNavigationForAuthState();
  
  // Setup CTA buttons
  const ctaButtons = document.querySelectorAll('.hero-ctas a, .card a');
  ctaButtons.forEach(btn => {
    if (btn.href.includes('login.html') || btn.href.includes('register.html')) {
      btn.addEventListener('click', (e) => {
        if (!isUserLoggedIn()) {
          // Allow default navigation
          return;
        }
        // If already logged in, redirect to dashboard instead
        if (btn.href.includes('login.html')) {
          e.preventDefault();
          redirect('dashboard.html');
        }
      });
    }
  });
};

/**
 * Initialize public pages (about, contact, etc)
 */
const initPublicPage = () => {
  updateNavigationForAuthState();
  
  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const formData = getFormData(contactForm);
      
      // Basic validation
      if (!formData.name || !formData.email || !formData.message) {
        showError('Please fill in all fields');
        return;
      }
      
      if (!isValidEmail(formData.email)) {
        showError('Please enter a valid email');
        return;
      }
      
      // Save contact message
      const messages = getFromStorage('contactMessages') || [];
      messages.push({
        ...formData,
        id: generateId(),
        createdAt: Date.now()
      });
      saveToStorage('contactMessages', messages);
      
      showSuccess('Thank you for contacting us. We will respond soon.');
      contactForm.reset();
    });
  }
};

// ============================================
// LOGIN PAGE INITIALIZATION
// ============================================

/**
 * Initialize login page
 */
const initLoginPage = () => {
  const form = document.getElementById('login-form');
  if (!form) return;
  
  // Check if already logged in
  if (isUserLoggedIn()) {
    redirect('dashboard.html');
    return;
  }
  
  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    
    // Validate inputs
    const validation = validateLoginForm(formData.user, formData.password);
    if (!validation.isValid) {
      displayFormErrors(form, validation.errors);
      return;
    }
    
    clearFormErrors(form);
    
    // Attempt login
    const result = loginUser(formData.user, formData.password);
    
    if (result.success) {
      showSuccess('Login successful! Redirecting...');
      
      setTimeout(() => {
        // Check for redirect parameter
        const params = new URLSearchParams(window.location.search);
        const redirect_page = params.get('redirect');
        
        redirect(redirect_page || 'dashboard.html');
      }, 1000);
    } else {
      displayFormErrors(form, result.errors || {});
      showError(result.message);
    }
  });
  
  // Clear errors on input
  const inputs = form.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      clearFieldError(input);
    });
  });
  
  // "Remember me" checkbox
  const rememberCheckbox = form.querySelector('input[name="remember"]');
  if (rememberCheckbox) {
    rememberCheckbox.addEventListener('change', (e) => {
      saveToStorage('rememberMe', e.target.checked);
    });
  }
};

// ============================================
// REGISTRATION PAGE INITIALIZATION
// ============================================

/**
 * Initialize register page
 */
const initRegisterPage = () => {
  const form = document.getElementById('register-form');
  if (!form) return;
  
  // Check if already logged in
  if (isUserLoggedIn()) {
    redirect('dashboard.html');
    return;
  }
  
  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    
    // Validate inputs
    const validation = validateRegistrationForm(
      formData.name,
      formData.email,
      formData.password,
      formData.confirm,
      formData.phone
    );
    
    if (!validation.isValid) {
      displayFormErrors(form, validation.errors);
      return;
    }
    
    clearFormErrors(form);
    
    // Attempt registration
    const result = registerUser(
      formData.name,
      formData.email,
      formData.password,
      formData.confirm,
      formData.phone
    );
    
    if (result.success) {
      showSuccess(result.message);
      
      setTimeout(() => {
        redirect('login.html');
      }, 1500);
    } else {
      displayFormErrors(form, result.errors || {});
      showError(result.message);
    }
  });
  
  // Clear errors on input
  const inputs = form.querySelectorAll('input, textarea');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      clearFieldError(input);
    });
  });
  
  // Password strength indicator
  const passwordInput = form.querySelector('input[name="password"]');
  const confirmInput = form.querySelector('input[name="confirm"]');
  
  if (passwordInput) {
    passwordInput.addEventListener('input', () => {
      const check = isValidPassword(passwordInput.value);
      if (check.isValid) {
        passwordInput.style.borderColor = '#4caf50';
      } else {
        passwordInput.style.borderColor = '#ff9800';
      }
    });
  }
  
  // Show password match feedback
  if (confirmInput) {
    confirmInput.addEventListener('input', () => {
      if (passwordInput.value && confirmInput.value) {
        if (passwordsMatch(passwordInput.value, confirmInput.value)) {
          confirmInput.style.borderColor = '#4caf50';
        } else {
          confirmInput.style.borderColor = '#f44336';
        }
      }
    });
  }
};

// ============================================
// FORGOT PASSWORD PAGE INITIALIZATION
// ============================================

/**
 * Initialize forgot password page
 */
const initForgotPasswordPage = () => {
  const form = document.getElementById('forgot-password-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    
    if (!formData.email || !isValidEmail(formData.email)) {
      showError('Please enter a valid email address');
      return;
    }
    
    // Request password reset
    const result = requestPasswordReset(formData.email);
    showSuccess(result.message);
    form.reset();
  });
};

// ============================================
// COMMUNITY PAGE INITIALIZATION
// ============================================

/**
 * Initialize community page
 */
const initCommunityPage = () => {
  updateNavigationForAuthState();
  
  // Display posts
  displayCommunityPosts();
  
  // Setup filter
  setupCommunityFilters();
  
  // Setup post creation
  setupPostCreation();
};

/**
 * Display community posts
 */
const displayCommunityPosts = () => {
  const grid = document.getElementById('community-grid');
  if (!grid) return;
  
  const category = new URLSearchParams(window.location.search).get('category') || 'all';
  const posts = getAllPosts(category === 'all' ? null : category);
  
  if (posts.length === 0) {
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No posts yet. Be the first to ask a question!</p>';
    return;
  }
  
  grid.innerHTML = posts.map(post => `
    <a href="community-post.html?id=${post.id}" class="query-card" data-id="${post.id}">
      <div class="card-inner">
        <div class="card-head">
          <h3 class="query-title">${post.title}</h3>
          <span class="badge badge-${post.category.toLowerCase()}">${post.category}</span>
        </div>
        <p class="query-preview">${post.description.substring(0, 100)}...</p>
        <div class="query-meta">
          <div class="rating" aria-hidden="true">${'★'.repeat(Math.round(post.rating))}</div>
          <div class="replies">${post.responses ? post.responses.length : 0} responses</div>
        </div>
      </div>
    </a>
  `).join('');
};

/**
 * Setup community filters
 */
const setupCommunityFilters = () => {
  const filterButtons = document.querySelectorAll('[data-filter]');
  
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const category = btn.dataset.filter;
      
      // Update URL
      const url = category === 'all' 
        ? 'community.html' 
        : `community.html?category=${category}`;
      
      redirect(url);
    });
  });
};

/**
 * Setup post creation
 */
const setupPostCreation = () => {
  const postBtn = document.getElementById('btn-post-query');
  
  if (postBtn) {
    postBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      if (!isUserLoggedIn()) {
        showInfo('Please log in to post a query');
        setTimeout(() => {
          redirect('login.html?redirect=community.html');
        }, 1000);
        return;
      }
      
      // Show post modal or form
      showPostCreationForm();
    });
  }
};

/**
 * Show post creation form
 */
const showPostCreationForm = () => {
  const modal = document.createElement('div');
  modal.id = 'post-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  `;
  
  modal.innerHTML = `
    <div class="dialog dialog-large" style="max-height: 90vh; overflow-y: auto;">
      <h2>Post Your Query</h2>
      <form id="quick-post-form" class="form-grid">
        <label>Title
          <input type="text" name="title" placeholder="Short summary of your query" required>
        </label>
        <label>Category
          <select name="category" required>
            <option value="">Select Category</option>
            <option value="Medical">Medical</option>
            <option value="Astrology">Astrology</option>
            <option value="Finance">Finance</option>
          </select>
        </label>
        <label class="full">Description
          <textarea name="description" placeholder="Provide details about your query..." rows="6" required></textarea>
        </label>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="cancel-post-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">Post Query</button>
        </div>
      </form>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Setup handlers
  const form = modal.querySelector('#quick-post-form');
  const cancelBtn = modal.querySelector('#cancel-post-btn');
  
  cancelBtn.addEventListener('click', () => {
    modal.remove();
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    const result = createPost(formData);
    
    if (result.success) {
      showSuccess(result.message);
      modal.remove();
      
      setTimeout(() => {
        location.reload();
      }, 1000);
    } else {
      displayFormErrors(form, result.errors || {});
      showError(result.message);
    }
  });
};

// ============================================
// COMMUNITY POST PAGE INITIALIZATION
// ============================================

/**
 * Initialize community post page
 */
const initCommunityPostPage = () => {
  updateNavigationForAuthState();
  
  // Support both URL param and localStorage-based navigation
  let postId = new URLSearchParams(window.location.search).get('id');
  if (!postId) {
    // try localStorage key used by some pages
    postId = getFromStorage('selectedPostId') || localStorage.getItem('selectedPostId');
  }

  console.log('Selected Post ID:', postId);

  if (!postId) {
    console.warn('No post id provided — redirecting to community list');
    redirect('community.html');
    return;
  }

  const posts = getFromStorage('communityPosts') || [];
  console.log('All Posts:', posts);

  const post = getPostById(postId);
  
  if (!post) {
    showError('Post not found');
    setTimeout(() => {
      redirect('community.html');
    }, 1000);
    return;
  }
  
  // Increment view count
  incrementPostViews(postId);

  // Clear any existing content on page to avoid duplicates/stale HTML
  const mainContainer = document.querySelector('main');
  if (mainContainer) {
    // Remove everything inside main - we'll re-render post + responses
    mainContainer.innerHTML = '';
  }

  // Display post
  displayPostDetail(post);

  // Display responses
  displayPostResponses(post);
  
  // Setup response form if logged in
  if (isUserLoggedIn()) {
    setupResponseForm(postId);
  } else {
    showLoginPrompt();
  }
};

/**
 * Display post detail
 * @param {object} post - Post object
 */
const displayPostDetail = (post) => {
  const container = document.querySelector('.post-detail') || document.querySelector('main');

  if (!container) return;

  // Clear any stale content in the container before rendering
  container.innerHTML = '';

  console.log('Post Found:', post);

  const html = `
    <section class="post-header">
      <div class="post-meta">
        <h1>${post.title}</h1>
        <div class="post-info">
          <span class="badge badge-${post.category.toLowerCase()}">${post.category}</span>
          <span class="muted">by ${post.userName} • ${formatDate(post.createdAt)}</span>
          <span class="muted">${post.views || 0} views</span>
        </div>
      </div>
      <div class="post-content">
        <p>${post.description}</p>
      </div>
    </section>
  `;
  
  container.insertAdjacentHTML('afterbegin', html);
};

/**
 * Display post responses
 * @param {object} post - Post object
 */
const displayPostResponses = (post) => {
  const container = document.querySelector('.responses') || document.querySelector('main');

  if (!container) return;

  // Clear any stale responses content before rendering
  container.innerHTML = '';

  const responses = post.responses || [];
  
  const html = `
    <section class="responses-section">
      <h2>${responses.length} Response${responses.length !== 1 ? 's' : ''}</h2>
      <div id="responses-list">
        ${responses.length === 0 
          ? '<p class="muted">No responses yet. Be the first to help!</p>'
          : responses.map(response => `
            <div class="response-card">
              <div class="response-header">
                <strong>${response.advisorName}</strong>
                <div class="response-meta">
                  <div class="rating">${'★'.repeat(response.rating)}</div>
                  <span class="muted">${formatDate(response.createdAt)}</span>
                  ${response.isHelpful ? '<span class="badge">Helpful</span>' : ''}
                </div>
              </div>
              <p>${response.responseText}</p>
              <div class="response-actions">
                <button class="mark-helpful-btn" data-post-id="${post.id}" data-response-id="${response.id}">
                  ${response.isHelpful ? '✓ Helpful' : 'Mark as Helpful'}
                </button>
              </div>
            </div>
          `).join('')
        }
      </div>
    </section>
  `;
  
  container.insertAdjacentHTML('beforeend', html);
  
  // Setup helpful buttons
  document.querySelectorAll('.mark-helpful-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      
      if (!isUserLoggedIn()) {
        showInfo('Please log in to mark responses');
        return;
      }
      
      const postId = btn.dataset.postId;
      const responseId = btn.dataset.responseId;
      
      const result = markResponseAsHelpful(postId, responseId);
      showSuccess(result.message);
      
      location.reload();
    });
  });
};

/**
 * Setup response form
 * @param {string} postId - Post ID
 */
const setupResponseForm = (postId) => {
  const form = document.getElementById('response-form') || createResponseForm();
  
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = getFormData(form);
    const result = addResponseToPost(postId, formData);
    
    if (result.success) {
      showSuccess(result.message);
      form.reset();
      
      setTimeout(() => {
        location.reload();
      }, 1000);
    } else {
      displayFormErrors(form, result.errors || {});
      showError(result.message);
    }
  });
};

/**
 * Create response form if it doesn't exist
 * @returns {HTMLElement|null}
 */
const createResponseForm = () => {
  const container = document.querySelector('main');
  if (!container) return null;
  
  const form = document.createElement('form');
  form.id = 'response-form';
  form.className = 'form-grid';
  form.innerHTML = `
    <h3>Share Your Response</h3>
    <label>Your Name (as Advisor)
      <input type="text" name="advisorName" required>
    </label>
    <label>Rating
      <select name="rating" required>
        <option value="">Select Rating</option>
        <option value="5">★★★★★ Excellent</option>
        <option value="4">★★★★☆ Good</option>
        <option value="3">★★★☆☆ Average</option>
        <option value="2">★★☆☆☆ Fair</option>
        <option value="1">★☆☆☆☆ Poor</option>
      </select>
    </label>
    <label class="full">Your Response
      <textarea name="response" rows="6" placeholder="Share your advice or answer..." required></textarea>
    </label>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">Post Response</button>
    </div>
  `;
  
  container.appendChild(form);
  return form;
};

/**
 * Show login prompt for non-logged-in users
 */
const showLoginPrompt = () => {
  const container = document.querySelector('main');
  if (!container) return;
  
  const prompt = document.createElement('div');
  prompt.className = 'login-prompt';
  prompt.style.cssText = `
    padding: 20px;
    text-align: center;
    background: #f5f5f5;
    border-radius: 4px;
    margin: 20px 0;
  `;
  
  prompt.innerHTML = `
    <p>Please <a href="login.html">log in</a> to post a response or <a href="register.html">create an account</a>.</p>
  `;
  
  container.appendChild(prompt);
};

// ============================================
// GLOBAL NAVIGATION SETUP
// ============================================

/**
 * Setup global navigation listeners
 */
const setupGlobalNavigation = () => {
  // Update auth nav state
  updateNavigationForAuthState();
  
  // Setup logout buttons
  setupLogoutButtons();
};

/**
 * Update navigation based on auth state
 */
const updateNavigationForAuthState = () => {
  const user = getCurrentUser();
  const mainNav = document.querySelector('.main-nav');
  
  if (!mainNav) return;
  
  // Check for existing auth buttons
  const loginLink = mainNav.querySelector('a[href="login.html"]');
  const logoutBtn = mainNav.querySelector('#logout-btn');
  
  if (user) {
    // User is logged in
    if (loginLink) {
      loginLink.style.display = 'none';
    }
    
    // Add logout if it doesn't exist
    if (!logoutBtn) {
      const logoutContainer = document.createElement('div');
      logoutContainer.style.cssText = 'display: flex; gap: 10px;';
      logoutContainer.innerHTML = `
        <a href="profile.html" class="nav-cta">Profile</a>
        <button id="logout-btn" class="nav-cta alt" style="border: none; background: none; cursor: pointer; font-family: inherit; font-size: inherit;">Logout</button>
      `;
      mainNav.appendChild(logoutContainer);
    }
  } else {
    // User is not logged in
    if (loginLink) {
      loginLink.style.display = '';
    }
    if (logoutBtn) {
      logoutBtn.parentElement.remove();
    }
  }
};

/**
 * Setup logout buttons globally
 */
const setupLogoutButtons = () => {
  const logoutBtn = document.getElementById('logout-btn');
  
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('Logout clicked (global nav)');
      // Delegate full logout behavior to logoutUser which handles clearing storage and redirect
      logoutUser('login.html');
    });
  }
};

// ============================================
// DOCUMENT READY
// ============================================

/**
 * Initialize when DOM is ready
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage);
} else {
  initPage();
}
