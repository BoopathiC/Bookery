// js/script.js
// ====================
// GLOBAL DATA & HELPERS
// ====================

// Sample books data - Updated with covers, ratings, and slugs
const books = [
  { id: 1, title: "Atomic Habits", author: "James Clear", price: 12.99, slug: "atomic-habits", cover: "img/img1.jpg", rating: 4.8, reviews: "4.8k" },
  { id: 2, title: "Wings of Fire", author: "APJ Abdul Kalam", price: 9.99, slug: "wings-of-fire", cover: "img/img2.jpg", rating: 4.6, reviews: "3.2k" },
  { id: 3, title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", price: 14.99, slug: "rich-dad-poor-dad", cover: "img/img3.png", rating: 4.9, reviews: "5.1k" },
  { id: 4, title: "Harry Potter", author: "J.K. Rowling", price: 19.99, slug: "harry-potter", cover: "img/img4.jpg", rating: 4.9, reviews: "12.3k" },
  { id: 5, title: "House of Day, House of Night", author: "Olga Tokarczuk", price: 11.99, slug: "house-of-day", cover: "img/img5.jpg", rating: 4.4, reviews: "2.1k" },
  { id: 6, title: "The Alchemist", author: "Paulo Coelho", price: 13.99, slug: "the-alchemist", cover: "img/img6.jpg", rating: 4.8, reviews: "8.7k" },
  
  { id: 7, title: "Sapiens", author: "Yuval Noah Harari", price: 15.99, slug: "sapiens", cover: "img/img7.jpg", rating: 4.7, reviews: "6.5k" },
  { id: 8, title: "1984", author: "George Orwell", price: 10.99, slug: "1984", cover: "img/img8.jpg", rating: 4.7, reviews: "9.2k" },
  { id: 9, title: "The Psychology of Money", author: "Morgan Housel", price: 14.49, slug: "psychology-of-money", cover: "img/img9.jpg", rating: 4.6, reviews: "4.2k" },
  { id: 10, title: "Thinking, Fast and Slow", author: "Daniel Kahneman", price: 16.99, slug: "thinking-fast-slow", cover: "img/img10.jpg", rating: 4.5, reviews: "3.8k" },
 
];


// ====================
// SESSION MANAGEMENT (30s TIMEOUT)
// ====================

function getSession() {
  return {
    isLoggedIn: localStorage.getItem("isLoggedIn") === "true",
    loginTime: localStorage.getItem("loginTime"),
    userEmail: localStorage.getItem("userEmail")
  };
}

function setSession(email) {
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("userEmail", email);
  localStorage.setItem("loginTime", Date.now().toString());
}

function clearSession() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("loginTime");
  // Keep cart for demo
}

function checkSession() {
  const session = getSession();
  if (session.isLoggedIn && session.loginTime) {
    const timeDiff = Date.now() - parseInt(session.loginTime);
    if (timeDiff > 300099999990) { // 30 seconds
      clearSession();
      showLoginOverlay();
      return false;
    }
  }
  return session.isLoggedIn;
}

// ====================
// CART FUNCTIONS
// ====================

function getCart() {
  const cartData = localStorage.getItem('cart');
  return cartData ? JSON.parse(cartData) : [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    const cart = getCart();
    badge.textContent = cart.length || 0;
  }
}

// ====================
// UI FUNCTIONS
// ====================

function renderBooks() {
  const grid = document.getElementById('booksGrid');
  if (!grid) return;

  // Generate stars based on rating
  function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
   
    stars += '☆'.repeat(5 - fullStars - (hasHalf ? 1 : 0));
    return stars;
  }

  grid.innerHTML = books.map(book => `
    <div class="book-card premium-book-card" data-protect="true">
      <img src="${book.cover}" alt="${book.title}" class="book-cover">
      <div class="book-info">
        <h3>${book.title}</h3>
        <p class="book-author">${book.author}</p>
        <div class="book-rating">
          <span class="stars">${generateStars(book.rating)}</span>
          <span class="rating-count">(${book.reviews} reviews)</span>
        </div>
        <div class="book-price">$${book.price.toFixed(2)}</div>
        <div class="book-actions">
          <a href="reader.html?book=${book.slug}" class="btn btn-outline read-btn" data-protect="true">Read Now</a>
          <button class="btn btn-primary buy-btn" data-id="${book.id}">Buy</button>
        </div>
      </div>
    </div>
  `).join('');

  // Attach buy handlers
  grid.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = Number(this.dataset.id);
      addToCart(id);
    });
  });
}

function showLoginOverlay() {
  const overlay = document.getElementById('loginOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
  } else {
    window.location.href = 'login.html';
  }
}

function protectAction(e) {
  if (!checkSession()) {
    e.preventDefault();
    e.stopPropagation();
    showLoginOverlay();
    return false;
  }
}

