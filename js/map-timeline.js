let mapInstance = null;
let markers = [];
let activeBranchId = null;
let countersStarted = false;

function createBranchPinIcon(isSelected = false) {
  if (typeof L === "undefined") return undefined;

  const bg = isSelected ? "#b98c45" : "#14243d";
  const ring = isSelected ? "0 0 0 6px rgba(185, 140, 69, 0.28)" : "0 0 0 4px rgba(20, 36, 61, 0.16)";
  const size = isSelected ? 38 : 32;

  return L.divIcon({
    className: "hallaj-custom-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        border:2.5px solid #faf7f1;
        box-shadow:${ring}, 0 8px 16px rgba(20,36,61,0.28);
        display:flex;
        align-items:center;
        justify-content:center;
        color:#faf7f1;
        font-family:'Tajawal',sans-serif;
        font-weight:700;
        font-size:${isSelected ? "13px" : "11px"};
        transition:transform 0.2s ease, background-color 0.2s ease;
      ">
        ★
      </div>
    `,
  });
}

function updateBranchCardsState() {
  const branchGridEl = document.getElementById("branchGrid");
  if (!branchGridEl) return;

  branchGridEl.querySelectorAll("[data-branch]").forEach((card) => {
    const id = Number(card.dataset.branch);
    const selected = id === activeBranchId;
    card.classList.toggle("border-gold", selected);
    card.classList.toggle("bg-cream", selected);
    card.classList.toggle("shadow-md", selected);
  });

  markers.forEach((marker, idx) => {
    marker.setIcon(createBranchPinIcon(idx === activeBranchId));
  });

  const activeLabel = document.getElementById("selectedBranchLabel");
  if (activeLabel) {
    if (activeBranchId === null) {
      activeLabel.textContent = "جميع الفروع معروضة على الخريطة";
    } else {
      const b = BRANCHES[activeBranchId];
      activeLabel.textContent = `المحدد الآن: ${b.name} (${b.area})`;
    }
  }
}

function showAllBranches() {
  activeBranchId = null;
  updateBranchCardsState();

  if (!mapInstance || !markers.length) return;
  const group = L.featureGroup(markers);
  mapInstance.fitBounds(group.getBounds().pad(0.22), { animate: true });
}

function focusBranch(idx) {
  const b = BRANCHES[idx];
  if (!b) return;

  activeBranchId = idx;
  updateBranchCardsState();

  if (!mapInstance) return;
  mapInstance.invalidateSize();
  mapInstance.flyTo([b.lat, b.lng], 14, { duration: 0.7 });
  markers[idx]?.openPopup();
}

function renderBranches() {
  const branchGridEl = document.getElementById("branchGrid");
  if (!branchGridEl) return;

  branchGridEl.innerHTML = BRANCHES.map(
    (b) => `
    <div data-branch="${b.id}" role="button" tabindex="0" aria-label="تحديد موقع ${b.name} على الخريطة"
      class="cursor-pointer rounded-xl border border-line bg-light/70 p-4 sm:p-5 transition duration-200 hover:-translate-y-1 hover:border-gold hover:bg-cream focus:outline-none">
      <div class="flex items-center justify-between gap-2">
        <span class="flex items-center gap-2 text-xs font-bold text-gold">
          <svg class="icon" width="15" height="15"><use href="#i-map-pin" /></svg>
          <span>${b.name}</span>
        </span>
        <span class="text-[11px] font-bold text-navy/70">تحديد الموقع</span>
      </div>
      <p class="mt-2 text-xs sm:text-sm font-bold text-navy">${b.area}</p>
      <p class="mt-1.5 text-xs text-muted">٨:٠٠ ص — ١١:٠٠ م · هاتف: <span class="font-grotesk [direction:ltr]">${b.phone}</span></p>
    </div>
  `
  ).join("");

  branchGridEl.querySelectorAll("[data-branch]").forEach((card) => {
    const idx = Number(card.dataset.branch);
    card.addEventListener("click", () => focusBranch(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        focusBranch(idx);
      }
    });
  });
}

function initMap() {
  const mapEl = document.getElementById("branchesMap");
  if (typeof L === "undefined" || !mapEl) return;

  mapInstance = L.map("branchesMap", {
    scrollWheelZoom: false,
  }).setView([32.75, 36.58], 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  }).addTo(mapInstance);

  markers = BRANCHES.map((b) => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`;
    const cleanPhone = b.phone.replace(/[^0-9+]/g, "");

    const m = L.marker([b.lat, b.lng], { icon: createBranchPinIcon(false) }).addTo(mapInstance);
    m.bindPopup(`
      <div style="min-width:190px;line-height:1.75;">
        <div style="font-weight:700;color:#14243d;font-size:14px;">${b.name}</div>
        <div style="color:#616977;font-size:12px;margin-top:2px;">${b.area}</div>
        <div style="color:#b98c45;font-size:11px;font-weight:700;margin-top:4px;">يومياً: ٨:٠٠ ص — ١١:٠٠ م</div>
        <div style="display:flex;gap:8px;margin-top:8px;font-size:11px;font-weight:700;">
          <a href="tel:${cleanPhone}" style="color:#14243d;text-decoration:underline;">اتصال (${b.phone})</a>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="color:#b98c45;text-decoration:underline;">خرائط غوغل</a>
        </div>
      </div>
    `);

    m.on("click", () => {
      activeBranchId = b.id;
      updateBranchCardsState();
    });

    return m;
  });

  document.getElementById("resetMapBtn")?.addEventListener("click", showAllBranches);

  // إظهار جميع الفروع مبدئياً بإطار مناسب
  const group = L.featureGroup(markers);
  if (group.getBounds().isValid()) {
    mapInstance.fitBounds(group.getBounds().pad(0.22));
  }

  // إعادة حساب أبعاد الخريطة عند تغير حجم الحاوية
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      mapInstance?.invalidateSize();
    });
    ro.observe(mapEl);
  }
}

