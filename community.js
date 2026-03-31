/**
 * community.js
 * Community posting and advisor response system
 * Purpose: Handle community posts, responses, and ranking
 */

// ============================================
// POST OBJECT STRUCTURE
// ============================================

/**
 * Post object structure:
 * {
 *   id: string (unique identifier)
 *   userId: string (author user ID)
 *   userName: string (author name)
 *   title: string (post title)
 *   description: string (post content)
 *   category: string ('Medical', 'Astrology', 'Finance')
 *   createdAt: number (timestamp)
 *   rating: number (average rating)
 *   views: number (view count)
 *   responses: array (of response objects)
 * }
 */

/**
 * Response object structure:
 * {
 *   id: string (unique identifier)
 *   advisorId: string (advisor user ID)
 *   advisorName: string (advisor name)
 *   responseText: string (response content)
 *   rating: number (1-5 stars)
 *   points: number (points awarded)
 *   isHelpful: boolean (marked as helpful)
 *   createdAt: number (timestamp)
 * }
 */

// ============================================
// POST MANAGEMENT FUNCTIONS
// ============================================

/**
 * Create and save a new post
 * @param {object} postData - Post data
 * @returns {object} - { success: boolean, post: object | null, message: string }
 */
const createPost = (postData) => {
  // Validate input
  const validation = validateCommunityPostForm(postData);
  if (!validation.isValid) {
    return {
      success: false,
      post: null,
      message: 'Please fix the errors below',
      errors: validation.errors
    };
  }
  
  // Get current user
  const user = getCurrentUser();
  if (!user) {
    return {
      success: false,
      post: null,
      message: 'You must be logged in to post'
    };
  }
  
  // Create post object
  const newPost = {
    id: generateId(),
    userId: user.id,
    userName: user.name,
    title: postData.title.trim(),
    description: postData.description.trim(),
    category: postData.category,
    createdAt: Date.now(),
    rating: 0,
    views: 0,
    responses: []
  };
  
  // Save to storage
  const posts = getFromStorage('communityPosts') || [];
  posts.push(newPost);
  saveToStorage('communityPosts', posts);
  
  return {
    success: true,
    post: newPost,
    message: 'Your post has been created successfully'
  };
};

/**
 * Get all posts
 * @param {string} category - Filter by category (optional)
 * @returns {array} - Array of posts
 */
const getAllPosts = (category = null) => {
  const posts = getFromStorage('communityPosts') || [];
  
  if (category && category !== 'all') {
    return posts.filter(p => p.category === category);
  }
  
  // Sort by most recent first
  return posts.sort((a, b) => b.createdAt - a.createdAt);
};

/**
 * Get a single post by ID
 * @param {string} postId - Post ID
 * @returns {object|null} - Post object or null
 */
const getPostById = (postId) => {
  const posts = getFromStorage('communityPosts') || [];
  return posts.find(p => p.id === postId) || null;
};

/**
 * Delete a post
 * @param {string} postId - Post ID
 * @returns {object} - { success: boolean, message: string }
 */
const deletePost = (postId) => {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, message: 'You must be logged in' };
  }
  
  const posts = getFromStorage('communityPosts') || [];
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return { success: false, message: 'Post not found' };
  }
  
  const post = posts[postIndex];
  if (post.userId !== user.id) {
    return { success: false, message: 'You can only delete your own posts' };
  }
  
  posts.splice(postIndex, 1);
  saveToStorage('communityPosts', posts);
  
  return { success: true, message: 'Post deleted successfully' };
};

/**
 * Update post rating
 * @param {string} postId - Post ID
 * @param {number} newRating - New rating value (1-5)
 * @returns {object} - { success: boolean, message: string }
 */
