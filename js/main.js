/* =========================================================
   Crochet con Kalis — Interacciones
   ========================================================= */

"use strict";

/* ---------------------------------------------------------
   CONFIGURACIÓN — cambia aquí tus datos reales
   --------------------------------------------------------- */
const CONFIG = {
  whatsapp: "5350100149",          // número sin +, espacios ni guiones
  email: "hola@crochetconkalis.com",
  instagram: "https://www.instagram.com/",
  pinterest: "https://www.pinterest.com/",
  facebook: "https://www.facebook.com/"
};

const CART_KEY = "kalis_cart_v1";

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

const money = (value) => `$${Number(value).toFixed(2)} USD`;

/* ---------------------------------------------------------
   Referencias del DOM
   --------------------------------------------------------- */
const header = $(".site-header");
const nav = $("#main-nav");
const menuBtn = $("#btn-menu");
const cartBtn = $("#btn-cart");
const cartCount = $("#cart-count");
const cartDrawer = $("#cart-drawer");
const overlay = $("#overlay");
const cartList = $("#cart-list");
const cartEmpty = $("#cart-empty");
const cartFoot = $("#cart-foot");
const cartTotal = $("#cart-total");
const btnCloseCart = $("#btn-close-cart");
const btnCheckout = $("#btn-checkout");
const btnContinue = $("#btn-continue");
const btnEmptyShop = $("#btn-empty-shop");
const searchModal = $("#search-modal");
const searchInput = $("#search-input");
const searchResults = $("#search-results");
const searchHint = $("#search-hint");
const btnSearch = $("#btn-search");
const btnCloseSearch = $("#btn-close-search");
const toastEl = $("#toast");
const newsletterForm = $("#newsletter-form");
const newsletterEmail = $("#newsletter-email");
const newsletterMsg = $("#newsletter-msg");

/* ---------------------------------------------------------
   Catálogo (se lee de las tarjetas del HTML)
   --------------------------------------------------------- */
const CATEGORY_LABELS = {
  tops: "Tops",
  bikinis: "Bikinis",
  bolsos: "Bolsos"
};

const PRODUCTS = $$(".product-card").map((card) => ({
  id: card.dataset.id,
  name: card.dataset.name,
  price: Number(card.dataset.price),
  category: card.dataset.category,
  categoryLabel: CATEGORY_LABELS[card.dataset.category] || "",
  image: card.dataset.image
}));

const findProduct = (id) => PRODUCTS.find((product) => product.id === id);

/* ---------------------------------------------------------
   Carrito
   --------------------------------------------------------- */
let cart = loadCart();
let lastFocusedElement = null;

function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((item) => item && typeof item.id === "string" && Number.isFinite(Number(item.qty)))
      .map((item) => ({ id: item.id, qty: Math.max(1, Math.floor(Number(item.qty))) }))
      .filter((item) => findProduct(item.id));
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    /* Si el navegador bloquea el almacenamiento, el carrito sigue en memoria. */
  }
}

