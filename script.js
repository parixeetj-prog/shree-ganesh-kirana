// Demo WhatsApp Number (Client ke real number se replace karein)
const WHATSAPP_NUMBER = "919898308107";

// Product Data
const DEFAULT_PRODUCTS = [
  { id: 1, name: "Aashirvaad Chakki Atta", weight: "5 kg", price: 235, category: "Atta & Grains", emoji: "🌾" },
  { id: 2, name: "India Gate Basmati Rice", weight: "1 kg", price: 115, category: "Atta & Grains", emoji: "🍚" },
  { id: 3, name: "Premium Desi Toor Dal", weight: "1 kg", price: 160, category: "Atta & Grains", emoji: "🥣" },
  { id: 4, name: "Fortune Sunflower Oil", weight: "1 Litre", price: 145, category: "Cooking Oil", emoji: "🛢️" },
  { id: 5, name: "Amul Pure Cow Ghee", weight: "500 ml", price: 320, category: "Cooking Oil", emoji: "🧈" },
  { id: 6, name: "Kashmiri Red Chilli Powder", weight: "200 g", price: 95, category: "Spices", emoji: "🌶️" },
  { id: 7, name: "Everest Haldi Powder", weight: "200 g", price: 68, category: "Spices", emoji: "✨" },
  { id: 8, name: "Amul Taaza Milk", weight: "1 Litre", price: 66, category: "Dairy & Bread", emoji: "🥛" },
  { id: 9, name: "Fresh Sandwich Bread", weight: "1 Pack", price: 45, category: "Dairy & Bread", emoji: "🍞" },
  { id: 10, name: "Wagh Bakri Masala Tea", weight: "250 g", price: 130, category: "Snacks & Biscuits", emoji: "🍵" },
  { id: 11, name: "Parle-G Gold Biscuits", weight: "1 Pack", price: 30, category: "Snacks & Biscuits", emoji: "🍪" },
  { id: 12, name: "Surf Excel Easy Wash", weight: "1 kg", price: 148, category: "Cleaning Items", emoji: "🧼" },
  // Hero Combo Item
  { id: 101, name: "Monthly Family Ration Combo", weight: "5 Items Pack", price: 649, category: "Combo", emoji: "📦" }
];
// Saved items localStorage se load karein, warna default dikhayein
let PRODUCTS = JSON.parse(localStorage.getItem("kirana_products")) || [...DEFAULT_PRODUCTS];

function saveProducts() {
  localStorage.setItem("kirana_products", JSON.stringify(PRODUCTS));
}
let cart = {};
let activeCategory = "All";

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const categoryPills = document.getElementById("categoryPills");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

// Render Products
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = PRODUCTS.filter(item => {
    if (item.category === "Combo") return false;
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#64748b; padding:30px 0;">Is naam ka koi item nahi mila.</p>`;
    return;
  }

  productsGrid.innerHTML = filtered.map(item => {
    const qty = cart[item.id] || 0;
    return `
      <div class="product-card">
        <div class="prod-emoji">${item.emoji}</div>
        <div class="prod-cat">${item.category}</div>
        <div class="prod-name">${item.name}</div>
        <div class="prod-weight">Pack: ${item.weight}</div>
        <div class="prod-bottom">
          <div class="prod-price">₹${item.price}</div>
          ${qty === 0
            ? `<button class="add-btn" onclick="addToCart(${item.id})">+ Add</button>`
            : `<div class="qty-control">
                 <button onclick="updateQty(${item.id}, -1)">-</button>
                 <span>${qty}</span>
                 <button onclick="updateQty(${item.id}, 1)">+</button>
               </div>`
          }
        </div>
      </div>
    `;
  }).join("");
}

// Cart Functions
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  updateUI();
}

function updateQty(id, change) {
  if (!cart[id]) return;
  cart[id] += change;
  if (cart[id] <= 0) {
    delete cart[id];
  }
  updateUI();
}

function updateUI() {
  renderProducts();

  let totalItems = 0;
  let totalAmount = 0;
  const rows = [];

  for (const [id, qty] of Object.entries(cart)) {
    const product = PRODUCTS.find(p => p.id === Number(id));
    if (!product) continue;
    totalItems += qty;
    totalAmount += product.price * qty;

    rows.push(`
      <div class="cart-row">
        <div>
          <h4>${product.name}</h4>
          <p>${product.weight} • ₹${product.price} × ${qty} = <strong>₹${product.price * qty}</strong></p>
        </div>
        <div class="qty-control">
          <button onclick="updateQty(${product.id}, -1)">-</button>
          <span>${qty}</span>
          <button onclick="updateQty(${product.id}, 1)">+</button>
        </div>
      </div>
    `);
  }

  cartCount.textContent = totalItems;
  cartTotal.textContent = `₹${totalAmount}`;
  cartItems.innerHTML = rows.length
    ? rows.join("")
    : `<div class="empty-cart">Aapka cart khali hai.<br>Items add karke WhatsApp par bill bhejein.</div>`;
}

// Category Filter Click
categoryPills.addEventListener("click", (e) => {
  if (!e.target.classList.contains("pill")) return;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.category;
  renderProducts();
});

// Live Search
searchInput.addEventListener("input", renderProducts);

// Drawer Open / Close
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("show");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("show");
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// Order Type State (Delivery ya Shop Pickup)
let orderType = "Home Delivery";

const deliveryBtn = document.getElementById("deliveryBtn");
const pickupBtn = document.getElementById("pickupBtn");
const custAddressInput = document.getElementById("custAddress");
const chargeLabel = document.getElementById("chargeLabel");
const chargeValue = document.getElementById("chargeValue");

