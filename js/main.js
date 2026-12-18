let activeCat = "الكل";
let activeSort = "all"; // "all" | "bestseller" | "newest"

const SORT_OPTIONS = [
  { id: "all", label: "الكل" },
  { id: "bestseller", label: "الأكثر طلباً" },
  { id: "newest", label: "الأحدث" },
];

function initYearAndFallbacks() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  document.querySelectorAll("img[data-fallback-text]").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        const span = document.createElement("span");
        span.textContent = img.dataset.fallbackText || "الحلّاج";
        span.className =
          "flex h-full w-full items-center justify-center font-bold text-xs text-navy bg-light";
        img.replaceWith(span);
      },
      { once: true }
    );
  });
}

function setMobileMenuIcon(isOpen) {
  const top = document.getElementById("menuPathTop");
  const mid = document.getElementById("menuPathMid");
  const bot = document.getElementById("menuPathBot");
  if (!top || !mid || !bot) return;

  if (isOpen) {
    top.setAttribute("d", "M18 6 6 18");
    mid.setAttribute("d", "");
    bot.setAttribute("d", "m6 6 12 12");
  } else {
    top.setAttribute("d", "M4 6h16");
    mid.setAttribute("d", "M4 12h16");
    bot.setAttribute("d", "M4 18h16");
  }
}

function initMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (!menuBtn || !mobileNav) return;

  const closedClasses = ["opacity-0", "-translate-y-2", "scale-95", "invisible", "pointer-events-none"];
  const openClasses = ["opacity-100", "translate-y-0", "scale-100", "visible", "pointer-events-auto"];

  let isOpen = false;

  function setMenuState(open) {
    isOpen = open;
    mobileNav.classList.remove(...(open ? closedClasses : openClasses));
    mobileNav.classList.add(...(open ? openClasses : closedClasses));
    menuBtn.setAttribute("aria-expanded", String(open));
    setMobileMenuIcon(open);
  }

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuState(!isOpen);
  });

  mobileNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("click", (e) => {
    if (!mobileNav.contains(e.target) && !menuBtn.contains(e.target)) {
      setMenuState(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuState(false);
  });
}

function renderFilters() {
  const filtersEl = document.getElementById("filters");
  if (!filtersEl) return;

  filtersEl.innerHTML = CATEGORIES.map((cat) => {
    const active = cat === activeCat;
    return `<button type="button" role="tab" aria-selected="${active}" data-cat="${cat}"
      class="rounded-full border px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
        active
          ? "border-navy bg-navy text-cream"
          : "border-line bg-light text-navy hover:border-gold"
      }">${cat}</button>`;
  }).join("");

  filtersEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat;
      renderFilters();
      renderProducts();
    });
  });
}

function renderSortFilters() {
  const filtersEl = document.getElementById("filters");
  const productsEl = document.getElementById("products");
  if (!productsEl) return;

  let sortEl = document.getElementById("sortFilters");
  if (!sortEl) {
    sortEl = document.createElement("div");
    sortEl.id = "sortFilters";
    sortEl.className = "mb-8 flex flex-wrap items-center gap-2";
    filtersEl ? filtersEl.after(sortEl) : productsEl.before(sortEl);
  }

  sortEl.innerHTML = SORT_OPTIONS.map((opt) => {
    const active = opt.id === activeSort;
    return `<button type="button" data-sort="${opt.id}"
      class="rounded-lg border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
        active
          ? "border-gold bg-gold text-white"
          : "border-line bg-cream text-navy hover:border-gold"
      }">${opt.label}</button>`;
  }).join("");

  sortEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSort = btn.dataset.sort;
      renderSortFilters();
      renderProducts();
    });
  });
}

function getFilteredProducts() {
  let list =
    activeCat === "الكل" ? [...PRODUCTS] : PRODUCTS.filter((p) => p.cat === activeCat);

  if (activeSort === "bestseller") {
    list.sort((a, b) => (b.sales || 0) - (a.sales || 0));
    return list.slice(0, 4);
  }

  if (activeSort === "newest") {
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list.slice(0, 4);
  }

  return list;
}