function cartTotalValue() {
  return cart.reduce((sum, item) => {
    const product = findProduct(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function animateCount() {
  cartCount.classList.remove("is-bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("is-bump");
}

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  cartCount.textContent = totalQty;
  cartCount.hidden = totalQty === 0;
  cartBtn.setAttribute(
    "aria-label",
    totalQty > 0
      ? `Abrir carrito, ${totalQty} ${totalQty === 1 ? "artículo" : "artículos"}`
      : "Abrir carrito de compras"
  );

  if (!cart.length) {
    cartEmpty.hidden = false;
    cartList.hidden = true;
    cartFoot.hidden = true;
    cartList.innerHTML = "";
    cartTotal.textContent = money(0);
    return;
  }

  cartEmpty.hidden = true;
  cartList.hidden = false;
  cartFoot.hidden = false;

  cartList.innerHTML = cart
    .map((item) => {
      const product = findProduct(item.id);
      if (!product) return "";
      return `
        <li class="cart-item" data-id="${product.id}">
          <img src="${product.image}" alt="${product.name}" width="72" height="86" loading="lazy">
          <div class="cart-item-info">
            <p class="cart-item-name">${product.name}</p>
            <p class="cart-item-price">${money(product.price)} c/u</p>
            <div class="qty">
              <button type="button" data-qty="-1" aria-label="Quitar una unidad de ${product.name}">−</button>
              <span aria-label="Cantidad">${item.qty}</span>
              <button type="button" data-qty="1" aria-label="Agregar una unidad de ${product.name}">+</button>
            </div>
          </div>
          <div class="cart-item-end">
            <strong>${money(product.price * item.qty)}</strong>
            <button type="button" class="remove" data-remove aria-label="Eliminar ${product.name} del carrito">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
          </div>
        </li>`;
    })
    .join("");

  cartTotal.textContent = money(cartTotalValue());
}

function addToCart(id) {
  const product = findProduct(id);
  if (!product) return;

  const item = cart.find((entry) => entry.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });

  saveCart();
  renderCart();
  animateCount();
  showToast(`${product.name} se agregó al carrito`);
}

function changeQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((entry) => entry.id !== id);

  saveCart();
  renderCart();
  animateCount();
}

function removeFromCart(id) {
  cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderCart();
}

function buildOrderMessage() {
  const lines = cart.map((item) => {
    const product = findProduct(item.id);
    return `• ${item.qty} × ${product.name} — ${money(product.price * item.qty)}`;
  });

  return [
    "¡Hola Crochet con Kalis! 👋",
    "Quiero hacer este pedido:",
    "",
    ...lines,
    "",
    `Total: ${money(cartTotalValue())}`,
    "",
    "¿Me confirmas disponibilidad y envío? ¡Gracias!"
  ].join("\n");
}

function checkout() {
  if (!cart.length) {
    showToast("Tu carrito está vacío");
    return;
  }

  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildOrderMessage())}`;
  window.open(url, "_blank", "noopener");
}

/* ---------------------------------------------------------
   Abrir / cerrar carrito
   --------------------------------------------------------- */
function openCart() {
  closeSearch(false);
  toastEl.classList.remove("is-visible");
  window.clearTimeout(toastTimer);
  lastFocusedElement = document.activeElement;
  overlay.hidden = false;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  btnCloseCart.focus();
}

function closeCart(returnFocus = true) {
  overlay.hidden = true;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  if (!searchModal.classList.contains("is-open")) document.body.classList.remove("no-scroll");
  if (returnFocus && lastFocusedElement) lastFocusedElement.focus();
}

/* ---------------------------------------------------------
   Buscador
   --------------------------------------------------------- */
function renderSearch(query) {
  const term = query.trim().toLowerCase();

  if (!term) {
    searchHint.textContent = "Escribe para encontrar tu próxima pieza.";
    searchResults.innerHTML = "";
    return;
  }

  const matches = PRODUCTS.filter((product) =>
    `${product.name} ${product.categoryLabel} ${product.category}`
      .toLowerCase()
      .includes(term)
  );

  if (!matches.length) {
    searchHint.textContent = "No encontramos piezas con ese nombre. Prueba con «top», «bikini» o «bolso».";
    searchResults.innerHTML = "";
    return;
  }

  searchHint.textContent = `${matches.length} ${matches.length === 1 ? "pieza encontrada" : "piezas encontradas"}`;

  searchResults.innerHTML = matches
    .map(
      (product) => `
      <article class="search-card">
        <img src="${product.image}" alt="${product.name}" width="74" height="82" loading="lazy">
        <div class="search-card-info">
          <h3>${product.name}</h3>
          <p class="price">${money(product.price)}</p>
          <button type="button" class="search-goto" data-goto="${product.id}">Ver en la tienda</button>
        </div>
        <button type="button" class="btn btn-dark" data-add="${product.id}">Agregar</button>
      </article>`
    )
    .join("");
}

function openSearch() {
  closeCart(false);
  toastEl.classList.remove("is-visible");
  window.clearTimeout(toastTimer);
  lastFocusedElement = document.activeElement;
  searchInput.value = "";
  renderSearch("");
  searchModal.classList.add("is-open");
  searchModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  searchInput.focus();
}

function closeSearch(returnFocus = true) {
  searchModal.classList.remove("is-open");
  searchModal.setAttribute("aria-hidden", "true");
  if (!cartDrawer.classList.contains("is-open")) document.body.classList.remove("no-scroll");
  if (returnFocus && lastFocusedElement) lastFocusedElement.focus();
}

function goToProduct(id) {
  closeSearch(false);
  setFilter("all");

  const card = $(`.product-card[data-id="${id}"]`);
  if (!card) return;

  window.setTimeout(() => {
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
  }, 240);
}

/* ---------------------------------------------------------
   Filtros
   --------------------------------------------------------- */
function setFilter(filter) {
  $$(".filter").forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  $$(".product-card").forEach((card) => {
    const show = filter === "all" || card.dataset.category === filter;
    card.classList.toggle("is-hidden", !show);
  });
}

/* ---------------------------------------------------------
   Menú móvil
   --------------------------------------------------------- */
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

/* ---------------------------------------------------------
   Avisos
   --------------------------------------------------------- */
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
}

/* ---------------------------------------------------------
   Aplicar CONFIG a los enlaces
   --------------------------------------------------------- */
function applyConfig() {
  $$("a[data-wa]").forEach((link) => {
    const message = link.dataset.waText || "¡Hola! Me gustaría saber más sobre tus tejidos.";
    link.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  });

  $$("a[data-email]").forEach((link) => {
    link.href = `mailto:${CONFIG.email}`;
  });

  $$("a[data-social]").forEach((link) => {
    const url = CONFIG[link.dataset.social];
    if (url) link.href = url;
  });
}

/* ---------------------------------------------------------
   Navegación activa y sombra del header
   --------------------------------------------------------- */
const navLinks = $$(".main-nav a");
const sections = ["inicio", "tienda", "sobre-mi", "contacto"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

let ticking = false;
let navTimer = null;

function updateActiveNav() {
  const position = window.scrollY + 170;
  let current = sections[0] ? sections[0].id : "inicio";

  sections.forEach((section) => {
    if (section.offsetTop <= position) current = section.id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${current}`);
  });
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    updateActiveNav();
    ticking = false;
  });

  window.clearTimeout(navTimer);
  navTimer = window.setTimeout(updateActiveNav, 150);
}

