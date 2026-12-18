const CART_STORAGE_KEY = "al_hallaj_cart_v1";

let cart = [];

const cartBackdrop = document.getElementById("cartBackdrop");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");

function formatPrice(val) {
  return `${Number(val).toLocaleString("ar-SY")} ل.س`;
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.warn("تعذر حفظ السلة في التخزين المحلي:", err);
  }
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cart = parsed.filter(
        (item) => item && typeof item.id === "number" && Number(item.qty) > 0
      );
    }
  } catch (err) {
    console.warn("تعذر قراءة السلة من التخزين المحلي:", err);
    cart = [];
  }
}

function openCart() {
  cartBackdrop?.classList.remove("hidden");
  cartDrawer?.classList.remove("-translate-x-full");
}

function closeCart() {
  cartDrawer?.classList.add("-translate-x-full");
  cartBackdrop?.classList.add("hidden");
}

function addToCart(id) {
  const prod = PRODUCTS.find((item) => item.id === id);
  if (!prod) return;
  const found = cart.find((item) => item.id === id);
  if (found) found.qty += 1;
  else cart.push({ ...prod, qty: 1 });
  saveCart();
  renderCart();
  openCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  if (!cartItemsEl || !cartCountEl || !cartTotalEl) return;

  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalPrice = cart.reduce((acc, i) => acc + i.qty * i.price, 0);
  cartCountEl.textContent = totalQty;
  cartTotalEl.textContent = formatPrice(totalPrice);

  if (!cart.length) {
    cartItemsEl.innerHTML = `<p class="py-12 text-center text-xs sm:text-sm text-muted">سلتكم فارغة حالياً. أضف الأصناف التي ترغبون بها واستفيدوا من التوصيل المجاني.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="flex items-center justify-between gap-3 rounded-xl border border-line bg-light/70 p-3.5">
        <div>
          <h4 class="text-xs sm:text-sm font-bold text-navy">${item.name}</h4>
          <span class="text-xs text-muted">${formatPrice(item.price)}</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-dec="${item.id}" aria-label="تقليل كمية ${item.name}" class="h-7 w-7 rounded-md border border-line bg-cream text-xs font-bold text-navy transition hover:border-gold cursor-pointer">-</button>
          <span class="w-5 text-center text-xs font-bold">${item.qty}</span>
          <button type="button" data-inc="${item.id}" aria-label="زيادة كمية ${item.name}" class="h-7 w-7 rounded-md border border-line bg-cream text-xs font-bold text-navy transition hover:border-gold cursor-pointer">+</button>
        </div>
      </div>
    `
    )
    .join("");

  cartItemsEl.querySelectorAll("[data-inc]").forEach((b) =>
    b.addEventListener("click", () => changeQty(Number(b.dataset.inc), 1))
  );
  cartItemsEl.querySelectorAll("[data-dec]").forEach((b) =>
    b.addEventListener("click", () => changeQty(Number(b.dataset.dec), -1))
  );
}

function initCart() {
  loadCart();

  document.getElementById("openCartBtn")?.addEventListener("click", openCart);
  document.getElementById("closeCartBtn")?.addEventListener("click", closeCart);
  cartBackdrop?.addEventListener("click", closeCart);

  document.getElementById("checkoutWhatsappBtn")?.addEventListener("click", () => {
    if (!cart.length) return;
    const lines = cart.map((i) => `• ${i.name} × ${i.qty} (${formatPrice(i.price * i.qty)})`);
    const total = cart.reduce((acc, i) => acc + i.qty * i.price, 0);
    const msg = `مرحباً حلويات الحلّاج، أرغب بطلب:\n${lines.join("\n")}\nالتوصيل: مجاني\nالإجمالي: ${formatPrice(total)}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  });

  renderCart();
}


const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");

const backdropClosed = ["opacity-0", "invisible", "pointer-events-none"];
const backdropOpen = ["opacity-100", "visible", "pointer-events-auto"];

const drawerClosed = ["-translate-x-full", "invisible", "pointer-events-none"];
const drawerOpen = ["translate-x-0", "visible", "pointer-events-auto"];

let isCartOpen = false;

function setCartOpen(open) {
  if (!cartBackdrop || !cartDrawer) return;
  isCartOpen = open;

  cartBackdrop.classList.remove(...(open ? backdropClosed : backdropOpen));
  cartBackdrop.classList.add(...(open ? backdropOpen : backdropClosed));
  cartBackdrop.setAttribute("aria-hidden", String(!open));

  cartDrawer.classList.remove(...(open ? drawerClosed : drawerOpen));
  cartDrawer.classList.add(...(open ? drawerOpen : drawerClosed));
  cartDrawer.setAttribute("aria-hidden", String(!open));

  document.body.classList.toggle("overflow-hidden", open);
}

function initCartDrawer() {
  openCartBtn?.addEventListener("click", () => setCartOpen(true));
  closeCartBtn?.addEventListener("click", () => setCartOpen(false));
  cartBackdrop?.addEventListener("click", () => setCartOpen(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isCartOpen) {
      setCartOpen(false);
    }
  });
}