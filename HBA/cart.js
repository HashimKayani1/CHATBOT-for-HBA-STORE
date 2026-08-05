// Cart functionality

// Initialize empty cart (load from localStorage if exists)
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

// Update cart count in navigation
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.badge').forEach(badge => {
    badge.textContent = `Cart (${count})`;
  });
}

// Render cart items
function renderCart() {
  const cartList = document.getElementById('cartList');
  
  if (cart.length === 0) {
    cartList.innerHTML = `
      <div style="text-align:center;padding:40px;color:var(--muted)">
        <h3>Your cart is empty</h3>
        <p>Add some items to get started!</p>
        <a href="products.html" class="btn" style="margin-top:16px;display:inline-block">Shop Now</a>
      </div>
    `;
    document.getElementById('cartSummary').style.display = 'none';
    return;
  }
  
  document.getElementById('cartSummary').style.display = 'block';
  
  cartList.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}">
      <div style="flex:1;position:relative;z-index:2">
        <strong>${item.name}</strong>
        <div class="small">Size: ${item.size} • Color: ${item.color}</div>
        <div class="small">$${item.price}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;position:relative;z-index:2">
        <div class="qty">
          <button class="btn ghost qty-minus" data-id="${item.id}">-</button>
          <div style="padding:6px 12px;border-radius:8px;border:2px solid #eee;min-width:40px;text-align:center;font-weight:700">${item.quantity}</div>
          <button class="btn ghost qty-plus" data-id="${item.id}">+</button>
        </div>
        <button class="small remove-item" data-id="${item.id}" style="cursor:pointer;color:var(--accent);font-weight:600">Remove</button>
      </div>
    </div>
  `).join('');
  
  updateCartSummary();
  attachCartEventListeners();
}

// Update cart summary
function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = cart.length > 0 ? 6 : 0;
  const total = subtotal + shipping;
  
  document.getElementById('subtotalAmount').textContent = `$${subtotal}`;
  document.getElementById('shippingAmount').textContent = `$${shipping}`;
  document.getElementById('totalAmount').textContent = `$${total}`;
}

// Attach event listeners to cart items
function attachCartEventListeners() {
  // Quantity decrease
  document.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      const item = cart.find(i => i.id === id);
      if (item && item.quantity > 1) {
        item.quantity--;
        saveCart();
        renderCart();
      }
    });
  });
  
  // Quantity increase
  document.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      const item = cart.find(i => i.id === id);
      if (item) {
        item.quantity++;
        saveCart();
        renderCart();
      }
    });
  });
  
  // Remove item
  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      cart = cart.filter(i => i.id !== id);
      saveCart();
      renderCart();
    });
  });
}

// Modal functionality
const checkoutModal = document.getElementById('checkoutModal');
const successModal = document.getElementById('successModal');
const checkoutBtn = document.getElementById('checkoutBtn');
const closeBtn = document.querySelector('.close');
const checkoutForm = document.getElementById('checkoutForm');

// Open checkout modal
checkoutBtn.addEventListener('click', () => {
  checkoutModal.style.display = 'flex';
  setTimeout(() => {
    checkoutModal.querySelector('.modal-content').style.opacity = '1';
    checkoutModal.querySelector('.modal-content').style.transform = 'translateY(0)';
  }, 10);
});

// Close modal
closeBtn.addEventListener('click', () => {
  closeModal(checkoutModal);
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
  if (e.target === checkoutModal) {
    closeModal(checkoutModal);
  }
  if (e.target === successModal) {
    closeModal(successModal);
  }
});

function closeModal(modal) {
  modal.querySelector('.modal-content').style.opacity = '0';
  modal.querySelector('.modal-content').style.transform = 'translateY(-20px)';
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

// Handle checkout form submission
checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  // Close checkout modal
  closeModal(checkoutModal);
  
  // Generate random order number
  const orderNumber = Math.floor(100000 + Math.random() * 900000);
  document.getElementById('orderNumber').textContent = orderNumber;
  
  // Show success modal with animation
  setTimeout(() => {
    successModal.style.display = 'flex';
    setTimeout(() => {
      successModal.querySelector('.modal-content').style.opacity = '1';
      successModal.querySelector('.modal-content').style.transform = 'scale(1)';
      
      // Animate checkmark
      const successIcon = document.querySelector('.success-icon');
      successIcon.style.transform = 'scale(1)';
    }, 10);
    
    // Clear cart
    cart = [];
    saveCart();
  }, 400);
});

// Initialize cart
renderCart();
updateCartCount();