deliveryBtn.addEventListener("click", () => {
  orderType = "Home Delivery";
  deliveryBtn.classList.add("active");
  pickupBtn.classList.remove("active");
  custAddressInput.style.display = "block";
  chargeLabel.textContent = "Delivery Charge";
  chargeValue.textContent = "FREE (2 km)";
});

pickupBtn.addEventListener("click", () => {
  orderType = "Shop Pickup";
  pickupBtn.classList.add("active");
  deliveryBtn.classList.remove("active");
  custAddressInput.style.display = "none";
  chargeLabel.textContent = "Order Mode";
  chargeValue.textContent = "Shop se Pickup";
});

// Send Order to WhatsApp
document.getElementById("sendWhatsAppBtn").addEventListener("click", () => {
  const entries = Object.entries(cart);
  if (entries.length === 0) {
    alert("Pehle cart mein kam se kam 1 item add karein.");
    return;
  }

  const name = document.getElementById("custName").value.trim() || "Customer";
  const address = custAddressInput.value.trim() || "Confirm on chat";

  // Sabse best tarika (poora message encode karke bhejein):
document.getElementById("sendWhatsAppBtn").addEventListener("click", () => {
  const entries = Object.entries(cart);
  if (entries.length === 0) {
    alert("Pehle cart mein kam se kam 1 item add karein.");
    return;
  }

  const name = document.getElementById("custName").value.trim() || "Customer";
  const address = custAddressInput.value.trim() || "Confirm on chat";

  let message = `Namaste Shree Ganesh Kirana & General Store,\n`;
  message += `Mera naya order hai:\n\n`;

  let total = 0;
  entries.forEach(([id, qty], index) => {
    const product = PRODUCTS.find(p => p.id === Number(id));
    const lineTotal = product.price * qty;
    total += lineTotal;
    message += `${index + 1}. ${product.name} (${product.weight}) x ${qty} = ₹${lineTotal}\n`;
  });

  message += `\nTotal Bill: ₹${total}\n`;
  message += `Naam: ${name}\n`;

  if (orderType === "Shop Pickup") {
    message += `Mode: Shop Pickup (Main shop par aakar lunga, please pack karke ready rakhein)`;
  } else {
    message += `Mode: Home Delivery\n`;
    message += `Address: ${address}`;
  }

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
});
  message += `Mera naya order hai:%0A%0A`;

  let total = 0;
  entries.forEach(([id, qty], index) => {
    const product = PRODUCTS.find(p => p.id === Number(id));
    const lineTotal = product.price * qty;
    total += lineTotal;
    message += `${index + 1}. ${product.name} (${product.weight}) x ${qty} = ₹${lineTotal}%0A`;
  });

  message += `%0ATotal Bill: ₹${total}%0A`;
  message += `Naam: ${encodeURIComponent(name)}%0A`;

  if (orderType === "Shop Pickup") {
    message += `Mode: Shop Pickup (Main shop par aakar lunga, please pack karke ready rakhein)`;
  } else {
    message += `Mode: Home Delivery%0A`;
    message += `Address: ${encodeURIComponent(address)}`;
  }

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
});// --- Admin Panel Logic ---
const adminModal = document.getElementById("adminModal");
const adminOverlay = document.getElementById("adminOverlay");
const adminItemsList = document.getElementById("adminItemsList");
const adminTotalCount = document.getElementById("adminTotalCount");

function openAdmin() {
  renderAdminList();
  adminModal.classList.add("open");
  adminOverlay.classList.add("show");
}

function closeAdmin() {
  adminModal.classList.remove("open");
  adminOverlay.classList.remove("show");
}

// Secret URL se Admin kholein: ?admin=true
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("admin") === "true") {
  document.addEventListener("DOMContentLoaded", () => {
    openAdmin();
  });
}
document.getElementById("closeAdminBtn").addEventListener("click", closeAdmin);
adminOverlay.addEventListener("click", closeAdmin);

function renderAdminList() {
  const storeItems = PRODUCTS.filter(p => p.category !== "Combo");
  adminTotalCount.textContent = storeItems.length;

  adminItemsList.innerHTML = storeItems.map(item => `
    <div class="admin-row">
      <div>
        <h5>${item.emoji} ${item.name}</h5>
        <p>${item.category} • ${item.weight} • ₹${item.price}</p>
      </div>
      <button class="del-btn" onclick="deleteProduct(${item.id})">Delete</button>
    </div>
  `).join("");
}

// Add New Product
document.getElementById("addProductForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("prodName").value.trim();
  const weight = document.getElementById("prodWeight").value.trim();
  const price = Number(document.getElementById("prodPrice").value);
  const category = document.getElementById("prodCategory").value;
  const emoji = document.getElementById("prodEmoji").value.trim() || "🛒";

  const newProduct = {
    id: Date.now(), // Unique ID
    name,
    weight,
    price,
    category,
    emoji
  };

  PRODUCTS.unshift(newProduct);
  saveProducts();
  e.target.reset();
  renderAdminList();
  updateUI();
});

// Delete Product
function deleteProduct(id) {
  PRODUCTS = PRODUCTS.filter(p => p.id !== id);
  delete cart[id];
  saveProducts();
  renderAdminList();
  updateUI();
}

// Reset Demo Items
document.getElementById("resetItemsBtn").addEventListener("click", () => {
  PRODUCTS = [...DEFAULT_PRODUCTS];
  cart = {};
  saveProducts();
  renderAdminList();
  updateUI();
});
// Page khulte hi saare items load karne ke liye
document.addEventListener("DOMContentLoaded", () => {
  activeCategory = "All";
  updateUI();
});
