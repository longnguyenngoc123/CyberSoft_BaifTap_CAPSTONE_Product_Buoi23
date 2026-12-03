import ProductService from "../service/productService.js";
import CartItem from "../model/CartItem.js";

const service = new ProductService();
const CART_STORAGE_KEY = "MOBILEHUB_CART";

let productList = [];
let cart = [];

function getId(id) {
  return document.getElementById(id);
}

// 1. GỌI API & HIỂN THỊ DANH SÁCH SẢN PHẨM
function getAllProducts() {
  service
    .getAllProduct()
    .then(function (result) {
      productList = result.data;
      renderProducts(productList);
    })
    .catch(function (error) {
      alert(`Failed to fetch product list: ${error}`);
    });
}

function renderProducts(data) {
    const productListEl = getId("product-list");
    const productEmptyEl = getId("product-empty");

    if (!data || data.length === 0) {
        productListEl.innerHTML = "";
        productEmptyEl.classList.remove("hidden");
        return;
    }

    productEmptyEl.classList.add("hidden");

    let content = "";

    data.forEach(function (product) {
        const price = Number(product.price).toLocaleString();
        const backCam = product.backCamera || product.blackCamera || "";

        content += `
            <article class="product-card">

                <div class="product-image-container">
                    <img
                        src="${product.img}"
                        alt="${product.name}"
                        class="product-image"
                    />
                </div>

                <div class="product-info">

                    <p class="product-type">${product.type}</p>

                    <h3 class="product-name">${product.name}</h3>

                    <p class="product-description">
                        ${product.desc || ""}
                    </p>

                    ${
                        product.screen
                            ? `<p class="product-specification">
                                Screen: ${product.screen}
                                ${backCam ? ` • Cam: ${backCam}` : ""}
                            </p>`
                            : ""
                    }

                    <div class="product-footer">
                        <span class="product-price">$${price}</span>

                        <button
                            type="button"
                            class="add-cart-button"
                            onclick="addToCart('${product.id}')"
                        >
                            Add to cart
                        </button>
                    </div>

                </div>
            </article>
        `;
    });

    productListEl.innerHTML = content;
}

// 2. LỌC SẢN PHẨM THEO HÃNG (FILTER)
function filterProducts() {
  const selectedType = getId("product-filter").value.toLowerCase();

  if (selectedType === "all") {
    renderProducts(productList);
    return;
  }

  const filteredList = productList.filter(function (product) {
    return String(product.type).toLowerCase() === selectedType;
  });

  renderProducts(filteredList);
}

// 3. GIỎ HÀNG: THÊM, TĂNG/GIẢM, XÓA, RENDER
function addToCart(productId) {
  const foundProduct = productList.find(
    (item) => String(item.id) === String(productId)
  );
  if (!foundProduct) return;

  const existingItem = cart.find(
    (item) => String(item.product.id) === String(productId)
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push(new CartItem(foundProduct, 1));
  }

  saveCart();
  renderCart();
}

function changeQuantity(productId, delta) {
  const index = cart.findIndex(
    (item) => String(item.product.id) === String(productId)
  );
  if (index === -1) return;

  cart[index].quantity += delta;

  // Nếu giảm xuống 0 thì xóa khỏi giỏ hàng
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => String(item.product.id) !== String(productId));
  saveCart();
  renderCart();
}

function renderCart() {
    const cartListEl = getId("cart-list");
    const cartCountEl = getId("cart-count");
    const cartItemsLabelEl = getId("cart-items-label");
    const cartTotalEl = getId("cart-total");

    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.calcTotal(), 0);

    cartCountEl.textContent = totalQty;
    cartItemsLabelEl.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"}`;
    cartTotalEl.textContent = `$${totalPrice.toLocaleString()}`;

    if (cart.length === 0) {
        cartListEl.innerHTML = `
            <tr id="cart-placeholder">
                <td colspan="5" class="cart-empty">
                    Your cart is empty.
                </td>
            </tr>
        `;
        return;
    }

    let content = "";

    cart.forEach(function (item) {
        const { product, quantity } = item;

        const unitPrice = Number(product.price).toLocaleString();
        const subtotal = item.calcTotal().toLocaleString();

        content += `
            <tr>
                <td class="cart-cell">
                    <div class="cart-product">
                        <img
                            src="${product.img}"
                            alt="${product.name}"
                            class="cart-product-image"
                        />

                        <div>
                            <p class="cart-product-name">${product.name}</p>
                            <p class="cart-product-type">${product.type}</p>
                        </div>
                    </div>
                </td>

                <td class="cart-cell">
                    $${unitPrice}
                </td>

                <td class="cart-cell">
                    <div class="quantity-control">
                        <button
                            type="button"
                            class="quantity-button"
                            onclick="changeQuantity('${product.id}', -1)"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>

                        <span class="quantity-number">${quantity}</span>

                        <button
                            type="button"
                            class="quantity-button"
                            onclick="changeQuantity('${product.id}', 1)"
                            aria-label="Increase quantity"
                        >
                            +
                        </button>
                    </div>
                </td>

                <td class="cart-cell cart-subtotal">
                    $${subtotal}
                </td>

                <td class="cart-cell">
                    <button
                        type="button"
                        class="remove-cart-button"
                        onclick="removeFromCart('${product.id}')"
                    >
                        Remove
                    </button>
                </td>
            </tr>
        `;
    });

    cartListEl.innerHTML = content;
}

// 4. THANH TOÁN & LƯU LOCALSTORAGE
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  cart = [];
  saveCart();
  renderCart();
  alert("Checkout successful! Thank you for your purchase.");
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function loadCart() {
  const data = localStorage.getItem(CART_STORAGE_KEY);
  if (!data) return;

  try {
    const parsed = JSON.parse(data);
    cart = parsed.map((item) => new CartItem(item.product, item.quantity));
  } catch {
    cart = [];
  }
}

window.addToCart = addToCart;
window.changeQuantity = changeQuantity;
window.removeFromCart = removeFromCart;

getId("product-filter").onchange = filterProducts;
getId("checkout-button").onclick = checkout;

const headerCartBtn = getId("header-cart-btn");
if (headerCartBtn) {
  headerCartBtn.onclick = () => {
    getId("cart").scrollIntoView({ behavior: "smooth" });
  };
}

loadCart();
renderCart();
getAllProducts();