// consultation.js
// Autofill consultation forms from localStorage currentUser
// Protect consultation pages when user is not logged in

(function(){
  const init = () => {
    // Require login; this will redirect to login.html if not logged in
    if (typeof requireLogin === 'function') {
      if (!requireLogin()) return;
    } else {
      if (typeof isUserLoggedIn === 'function') {
        if (!isUserLoggedIn()) {
          redirect('login.html');
          return;
        }
      }
    }

    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    console.log('User loaded:', user);

    if (!user) return;

    // Candidate selectors for name, email, phone fields
    const nameSelectors = ['input[name="name"]', 'input[name="full_name"]', 'input[id="name"]'];
    const emailSelectors = ['input[type="email"]', 'input[name="email"]'];
    const phoneSelectors = ['input[type="tel"]', 'input[name="phone"]', 'input[name="mobile"]'];

    // Fill matches
    nameSelectors.forEach(sel => {
      const el = document.querySelector(sel);
      if (el && !el.value) el.value = user.name || '';
    });

    emailSelectors.forEach(sel => {
      const el = document.querySelector(sel);
      if (el && !el.value) el.value = user.email || '';
    });

    phoneSelectors.forEach(sel => {
      const el = document.querySelector(sel);
      if (el && !el.value) el.value = user.phone || '';
    });

    console.log('Autofill completed');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
