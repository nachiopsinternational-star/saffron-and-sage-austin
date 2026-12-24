// Saffron & Sage — Menu page logic
// Dishes, search, filter, sort, cart drawer, localStorage

const DISHES = [
  { id: 1, name: "Chicken Tikka Masala", category: "mains", price: 18.50, description: "Charred tandoori chicken simmered in a velvety tomato-butter sauce with warm spices.", veg: false, spicy: true, featured: true },
  { id: 2, name: "Paneer Tikka", category: "starters", price: 14.00, description: "Cubes of house-made paneer marinated in yogurt and spices, grilled in the tandoor.", veg: true, spicy: true, featured: true },
  { id: 3, name: "Lamb Biryani", category: "mains", price: 22.00, description: "Fragrant basmati rice layered with slow-cooked lamb, saffron, and whole spices.", veg: false, spicy: true, featured: true },
  { id: 4, name: "Dal Makhani", category: "mains", price: 16.00, description: "Black lentils slow-simmered overnight with butter, cream, and a hint of smoked tomato.", veg: true, spicy: false, featured: true },
  { id: 5, name: "Garlic Naan", category: "breads", price: 5.50, description: "Hand-stretched leavened bread brushed with garlic butter and fresh coriander.", veg: true, spicy: false, featured: false },
  { id: 6, name: "Butter Chicken", category: "mains", price: 19.00, description: "Tandoori chicken in a rich, creamy tomato sauce with a touch of honey and kasuri methi.", veg: false, spicy: false, featured: true },
  { id: 7, name: "Samosa (2 pc)", category: "starters", price: 8.00, description: "Crispy pastry pockets filled with spiced potatoes and peas, served with tamarind chutney.", veg: true, spicy: false, featured: false },
  { id: 8, name: "Chana Masala", category: "mains", price: 15.00, description: "Chickpeas cooked in a tangy tomato-onion gravy with cumin, coriander, and a squeeze of lime.", veg: true, spicy: true, featured: false },
  { id: 9, name: "Mushroom Biryani", category: "mains", price: 19.50, description: "A vegetarian take on the classic: basmati rice with sautéed mushrooms, saffron, and fried onions.", veg: true, spicy: false, featured: false },
  { id: 10, name: "Tandoori Roti", category: "breads", price: 4.50, description: "Whole-wheat flatbread baked in the clay oven, soft and slightly charred.", veg: true, spicy: false, featured: false },
  { id: 11, name: "Gulab Jamun (3 pc)", category: "desserts", price: 9.00, description: "Warm milk dumplings soaked in rose-cardamom syrup, served with a scoop of vanilla ice cream.", veg: true, spicy: false, featured: true },
  { id: 12, name: "Kheer", category: "desserts", price: 8.50, description: "Creamy rice pudding slow-cooked with cardamom, topped with pistachios and edible rose petals.", veg: true, spicy: false, featured: false }
];

const CATEGORY_LABELS = {
  starters: "Starters",
  mains: "Mains",
  breads: "Breads",
  desserts: "Desserts"
};

// --- State ---
let cart = JSON.parse(localStorage.getItem("saffron-sage-cart") || "[]");
let searchTerm = "";
let categoryFilter = "all";
let sortMode = "featured";

// --- DOM refs ---
const dishGrid = document.getElementById("dish-grid");
const menuSearch = document.getElementById("menu-search");
const menuCategory = document.getElementById("menu-category");
const menuSort = document.getElementById("menu-sort");
const menuCount = document.getElementById("menu-count");
const menuEmpty = document.getElementById("menu-empty");
const menuClear = document.getElementById("menu-clear");

const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartClose = document.getElementById("cart-close");
const cartBody = document.getElementById("cart-body");
const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const cartTotal = document.getElementById("cart-total");
const cartCheckout = document.getElementById("cart-checkout");
const cartClear = document.getElementById("cart-clear");
const toast = document.getElementById("toast");

// --- Helpers ---
function saveCart() {
  localStorage.setItem("saffron-sage-cart", JSON.stringify(cart));
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toast.hidden = true; }, 2500);
}

function openCart() {
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  cartClose.focus();
}

function closeCart() {
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.style.overflow = "";
}

