// --- 1. Selectors ---
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const applyFiltersBtn = document.getElementById("applyFiltersBtn");

const sortButtons = document.querySelectorAll("[data-sort]");

const cartItems = document.getElementById("cartItems");
const totalQty = document.getElementById("totalQty");
const totalPrice = document.getElementById("totalPrice");

const productGrid = document.getElementById("productGrid");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const numericPagination = document.getElementById("numericPagination");

const productModal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalProductImage = document.getElementById("modalProductImage");
const modalProductName = document.getElementById("modalProductName");
const modalProductCategory = document.getElementById("modalProductCategory");
const modalProductRate = document.getElementById("modalProductRate");
const modalProductPrice = document.getElementById("modalProductPrice");
const modalProductDescription = document.getElementById(
  "modalProductDescription"
);
const modalQuantity = document.getElementById("modalQuantity");
const modalAddToCartBtn = document.getElementById("modalAddToCartBtn");

// --- 2. State ---
let allProducts = [];
let cart = [];
let currentPage = 0;
const limit = 10;
let sortField = null;
let sortAsc = true;
let currentModalProductId = null;

// --- 3. Filter & Sort Helper ---
const getActiveProducts = () => {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const minPrice = minPriceInput.value === "" ? 0 : Number(minPriceInput.value);
  const maxPrice =
    maxPriceInput.value === "" ? Infinity : Number(maxPriceInput.value);

  const filtered = allProducts.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(searchTerm);
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchesMin = product.price >= minPrice;
    const matchesMax = product.price <= maxPrice;
    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  if (sortField) {
    filtered.sort((a, b) => {
      if (sortField === "price") {
        return sortAsc ? a.price - b.price : b.price - a.price;
      }
      if (sortField === "rate") {
        return sortAsc
          ? a.rating.rate - b.rating.rate
          : b.rating.rate - a.rating.rate;
      }
      if (sortField === "name") {
        return sortAsc
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      }
      return 0;
    });
  }

  return filtered;
};

// --- 4. Render Functions ---
const renderCategories = () => {
  const categories = [...new Set(allProducts.map((p) => p.category))];
  categoryFilter.innerHTML = `<option value="all">All Categories</option>`;
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    categoryFilter.appendChild(option);
  });
};

const renderProducts = (products) => {
  productGrid.innerHTML = "";

  if (products.length === 0) {
    productGrid.innerHTML = `<p class="empty-msg" style="grid-column: 1 / -1;">No products found.</p>`;
    return;
  }

  products.forEach((product) => {
    productGrid.innerHTML += `
      <div class="product-card" data-product-id="${product.id}" role="button" tabindex="0">
        <img src="${product.image}" alt="${product.title}" />
        <h3>${product.title}</h3>
        <p>Category: ${product.category}</p>
        <p>Rate: ${product.rating.rate}</p>
        <p>Price: $${Number(product.price).toFixed(2)}</p>
        <button class="add-to-cart-btn" type="button">Add to Cart</button>
      </div>
    `;
  });
};

const renderPagination = (totalItems) => {
  numericPagination.innerHTML = "";
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  prevPageBtn.disabled = currentPage === 0;
  nextPageBtn.disabled = currentPage >= totalPages - 1;

  for (let index = 0; index < totalPages; index++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `page-btn ${index === currentPage ? "active" : ""}`;
    btn.dataset.page = index;
    btn.textContent = index + 1;
    btn.addEventListener("click", () => navigateToPage(index));
    numericPagination.appendChild(btn);
  }
};

const navigateToPage = (pageNumber) => {
  const activeProducts = getActiveProducts();
  const totalPages = Math.max(1, Math.ceil(activeProducts.length / limit));

  currentPage = Math.max(0, Math.min(pageNumber, totalPages - 1));
  const start = currentPage * limit;
  const pageItems = activeProducts.slice(start, start + limit);

  renderProducts(pageItems);
  renderPagination(activeProducts.length);
};

