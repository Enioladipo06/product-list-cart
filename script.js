fetch("./product-list/data.json")
  .then((res) => {
    if (!res.ok) throw new Error("Failed to load product data");
    return res.json();
  })
  .then((data) => displayProducts(data))
  .catch((err) => console.error(err));

let cart = [];

function displayProducts(products) {
  const container = document.querySelector(".product-list");

  products.forEach((item) => {
    const card = document.createElement("div");
    card.className = "w-[90%] sm:w-[13rem] lg:w-[15rem]";
    card.tabIndex = 0;

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "relative min-h-[240px]";

    const img = document.createElement("img");
    img.src = `./product-list/${item.image.desktop.slice(2)}`;
    img.alt = item.name;
    img.className =
      "w-full aspect-square object-cover rounded-2xl transition-transform duration-300 hover:scale-105 focus-visible:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2";

    const btn = document.createElement("button");
    btn.className =
      "add-btn w-[11rem] absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-1/2 bg-white border border-orange-400 px-4 py-1.5 rounded-3xl shadow-md flex items-center gap-2 leading-none hover:bg-orange-500 hover:text-white transition";
    btn.innerHTML = `
      <img src="product-list/assets/images/icon-add-to-cart.svg" class="w-4 h-4" />
      <span class="text-sm font-medium">Add to cart</span>
    `;

    imageWrapper.append(img, btn);

    const info = document.createElement("div");
    info.className = "mt-5 text-center sm:text-left";

    info.innerHTML = `
      <h4 class="text-gray-500 text-sm">${item.category}</h4>
      <h2 class="text-lg font-semibold text-gray-800">${item.name}</h2>
      <h4 class="text-red-400 font-medium">$${item.price.toFixed(2)}</h4>
    `;

    card.append(imageWrapper, info);
    container.appendChild(card);

    btn.addEventListener("click", () => handleAddToCart(item, btn));
  });
}

function handleAddToCart(product, btn) {
  const existing = cart.find((p) => p.name === product.name);

  if (existing) {
    existing.quantity++;
    updateButtonDisplay(btn, existing.quantity);
    updateCart();
    return;
  }

  const newProduct = { ...product, quantity: 1, id: Date.now() };
  cart.push(newProduct);

  transformButtonToQuantity(btn, newProduct);
  updateCart();
}

function transformButtonToQuantity(btn, product) {
  btn.className =
    "add-btn w-[11rem] absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-1/2 bg-orange-700 text-white px-4 py-1.5 rounded-3xl shadow-md flex justify-between items-center leading-none";

  btn.innerHTML = `
    <img src="product-list/assets/images/icon-decrement-quantity.svg" aria-label="Decrease quantity"
      class="decrease-btn border border-white rounded-full px-1.5 py-1.5 hover:bg-orange-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded" />

    <span class="quantity">${product.quantity}</span>

    <img src="product-list/assets/images/icon-increment-quantity.svg" aria-label="Increase quantity"
      class="increase-btn border border-white rounded-full p-1 hover:bg-orange-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80" />
  `;

  const inc = btn.querySelector(".increase-btn");
  const dec = btn.querySelector(".decrease-btn");
  const qty = btn.querySelector(".quantity");

  inc.addEventListener("click", (e) => {
    e.stopPropagation();
    product.quantity++;
    qty.textContent = product.quantity;
    updateCart();
  });

  dec.addEventListener("click", (e) => {
    e.stopPropagation();
    product.quantity--;

    if (product.quantity < 1) {
      cart = cart.filter((i) => i.id !== product.id);
      updateCart();
      resetAddButton(btn);
      return;
    }

    qty.textContent = product.quantity;
    updateCart();
  });
}

function resetAddButton(btn) {
  btn.className =
    "add-btn w-[11rem] absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-1/2 bg-white border border-orange-400 px-4 py-1.5 rounded-3xl shadow-md flex items-center gap-2 leading-none hover:bg-orange-500 hover:text-white transition";

  btn.innerHTML = `
    <img src="product-list/assets/images/icon-add-to-cart.svg" class="w-4 h-4" />
    <span class="text-sm font-medium">Add to cart</span>
  `;
}

function updateCart() {
  const emptyState = document.querySelector("#empty-cart");
  const itemsEl = document.querySelector("#cart-items");
  const totalEl = document.querySelector("#cart-total");
  const countEl = document.querySelector("#cart-count");
  const confirmBtn = document.querySelector("#confirm-btn");

  if (cart.length === 0) {
    emptyState.classList.remove("hidden");
    itemsEl.classList.add("hidden");
    totalEl.classList.add("hidden");
    confirmBtn.classList.add("hidden");
    countEl.textContent = 0;
    return;
  }

  emptyState.classList.add("hidden");
  itemsEl.classList.remove("hidden");
  totalEl.classList.remove("hidden");
  confirmBtn.classList.remove("hidden");

  countEl.textContent = cart.reduce((s, i) => s + i.quantity, 0);

  itemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="flex justify-between items-center border-b pb-2">
        <div>
          <h3 class="font-semibold">${item.name}</h3>
          <p class="text-sm text-gray-500">
            ${item.quantity}x @$${item.price.toFixed(2)}
            <span class="font-semibold ml-2">$${(
              item.quantity * item.price
            ).toFixed(2)}</span>
          </p>
        </div>
        <img src="product-list/assets/images/icon-remove-item.svg"
          class="w-5 cursor-pointer hover:opacity-60 transition"
          onclick="removeProduct(${item.id})" />
      </div>
    `
    )
    .join("");

  const total = cart.reduce((s, i) => s + i.quantity * i.price, 0);
  totalEl.textContent = `Order Total: $${total.toFixed(2)}`;
}

function removeProduct(id) {
  const removed = cart.find((x) => x.id === id);
  cart = cart.filter((x) => x.id !== id);

  updateCart();

  document.querySelectorAll(".add-btn").forEach((btn) => {
    const name = btn
      .closest(".relative")
      .nextElementSibling.querySelector("h2").textContent;

    if (name === removed.name) resetAddButton(btn);
  });
}

const modal = document.querySelector("#order-modal");
const confirmOrderBtn = document.querySelector("#confirm-btn");
const newOrderBtn = document.querySelector("#new-order");
const orderSummary = document.querySelector("#order-summary");

confirmOrderBtn.addEventListener("click", () => {
  modal.classList.remove("hidden");
  renderSummary();
  modal.querySelector("div").focus();
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
});

// BUILD SUMMARY
function renderSummary() {
  orderSummary.innerHTML = cart
    .map(
      (item) => `
      <div class="flex justify-between border-b pb-2">
        <div>
          <h3 class="font-semibold">${item.name}</h3>
          <p class="text-sm text-gray-500">
            ${item.quantity}x @$${item.price.toFixed(2)}
            <span class="font-semibold ml-2">$${(
              item.quantity * item.price
            ).toFixed(2)}</span>
          </p>
        </div>
      </div>`
    )
    .join("");

  const total = cart.reduce((s, i) => s + i.quantity * i.price, 0);

  orderSummary.innerHTML += `
    <p class="mt-4 font-bold text-right">Total: $${total.toFixed(2)}</p>
  `;
}

function closeModal() {
  modal.classList.add("hidden");
  confirmOrderBtn.focus();
}

newOrderBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
  cart = [];
  updateCart();

  document.querySelectorAll(".add-btn").forEach((btn) => resetAddButton(btn));
});