function addToCart(bookId) {
  if (!checkSession()) {
    showLoginOverlay();
    return;
  }

  const cart = getCart();
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  const existing = cart.find(item => item.id === bookId);
  if (!existing) {
    cart.push({ ...book, quantity: 1 });
    saveCart(cart);
    updateCartBadge();
    alert(`${book.title} added to cart! (Buy successful)`);
  } else {
    alert('This book is already in your cart!');
  }
}

// ====================
// LOGIN FORM HANDLER
// ====================

function initLoginForm() {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      if (email.trim() === "" || password.trim() === "") {
        alert("Please enter email and password");
        return;
      }

      // Demo login - accepts any valid email/password
      setSession(email);
      alert('Login successful! You will be logged out after 30 seconds.');
      window.location.href = 'home.html';
    });
  }
}

// ====================
// REGISTER FORM HANDLER
// ====================

function initRegisterForm() {
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
      e.preventDefault();
      e.stopPropagation(); // Prevent data-protect trigger

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      // Required fields validation
      if (name === "" || email === "" || password === "" || confirmPassword === "") {
        alert("Please fill in all required fields.");
        return;
      }

      // Password match validation
      if (password !== confirmPassword) {
        alert("Passwords do not match. Please try again.");
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert("Please enter a valid email address.");
        return;
      }

      // Basic password strength (at least 6 characters)
      if (password.length < 6) {
        alert("Password must be at least 6 characters long.");
        return;
      }

      // Demo registration - save user data (in production, send to server)
      localStorage.setItem('userFullName', name);
      setSession(email);
      alert('Registration successful! You are now logged in. Session expires in 30 seconds.');
      window.location.href = 'home.html';
    });
  }
}

// ====================
// MAIN INITIALIZATION
// ====================

document.addEventListener('DOMContentLoaded', function() {
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Protect all protected elements via delegation (skip forms)
  document.addEventListener('click', function(e) {
    if (e.target.matches('[data-protect="true"], [data-protect="true"] *') && !e.target.closest('form')) {
      protectAction(e);
    }
  });

  // Account button handler
  const accountBtn = document.getElementById('accountBtn');
  if (accountBtn) {
    accountBtn.addEventListener('click', function(e) {
      e.preventDefault();
      if (checkSession()) {
        if (confirm('Logout?')) {
          clearSession();
          alert('Logged out successfully!');
          location.reload();
        }
      } else {
        window.location.href = 'login.html';
      }
    });
  }

  // Login overlay close
  const closeLogin = document.getElementById('closeLogin');
  if (closeLogin) {
    closeLogin.addEventListener('click', () => {
      document.getElementById('loginOverlay').style.display = 'none';
    });
  }

  // Page-specific initialization
  if (document.getElementById('booksGrid')) {
    // Home page - Render books if logged in
    if (checkSession()) {
      renderBooks();
    }
    updateCartBadge();
  } else if (document.getElementById('cartContent')) {
    // Cart page
    renderCart();
    updateCartBadge();
  }

  // Initialize forms
  initLoginForm();
  initRegisterForm();

  // Session monitoring
  setInterval(checkSession, 1000);

  // Update cart badge on load
  updateCartBadge();
});

// ====================
// PREMIUM PLAN HANDLER
// ====================

function subscribePlan(plan) {
  if (!checkSession()) {
    showLoginOverlay();
    return;
  }
  
  alert(`Premium ${plan} plan selected! Redirecting to payment... (Demo)`);
  // In production: redirect to Stripe/PayPal
}

// ====================
// CART PAGE FUNCTIONS
// ====================

function renderCart() {
  const container = document.getElementById('cartContent');
  if (!container) return;

  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add some books from the homepage to get started!</p>
        <a href="home.html" class="btn btn-primary">Browse Books</a>
      </div>
    `;
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  container.innerHTML = `
    <div class="cart-items">
      <h3>Cart Items (${cart.length})</h3>
      ${cart.map(item => `
        <div class="cart-item">
          <img src="${item.cover}" alt="${item.title}" class="cart-item-img">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-author">${item.author}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          </div>
          <button class="cart-item-remove" data-id="${item.id}" title="Remove">×</button>
        </div>
      `).join('')}
    </div>
    <div class="cart-summary">
      <h3 class="summary-title">Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div class="summary-row"><span>Tax (10%)</span><span>$${tax.toFixed(2)}</span></div>
      <div class="summary-total">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>
      <button class="btn btn-primary btn-full" id="checkoutBtn" data-protect="true">Proceed to Checkout</button>
    </div>
  `;

  // Attach remove handlers
  container.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      removeFromCart(id);
    });
  });

  // Checkout handler
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', checkout);
  }
}

function removeFromCart(bookId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== bookId);
  saveCart(cart);
  updateCartBadge();
  renderCart();
  alert('Item removed from cart!');
}

function checkout() {
  if (!checkSession()) {
    showLoginOverlay();
    return;
  }
  alert('Proceeding to checkout... (Demo - Payment gateway integration needed)');
  // In production: redirect to Stripe/PayPal
}