// --- 5. Cart Functions ---
const renderCart = () => {
  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty-msg">Your cart is empty.</p>`;
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <span class="item-name">${item.name}</span>
          <button class="remove-btn" type="button" data-remove-id="${item.id}">Remove</button>
          <span class="item-price">Price: $${Number(item.price).toFixed(2)}</span>
          <span class="item-qty">Qty: ${item.quantity}</span>
        </div>
      `
      )
      .join("");
  }

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  totalQty.textContent = totalQuantity;
  totalPrice.textContent = `$${totalAmount.toFixed(2)}`;
};

const addToCart = (productId, qty = 1) => {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.title,
      price: product.price,
      quantity: qty,
    });
  }

  renderCart();
};

const removeFromCart = (productId) => {
  cart = cart.filter((item) => item.id !== productId);
  renderCart();
};

// --- 6. Modal Functions ---
const openProductModal = (product) => {
  currentModalProductId = product.id;
  modalProductImage.src = product.image;
  modalProductImage.alt = product.title;
  modalProductName.textContent = product.title;
  modalProductCategory.textContent = product.category;
  modalProductRate.textContent = product.rating.rate;
  modalProductPrice.textContent = `$${Number(product.price).toFixed(2)}`;
  modalProductDescription.textContent =
    product.description || "No description available.";
  modalQuantity.value = 1;
  productModal.hidden = false;
};

const closeProductModal = () => {
  productModal.hidden = true;
  currentModalProductId = null;
};

// --- 7. Event Listeners ---
applyFiltersBtn.addEventListener("click", () => {
  navigateToPage(0);
});

categoryFilter.addEventListener("change", () => {
  navigateToPage(0);
});

sortButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const field = btn.dataset.sort;
    if (sortField === field) {
      sortAsc = !sortAsc;
    } else {
      sortField = field;
      sortAsc = true;
    }

    sortButtons.forEach((b) => {
      b.classList.remove("active");
      const label = b.dataset.sort.charAt(0).toUpperCase() + b.dataset.sort.slice(1);
      b.textContent = label;
    });

    btn.classList.add("active");
    const activeLabel = field.charAt(0).toUpperCase() + field.slice(1);
    btn.textContent = `${activeLabel} ${sortAsc ? "↑" : "↓"}`;

    navigateToPage(0);
  });
});

prevPageBtn.addEventListener("click", () => {
  if (currentPage > 0) {
    navigateToPage(currentPage - 1);
  }
});

nextPageBtn.addEventListener("click", () => {
  const activeProducts = getActiveProducts();
  const totalPages = Math.ceil(activeProducts.length / limit);
  if (currentPage < totalPages - 1) {
    navigateToPage(currentPage + 1);
  }
});

// Event delegation for both "Add to Cart" and opening the modal
productGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".product-card");
  if (!card) return;

  const productId = Number(card.dataset.productId);

  if (e.target.closest(".add-to-cart-btn")) {
    addToCart(productId, 1);
    return;
  }

  const product = allProducts.find((p) => p.id === productId);
  if (product) {
    openProductModal(product);
  }
});

cartItems.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".remove-btn");
  if (!removeBtn) return;

  const productId = Number(removeBtn.dataset.removeId);
  removeFromCart(productId);
});

modalAddToCartBtn.addEventListener("click", () => {
  if (currentModalProductId === null) return;
  const qty = Math.max(1, Number(modalQuantity.value) || 1);
  addToCart(currentModalProductId, qty);
  closeProductModal();
});

closeModalBtn.addEventListener("click", closeProductModal);

productModal.addEventListener("click", (e) => {
  if (e.target === productModal) {
    closeProductModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !productModal.hidden) {
    closeProductModal();
  }
});

// --- 8. Fetch Initial Data ---
async function fetchProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    allProducts = await response.json();

    renderCategories();
    navigateToPage(0);
    renderCart();
  } catch (error) {
    console.error("Error fetching products:", error);
    productGrid.innerHTML = `<p class="empty-msg" style="grid-column: 1 / -1;">Failed to load products.</p>`;
  }
}

fetchProducts();