const updatePostRating = (postId, newRating) => {
  if (newRating < 1 || newRating > 5) {
    return { success: false, message: 'Rating must be between 1 and 5' };
  }
  
  const posts = getFromStorage('communityPosts') || [];
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return { success: false, message: 'Post not found' };
  }
  
  posts[postIndex].rating = newRating;
  saveToStorage('communityPosts', posts);
  
  return { success: true, message: 'Rating updated' };
};

/**
 * Increment post view count
 * @param {string} postId - Post ID
 */
const incrementPostViews = (postId) => {
  const posts = getFromStorage('communityPosts') || [];
  const post = posts.find(p => p.id === postId);
  
  if (post) {
    post.views = (post.views || 0) + 1;
    saveToStorage('communityPosts', posts);
  }
};

/**
 * Search posts by title or description
 * @param {string} query - Search query
 * @returns {array} - Array of matching posts
 */
const searchPosts = (query) => {
  const posts = getAllPosts();
  const lowerQuery = query.toLowerCase();
  
  return posts.filter(p =>
    p.title.toLowerCase().includes(lowerQuery) ||
    p.description.toLowerCase().includes(lowerQuery) ||
    p.userName.toLowerCase().includes(lowerQuery)
  );
};

// ============================================
// RESPONSE MANAGEMENT FUNCTIONS
// ============================================

/**
 * Add response to a post
 * @param {string} postId - Post ID
 * @param {object} responseData - Response data
 * @returns {object} - { success: boolean, response: object | null, message: string }
 */
const addResponseToPost = (postId, responseData) => {
  // Validate input
  const validation = validateAdvisorResponseForm(responseData);
  if (!validation.isValid) {
    return {
      success: false,
      response: null,
      message: 'Please fix the errors below',
      errors: validation.errors
    };
  }
  
  // Get current user
  const user = getCurrentUser();
  if (!user) {
    return {
      success: false,
      response: null,
      message: 'You must be logged in to respond'
    };
  }
  
  // Get post
  const posts = getFromStorage('communityPosts') || [];
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return {
      success: false,
      response: null,
      message: 'Post not found'
    };
  }
  
  // Create response object
  const newResponse = {
    id: generateId(),
    advisorId: user.id,
    advisorName: responseData.advisorName || user.name,
    responseText: responseData.response.trim(),
    rating: parseInt(responseData.rating),
    points: 10, // Default points per response
    isHelpful: false,
    createdAt: Date.now()
  };
  
  // Add to post
  if (!posts[postIndex].responses) {
    posts[postIndex].responses = [];
  }
  posts[postIndex].responses.push(newResponse);
  saveToStorage('communityPosts', posts);
  
  // Update advisor points
  updateUserPoints(user.id, newResponse.points);
  
  return {
    success: true,
    response: newResponse,
    message: 'Your response has been posted and you earned points'
  };
};

/**
 * Mark response as helpful
 * @param {string} postId - Post ID
 * @param {string} responseId - Response ID
 * @returns {object} - { success: boolean, message: string }
 */
const markResponseAsHelpful = (postId, responseId) => {
  const posts = getFromStorage('communityPosts') || [];
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return { success: false, message: 'Post not found' };
  }
  
  const responseIndex = posts[postIndex].responses.findIndex(r => r.id === responseId);
  
  if (responseIndex === -1) {
    return { success: false, message: 'Response not found' };
  }
  
  const response = posts[postIndex].responses[responseIndex];
  const wasHelpful = response.isHelpful;
  
  response.isHelpful = !wasHelpful;
  
  // Award or remove bonus points
  const bonusPoints = wasHelpful ? -5 : 5;
  updateUserPoints(response.advisorId, bonusPoints);
  response.points += bonusPoints;
  
  saveToStorage('communityPosts', posts);
  
  return {
    success: true,
    message: wasHelpful ? 'Marked as not helpful' : 'Marked as helpful'
  };
};

/**
 * Delete response
 * @param {string} postId - Post ID
 * @param {string} responseId - Response ID
 * @returns {object} - { success: boolean, message: string }
 */