function renderProducts() {
  const productsEl = document.getElementById("products");
  if (!productsEl) return;

  const list = getFilteredProducts();

  if (!list.length) {
    productsEl.innerHTML = `<p class="col-span-full py-8 text-center text-sm text-muted">لا توجد منتجات مطابقة لهذا الاختيار.</p>`;
    return;
  }

  productsEl.innerHTML = list
    .map((p) => {
      const badgeHtml =
        activeSort === "bestseller"
          ? `<span class="absolute top-3 right-3 z-10 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-white">الأكثر طلباً</span>`
          : activeSort === "newest"
          ? `<span class="absolute top-3 right-3 z-10 rounded-full bg-navy px-3 py-1 text-[11px] font-bold text-[#f6dc9c] border border-gold/40">جديد</span>`
          : "";

      return `
        <article class="group flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-cream shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
          <div>
            <div class="relative aspect-[4/3] w-full overflow-hidden bg-light">
              ${badgeHtml}
              <img
                src="${p.img}"
                alt="${p.name}"
                loading="lazy"
                data-fallback-text="الحلّاج"
                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div class="p-4 sm:p-5">
              <span class="text-xs font-bold text-gold">${p.cat}</span>
              <h3 class="mt-1.5 text-base font-bold text-navy">${p.name}</h3>
              <p class="mt-2 text-xs leading-[1.85] text-muted">${p.desc}</p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 border-t border-line px-4 sm:px-5 py-3.5 bg-light/60">
            <span class="text-xs sm:text-sm font-bold text-navy">${formatPrice(p.price)}</span>
            <button type="button" data-add="${p.id}" class="rounded-lg bg-navy px-3.5 py-2 text-xs font-bold text-cream transition hover:bg-gold cursor-pointer">
              أضف إلى السلة
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  productsEl.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
  });
}

function renderReviews() {
  const reviewsGridEl = document.getElementById("reviewsGrid");
  if (!reviewsGridEl) return;

  reviewsGridEl.innerHTML = REVIEWS.map(
    (r) => `
    <blockquote class="reveal m-0 flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-cream shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div>
        <div class="relative aspect-[16/10] w-full overflow-hidden bg-light">
          <img
            src="${r.orderImg}"
            alt="${r.orderTitle}"
            loading="lazy"
            data-fallback-text="طلب مميز"
            class="h-full w-full object-cover"
          />
          <span class="absolute bottom-2.5 right-2.5 rounded-lg bg-navy/90 px-3 py-1 text-[11px] font-bold text-cream backdrop-blur-[2px]">
            ${r.orderTitle}
          </span>
        </div>

        <div class="p-5 sm:p-6">
          <p class="m-0 text-xs sm:text-sm leading-[2] text-navy">“${r.comment}”</p>
        </div>
      </div>

      <footer class="flex items-center gap-3 border-t border-line bg-light/60 px-5 sm:px-6 py-3.5 text-xs">
        <img
          src="${r.avatar}"
          alt="${r.name}"
          width="44"
          height="44"
          loading="lazy"
          data-fallback-text="${r.name.slice(0, 2)}"
          class="h-11 w-11 rounded-full border-2 border-gold object-cover bg-cream shrink-0"
        />
        <div class="min-w-0">
          <strong class="block truncate text-sm text-navy">${r.name}</strong>
          <span class="block truncate text-xs text-muted">${r.branch}</span>
        </div>
      </footer>
    </blockquote>
  `
  ).join("");
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (entry.target.id === "statsCounters") animateCounters();
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  renderFilters();
  renderSortFilters();
  renderProducts();
  renderReviews();
  renderBranches();
  initYearAndFallbacks();
  initMobileMenu();
  initCart();
  initMap();
  initScrollTimeline();
  initScrollReveal();
});