function animateCounters() {
  if (countersStarted) return;
  countersStarted = true;

  document.querySelectorAll(".stat-num").forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

function initScrollTimeline() {
  const box = document.getElementById("scrollTimelineBox");
  const steps = Array.from(document.querySelectorAll("#timelineSteps .timeline-step"));
  const sweetPiece = document.getElementById("timelineSweetPiece");
  const progressBar = document.getElementById("timelineProgressBar");

  if (!box || !steps.length) return;

  let manualOverrideStep = null;
  let manualTimer = null;

  function applyStep(idx) {
    const clamped = Math.max(0, Math.min(steps.length - 1, Number(idx)));
    const pct = clamped / (steps.length - 1);

    if (progressBar) {
      progressBar.style.width = `${pct * 100}%`;
    }

    if (sweetPiece) {
      sweetPiece.style.right = `calc(24px + ${pct} * (100% - 104px))`;
    }

    steps.forEach((li, i) => {
      li.classList.toggle("is-active", i === clamped);
    });
  }

  function updateFromScroll() {
    if (manualOverrideStep !== null) return;

    const rect = box.getBoundingClientRect();
    const vh = window.innerHeight;
    const totalTravel = rect.height + vh * 0.5;
    const passed = vh * 0.75 - rect.top;
    const progress = Math.max(0, Math.min(1, passed / totalTravel));
    const stepIdx = Math.min(steps.length - 1, Math.floor(progress * steps.length));

    applyStep(stepIdx);
  }

  steps.forEach((li) => {
    li.addEventListener("click", () => {
      const chosen = Number(li.dataset.step);
      manualOverrideStep = chosen;
      applyStep(chosen);
      clearTimeout(manualTimer);
      manualTimer = setTimeout(() => {
        manualOverrideStep = null;
      }, 1800);
    });
  });

  window.addEventListener("scroll", updateFromScroll, { passive: true });
  window.addEventListener("resize", updateFromScroll, { passive: true });

  applyStep(0);
  updateFromScroll();
}