function addToCart(id) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty += 1;
  } else {
    const dish = DISHES.find(d => d.id === id);
    cart.push({ id, name: dish.name, price: dish.price, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast("Added to order");
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  showToast("Order cleared");
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

// --- Render ---
function renderDishes() {
  let filtered = DISHES.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm) || d.description.toLowerCase().includes(searchTerm);
    const matchesCategory = categoryFilter === "all" || d.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (sortMode === "price-asc") filtered.sort((a, b) => a.price - b.price);
  else if (sortMode === "price-desc") filtered.sort((a, b) => b.price - a.price);
  else if (sortMode === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));
  else filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  menuCount.textContent = `${filtered.length} dish${filtered.length !== 1 ? "es" : ""}`;
  menuEmpty.hidden = filtered.length > 0;
  dishGrid.innerHTML = "";

  filtered.forEach(dish => {
    const tags = [];
    if (dish.veg) tags.push('<span class="tag tag-veg">Veg</span>');
    if (dish.spicy) tags.push('<span class="tag tag-spicy">Spicy</span>');

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-media" style="background:linear-gradient(135deg,${dish.veg ? '#16a34a,#65a30d' : '#c2410c,#f59e0b'})">${CATEGORY_LABELS[dish.category]}</div>
      <div class="card-body">
        <div class="card-tags">${tags.join("")}</div>
        <h3>${dish.name}</h3>
        <p>${dish.description}</p>
        <div class="card-foot">
          <span class="price">$${dish.price.toFixed(2)}</span>
          <button class="btn btn-primary btn-sm" data-add="${dish.id}" aria-label="Add ${dish.name} to order">Add</button>
        </div>
      </div>
    `;
    dishGrid.appendChild(card);
  });

  dishGrid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => addToCart(parseInt(btn.dataset.add, 10)));
  });
}

function renderCart() {
  cartEmpty.hidden = cart.length > 0;
  cartList.innerHTML = "";
  cart.forEach(item => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
      </div>
      <div class="cart-item-controls">
        <button class="icon-btn" data-dec="${item.id}" aria-label="Decrease quantity">−</button>
        <span class="cart-item-qty">${item.qty}</span>
        <button class="icon-btn" data-inc="${item.id}" aria-label="Increase quantity">+</button>
        <button class="icon-btn" data-remove="${item.id}" aria-label="Remove ${item.name}">&times;</button>
      </div>
    `;
    cartList.appendChild(li);
  });

  cartList.querySelectorAll("[data-inc]").forEach(btn => {
    btn.addEventListener("click", () => changeQty(parseInt(btn.dataset.inc, 10), 1));
  });
  cartList.querySelectorAll("[data-dec]").forEach(btn => {
    btn.addEventListener("click", () => changeQty(parseInt(btn.dataset.dec, 10), -1));
  });
  cartList.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => removeFromCart(parseInt(btn.dataset.remove, 10)));
  });

  const total = getCartTotal();
  cartTotal.textContent = `$${total.toFixed(2)}`;
  cartCheckout.disabled = cart.length === 0;
}

// --- Events ---
menuSearch.addEventListener("input", e => {
  searchTerm = e.target.value.toLowerCase().trim();
  renderDishes();
});

menuCategory.addEventListener("change", e => {
  categoryFilter = e.target.value;
  renderDishes();
});

menuSort.addEventListener("change", e => {
  sortMode = e.target.value;
  renderDishes();
});

menuClear.addEventListener("click", () => {
  searchTerm = "";
  categoryFilter = "all";
  sortMode = "featured";
  menuSearch.value = "";
  menuCategory.value = "all";
  menuSort.value = "featured";
  renderDishes();
});

cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !cartDrawer.getAttribute("aria-hidden") === "false") closeCart();
});

cartCheckout.addEventListener("click", () => {
  if (cart.length === 0) return;
  showToast("Order placed! We'll confirm by email.");
  clearCart();
  closeCart();
});

cartClear.addEventListener("click", clearCart);

// Floating cart button (add to header via layout.js or inline)
const cartBtn = document.createElement("button");
cartBtn.className = "btn btn-accent btn-sm";
cartBtn.textContent = "Order (0)";
cartBtn.setAttribute("aria-label", "Open order drawer");
cartBtn.addEventListener("click", openCart);
const navActions = document.querySelector(".nav-actions");
if (navActions) navActions.appendChild(cartBtn);
else {
  const header = document.getElementById("site-header");
  if (header) {
    const actions = document.createElement("div");
    actions.className = "nav-actions";
    actions.appendChild(cartBtn);
    header.appendChild(actions);
  }
}

function updateCartBtn() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  cartBtn.textContent = `Order (${count})`;
}

// Wrap renderCart to also update button
const _origRenderCart = renderCart;
renderCart = function() {
  _origRenderCart();
  updateCartBtn();
};

// --- Init ---
renderDishes();
renderCart();
updateCartBtn();