/* ---------------------------------------------------------
   Suscripción (sin backend por ahora)
   --------------------------------------------------------- */
function handleNewsletter(event) {
  event.preventDefault();
  const email = newsletterEmail.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!valid) {
    newsletterMsg.textContent = "Escribe un correo electrónico válido.";
    newsletterMsg.classList.add("is-error");
    newsletterEmail.focus();
    return;
  }

  newsletterMsg.classList.remove("is-error");
  newsletterMsg.textContent = "¡Gracias! Pronto recibirás nuestras novedades.";
  newsletterForm.reset();
  showToast("¡Suscripción registrada!");
}

/* ---------------------------------------------------------
   Eventos
   --------------------------------------------------------- */
function init() {
  document.documentElement.classList.add("anim-ready");
  applyConfig();

  /* Estado inicial del carrito */
  cart = cart.filter((item) => findProduct(item.id));
  renderCart();

  /* Año del footer */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* Header */
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menú móvil */
  menuBtn.addEventListener("click", () => {
    setMenu(!nav.classList.contains("is-open"));
  });
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  /* Carrito */
  cartBtn.addEventListener("click", openCart);
  btnCloseCart.addEventListener("click", () => closeCart());
  overlay.addEventListener("click", () => closeCart());
  btnContinue.addEventListener("click", () => {
    closeCart(false);
    $("#tienda").scrollIntoView({ behavior: "smooth" });
  });
  btnEmptyShop.addEventListener("click", () => {
    closeCart(false);
    $("#tienda").scrollIntoView({ behavior: "smooth" });
  });
  btnCheckout.addEventListener("click", checkout);

  cartList.addEventListener("click", (event) => {
    const item = event.target.closest(".cart-item");
    if (!item) return;
    const id = item.dataset.id;

    if (event.target.closest("[data-remove]")) {
      removeFromCart(id);
      return;
    }

    const qtyButton = event.target.closest("[data-qty]");
    if (qtyButton) changeQty(id, Number(qtyButton.dataset.qty));
  });

  /* Agregar al carrito (tarjetas y resultados de búsqueda) */
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (!addButton) return;
    event.preventDefault();
    addToCart(addButton.dataset.add);
  });

  /* Buscador */
  btnSearch.addEventListener("click", openSearch);
  btnCloseSearch.addEventListener("click", () => closeSearch());
  searchInput.addEventListener("input", () => renderSearch(searchInput.value));
  searchResults.addEventListener("click", (event) => {
    const goto = event.target.closest("[data-goto]");
    if (!goto) return;
    event.preventDefault();
    goToProduct(goto.dataset.goto);
  });

  /* Filtros */
  $$(".filter").forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
  });

  /* Newsletter */
  newsletterForm.addEventListener("submit", handleNewsletter);
  newsletterEmail.addEventListener("input", () => {
    newsletterMsg.textContent = "";
    newsletterMsg.classList.remove("is-error");
  });

  /* Cuenta (próximamente) */
  $("#btn-user").addEventListener("click", () => {
    showToast("Muy pronto podrás crear tu cuenta ✨");
  });

  /* Escape y foco atrapado en capas abiertas */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (searchModal.classList.contains("is-open")) closeSearch();
      else if (cartDrawer.classList.contains("is-open")) closeCart();
      else if (nav.classList.contains("is-open")) setMenu(false);
      return;
    }

    if (event.key !== "Tab") return;

    const layer = searchModal.classList.contains("is-open")
      ? searchModal
      : cartDrawer.classList.contains("is-open")
        ? cartDrawer
        : null;
    if (!layer) return;

    const focusables = $$(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      layer
    ).filter((element) => element.offsetParent !== null);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Cerrar el menú móvil si se agranda la ventana */
  window.addEventListener("resize", () => {
    if (window.innerWidth > 820 && nav.classList.contains("is-open")) setMenu(false);
  });

  /* Animaciones de aparición */
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("in-view"));
  }
}

document.addEventListener("DOMContentLoaded", init);
