// Utility to fetch products and manage cart
let products = [];
let cart = [];

async function loadProducts() {
  // Use relative path with fetch to avoid CORS issues in local file protocol
  const res = await fetch('./data/products.json');
  products = await res.json();
  renderProducts();
}

function renderProducts(filteredProducts = null) {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '';
  const list = filteredProducts || products;
  list.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card animated-border relative bg-[#18181b] rounded-xl p-5 flex flex-col items-center text-center shadow-lg transform transition-transform duration-300 hover:scale-105 group overflow-hidden cursor-pointer';
    card.innerHTML = `
      <div class="relative w-28 h-28 mb-4">
        <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover rounded-lg bg-[#222] group-hover:opacity-80 transition duration-300" onerror="this.src='https://via.placeholder.com/112x112?text=No+Image'">
        <span class="absolute top-2 left-2 bg-gold-500 text-[#08080a] text-xs font-bold px-2 py-1 rounded shadow-lg opacity-90">${product.brand}</span>
      </div>
      <h4 class="font-bold text-lg mb-1">${product.name}</h4>
      <span class="text-gold-500 font-semibold mb-2 text-lg">₱${product.price.toLocaleString()}</span>
      <button class="add-to-cart px-4 py-2 rounded-md bg-gold-500 text-[#08080a] font-semibold mt-auto shadow hover:bg-gold-700 transition" data-id="${product.id}">Add to Cart</button>
    `;
    grid.appendChild(card);

    // Make card clickable to show product details
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('add-to-cart')) {
        showProductModal(product);
      }
    });
  });

  // Attach event listeners
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = Number(e.target.getAttribute('data-id'));
      addToCart(id);
    });
  });
}

function addToCart(productId) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.qty += 1;
  } else {
    const product = products.find(p => p.id === productId);
    cart.push({ ...product, qty: 1 });
  }
  updateCartCount();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  updateCartCount();
  renderCartModal();
}

function updateCartCount() {
  document.getElementById('cartCount').textContent = cart.reduce((sum, i) => sum + i.qty, 0);
}

// Modal elements
const cartModal = document.getElementById('cartModal');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const checkoutForm = document.getElementById('checkoutForm');
const buyNowBtn = document.getElementById('buyNowBtn');
const closeCartBtn = document.getElementById('closeCart');

function renderCartModal() {
  if (!cart.length) {
    cartItemsDiv.innerHTML = '<p class="text-gray-400">Your cart is empty.</p>';
    cartTotalSpan.textContent = '$0.00';
    buyNowBtn.disabled = true;
    buyNowBtn.classList.add('opacity-50', 'cursor-not-allowed');
    return;
  }
  buyNowBtn.disabled = false;
  buyNowBtn.classList.remove('opacity-50', 'cursor-not-allowed');
  cartItemsDiv.innerHTML = cart.map(item => `
    <div class="flex justify-between items-center mb-2 p-2 rounded hover:bg-white/5">
      <div>
        <span>${item.name}</span>
        <span class="text-xs text-gray-400">x${item.qty}</span>
      </div>
      <div class="flex items-center gap-4">
        <span class="text-gold-500">₱${(item.price * item.qty).toLocaleString()}</span>
        <button class="delete-from-cart text-red-500 hover:text-red-400 font-bold text-lg" data-id="${item.id}" title="Remove item">&times;</button>
      </div>
    </div>
  `).join('');
  cartTotalSpan.textContent = '₱' + cart.reduce((sum, i) => sum + i.price * i.qty, 0).toLocaleString();

  // Add event listeners for delete buttons
  attachDeleteListeners();
}

function showCartModal() {
  renderCartModal();
  cartModal.classList.remove('hidden');
}

function hideCartModal() {
  cartModal.classList.add('hidden');
  checkoutForm.reset();
  checkoutForm.classList.add('hidden');
  buyNowBtn.classList.remove('hidden');
}

buyNowBtn.addEventListener('click', () => {
  if (!cart.length) return;
  buyNowBtn.classList.add('hidden');
  checkoutForm.classList.remove('hidden');
});

checkoutForm.addEventListener('submit', function(e) {
  e.preventDefault();
  // Calculate total price
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  // Show success modal with custom message including total price
  const successModal = document.getElementById('successModal');
  const successMessage = document.getElementById('successMessage');
  successMessage.textContent = `thanks kupal for buying the product hintayin mo nalang dyan sa pisteng lugar niyo! Total: ₱${totalPrice.toLocaleString()}`;
  successModal.classList.remove('hidden');

  // Clear cart and update UI
  cart = [];
  updateCartCount();
  renderCartModal();
  checkoutForm.reset();
  checkoutForm.classList.add('hidden');
  buyNowBtn.classList.remove('hidden');
  hideCartModal();

  // Close success modal on OK button click
  const closeSuccessBtn = document.getElementById('closeSuccess');
  closeSuccessBtn.onclick = () => {
    successModal.classList.add('hidden');
  };
});

closeCartBtn.addEventListener('click', hideCartModal);
cartModal.addEventListener('click', e => {
  if (e.target === cartModal) hideCartModal();
});

// Product Modal elements
const productModal = document.getElementById('productModal');
const closeProductBtn = document.getElementById('closeProduct');
const addToCartFromModalBtn = document.getElementById('addToCartFromModal');

function showProductModal(product) {
  document.getElementById('productImage').src = product.image;
  document.getElementById('productImage').alt = product.name;
  document.getElementById('productName').textContent = product.name;
  document.getElementById('productBrand').textContent = product.brand;
  document.getElementById('productPrice').textContent = `₱${product.price.toLocaleString()}`;
  document.getElementById('productType').textContent = product.type;
  addToCartFromModalBtn.setAttribute('data-id', product.id);
  productModal.classList.remove('hidden');
}

function hideProductModal() {
  productModal.classList.add('hidden');
}

closeProductBtn.addEventListener('click', hideProductModal);
productModal.addEventListener('click', e => {
  if (e.target === productModal) hideProductModal();
});

addToCartFromModalBtn.addEventListener('click', e => {
  const id = Number(e.target.getAttribute('data-id'));
  addToCart(id);
  hideProductModal();
});

function attachDeleteListeners() {
  document.querySelectorAll('.delete-from-cart').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = Number(e.target.getAttribute('data-id'));
      removeFromCart(id);
    });
  });
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Update cart button event
document.getElementById('cartBtn').addEventListener('click', showCartModal);

// Load products on page load
loadProducts();

document.getElementById('brandFilter').addEventListener('change', filterProducts);
document.getElementById('typeFilter').addEventListener('change', filterProducts);

function filterProducts() {
  const brand = document.getElementById('brandFilter').value;
  const type = document.getElementById('typeFilter').value;
  let filtered = products;
  if (brand) filtered = filtered.filter(p => p.brand === brand);
  if (type) filtered = filtered.filter(p => p.type === type);
  renderProducts(filtered);
}

// Main JS logic here