const deleteResponse = (postId, responseId) => {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, message: 'You must be logged in' };
  }
  
  const posts = getFromStorage('communityPosts') || [];
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return { success: false, message: 'Post not found' };
  }
  
  const responseIndex = posts[postIndex].responses.findIndex(r => r.id === responseId);
  
  if (responseIndex === -1) {
    return { success: false, message: 'Response not found' };
  }
  
  const response = posts[postIndex].responses[responseIndex];
  if (response.advisorId !== user.id) {
    return { success: false, message: 'You can only delete your own responses' };
  }
  
  // Remove points when deleting
  updateUserPoints(response.advisorId, -response.points);
  
  posts[postIndex].responses.splice(responseIndex, 1);
  saveToStorage('communityPosts', posts);
  
  return { success: true, message: 'Response deleted' };
};

/**
 * Get responses for a post
 * @param {string} postId - Post ID
 * @param {string} sortBy - Sort method ('recent', 'helpful', 'rating')
 * @returns {array} - Array of responses
 */
const getPostResponses = (postId, sortBy = 'recent') => {
  const post = getPostById(postId);
  
  if (!post || !post.responses) {
    return [];
  }
  
  let responses = [...post.responses];
  
  switch (sortBy) {
    case 'helpful':
      responses.sort((a, b) => (b.isHelpful ? 1 : 0) - (a.isHelpful ? 1 : 0));
      break;
    case 'rating':
      responses.sort((a, b) => b.rating - a.rating);
      break;
    case 'recent':
    default:
      responses.sort((a, b) => b.createdAt - a.createdAt);
  }
  
  return responses;
};

// ============================================
// RANKING AND STATS FUNCTIONS
// ============================================

/**
 * Get advisor stats
 * @param {string} advisorId - Advisor ID
 * @returns {object} - Advisor stats
 */
const getAdvisorStats = (advisorId) => {
  const posts = getFromStorage('communityPosts') || [];
  const users = getFromStorage('users') || [];
  
  const advisor = users.find(u => u.id === advisorId);
  if (!advisor) {
    return null;
  }
  
  // Count responses
  let totalResponses = 0;
  let helpfulResponses = 0;
  let totalRating = 0;
  let ratingCount = 0;
  
  posts.forEach(post => {
    post.responses.forEach(response => {
      if (response.advisorId === advisorId) {
        totalResponses++;
        if (response.isHelpful) {
          helpfulResponses++;
        }
        if (response.rating) {
          totalRating += response.rating;
          ratingCount++;
        }
      }
    });
  });
  
  const avgRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : 0;
  
  return {
    advisorId,
    advisorName: advisor.name,
    totalResponses,
    helpfulResponses,
    helpfulPercentage: totalResponses > 0 ? Math.round((helpfulResponses / totalResponses) * 100) : 0,
    averageRating: parseFloat(avgRating),
    points: advisor.points || 0,
    rank: getAdvisorRankLevel(advisor.points || 0),
    joinedAt: advisor.createdAt
  };
};

/**
 * Get top advisors
 * @param {string} specialty - Specialty filter (optional)
 * @param {number} limit - Number of results (default 10)
 * @returns {array} - Array of top advisors
 */
const getTopAdvisors = (specialty = null, limit = 10) => {
  const users = getFromStorage('users') || [];
  
  let advisors = users
    .filter(u => u.advisorType && u.points > 0)
    .map(u => ({
      ...u,
      rank: getAdvisorRankLevel(u.points || 0)
    }))
    .sort((a, b) => b.points - a.points);
  
  if (specialty) {
    advisors = advisors.filter(a => a.advisorType === specialty);
  }
  
  return advisors.slice(0, limit).filter(a => !a.password);
};

/**
 * Get leaderboard
 * @param {number} limit - Number of results (default 20)
 * @returns {array} - Top advisors leaderboard
 */
const getLeaderboard = (limit = 20) => {
  return getTopAdvisors(null, limit);
};
