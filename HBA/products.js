// Products page filtering and sorting functionality

const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const productsGrid = document.getElementById('productsGrid');
const allCards = Array.from(productsGrid.querySelectorAll('.card'));

// Get cart from localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Update cart count
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.badge').forEach(badge => {
    badge.textContent = `Cart (${count})`;
  });
}

// Add to cart function
function addToCart(productData) {
  const existingItem = cart.find(item => item.id === productData.id);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...productData,
      quantity: 1,
      size: '9',
      color: 'Black'
    });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  
  // Show notification
  showNotification(`${productData.name} added to cart!`);
}

// Show notification
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 2000);
}

function filterAndSort() {
  const selectedCategory = categoryFilter.value;
  const selectedSort = sortFilter.value;

  // Filter by category
  let filteredCards = allCards.filter(card => {
    if (selectedCategory === '') return true;
    return card.dataset.category === selectedCategory;
  });

  // Sort
  if (selectedSort === 'low') {
    filteredCards.sort((a, b) => parseInt(a.dataset.price) - parseInt(b.dataset.price));
  } else if (selectedSort === 'high') {
    filteredCards.sort((a, b) => parseInt(b.dataset.price) - parseInt(a.dataset.price));
  }

  // Update display
  productsGrid.innerHTML = '';
  filteredCards.forEach(card => {
    const newCard = card.cloneNode(true);
    productsGrid.appendChild(newCard);
  });
  
  // Reattach event listeners
  attachAddToCartListeners();
}

// Attach add to cart event listeners
function attachAddToCartListeners() {
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = e.target.closest('.card');
      const productData = {
        id: parseInt(card.dataset.id),
        name: card.dataset.name,
        price: parseInt(card.dataset.price),
        image: card.querySelector('img').src
      };
      addToCart(productData);
    });
  });
}

categoryFilter.addEventListener('change', filterAndSort);
sortFilter.addEventListener('change', filterAndSort);

// Initialize
updateCartCount();
attachAddToCartListeners();

