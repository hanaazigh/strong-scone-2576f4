/* ============================================
   BABY BLOOM — Main JavaScript
   ============================================ */

'use strict';

/* ---- Sticky Navbar ---- */
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const current = window.scrollY;
  if (current > 80) {
    navbar.style.boxShadow = '0 4px 30px rgba(231, 114, 154, 0.15)';
  } else {
    navbar.style.boxShadow = '0 2px 20px rgba(231, 114, 154, 0.08)';
  }
  lastScroll = current;

  // Scroll-to-top visibility
  const scrollTopBtn = document.getElementById('scrollTop');
  if (current > 400) {
    scrollTopBtn.hidden = false;
  } else {
    scrollTopBtn.hidden = true;
  }
}, { passive: true });

/* ---- Scroll to top ---- */
document.getElementById('scrollTop')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---- Mobile hamburger ---- */
const hamburger = document.getElementById('hamburger');
const mainNav   = document.getElementById('mainNav');

hamburger?.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  mainNav.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

// Close nav on link click
mainNav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mainNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close nav on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger?.classList.remove('open');
    mainNav?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
  }
});

/* ---- Active nav link on scroll ---- */
const sections = document.querySelectorAll('section[id]');
const navLinks = mainNav?.querySelectorAll('a') ?? [];

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => sectionObserver.observe(s));

/* ---- Scroll-triggered animations ---- */
const animateObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger delay based on siblings
      const siblings = Array.from(entry.target.parentElement?.children ?? []);
      const idx = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('animated');
      }, idx * 80);
      animateObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('[data-animate]').forEach(el => animateObserver.observe(el));

/* ---- Cart Sidebar ---- */
const cartBtn     = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartClose   = document.getElementById('cartClose');
const cartOverlay = document.getElementById('cartOverlay');

function openCart() {
  cartSidebar.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => cartClose?.focus(), 50);
}

function closeCart() {
  cartSidebar.hidden = true;
  document.body.style.overflow = '';
  cartBtn?.focus();
}

cartBtn?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

// Trap focus in cart
cartSidebar?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

/* ---- Cart quantity buttons ---- */
document.querySelectorAll('.cart-item-qty button').forEach(btn => {
  btn.addEventListener('click', function () {
    const qtyEl = this.parentElement.querySelector('span');
    let qty = parseInt(qtyEl.textContent);
    if (this.textContent === '+') qty = Math.min(qty + 1, 99);
    if (this.textContent === '−') qty = Math.max(qty - 1, 1);
    qtyEl.textContent = qty;
    updateCartTotal();
  });
});

function updateCartTotal() {
  // Simple demo calculation
  const items = document.querySelectorAll('.cart-item');
  let total = 0;
  items.forEach(item => {
    const price = parseInt(item.querySelector('.cart-item-price span')?.textContent ?? '0');
    total += price;
  });
}

/* ---- Add to cart buttons ---- */
let cartCount = 5;
const cartCountEl = document.querySelector('.cart-count');

document.querySelectorAll('.add-cart').forEach(btn => {
  btn.addEventListener('click', function () {
    const card = this.closest('.product-card');
    const name = card?.querySelector('.product-name')?.textContent ?? 'المنتج';

    // Animate button
    this.style.transform = 'scale(0.8)';
    setTimeout(() => { this.style.transform = ''; }, 200);

    // Update cart count
    cartCount++;
    if (cartCountEl) cartCountEl.textContent = cartCount;

    // Animate badge
    if (cartCountEl) {
      cartCountEl.style.transform = 'scale(1.5)';
      setTimeout(() => { cartCountEl.style.transform = ''; }, 300);
    }

    showToast(`✅ تم إضافة "${name}" للسلة`);
  });
});

/* ---- Wishlist buttons ---- */
document.querySelectorAll('.wishlist-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    const active = this.textContent === '♥';
    this.textContent = active ? '♡' : '♥';
    this.style.color  = active ? '' : 'var(--pink-deep)';
    this.style.transform = 'scale(1.3)';
    setTimeout(() => { this.style.transform = ''; }, 300);

    const card = this.closest('.product-card');
    const name = card?.querySelector('.product-name')?.textContent ?? 'المنتج';
    showToast(active ? `💔 تم إزالة "${name}" من المفضلة` : `💖 تم إضافة "${name}" للمفضلة`);
  });
});

/* ---- Remove cart items ---- */
document.querySelectorAll('.remove-item').forEach(btn => {
  btn.addEventListener('click', function () {
    const item = this.closest('.cart-item');
    item.style.opacity = '0';
    item.style.transform = 'translateX(100%)';
    item.style.transition = 'all 0.3s';
    setTimeout(() => item.remove(), 300);
    showToast('🗑 تم حذف المنتج من السلة');
  });
});

/* ---- Product filter tabs ---- */
const filterTabs = document.querySelectorAll('.filter-tab');
const productCards = document.querySelectorAll('.product-card');

filterTabs.forEach(tab => {
  tab.addEventListener('click', function () {
    // Update active tab
    filterTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    this.classList.add('active');
    this.setAttribute('aria-selected', 'true');

    const filter = this.dataset.filter;

    productCards.forEach((card, i) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.style.transition = `opacity 0.3s ${i * 40}ms, transform 0.3s ${i * 40}ms`;
      if (show) {
        card.style.display = '';
        requestAnimationFrame(() => {
          card.style.opacity = '1';
          card.style.transform = '';
        });
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          if (card.dataset.category !== filter && filter !== 'all') {
            card.style.display = 'none';
          }
        }, 300 + i * 40);
      }
    });
  });
});

/* ---- Countdown Timer ---- */
function startCountdown(hours, minutes, seconds) {
  let total = hours * 3600 + minutes * 60 + seconds;

  const hEl = document.getElementById('hours');
  const mEl = document.getElementById('minutes');
  const sEl = document.getElementById('seconds');

  if (!hEl || !mEl || !sEl) return;

  const tick = () => {
    if (total <= 0) { total = 24 * 3600; }
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;

    hEl.textContent = String(h).padStart(2, '0');
    mEl.textContent = String(m).padStart(2, '0');
    sEl.textContent = String(s).padStart(2, '0');

    // Pulse on second change
    [hEl, mEl, sEl].forEach(el => {
      el.style.transform = 'scale(1.1)';
      setTimeout(() => { el.style.transform = ''; }, 150);
    });

    total--;
  };

  tick();
  return setInterval(tick, 1000);
}

startCountdown(12, 45, 30);

/* ---- Contact Form ---- */
document.querySelector('.contact-form')?.addEventListener('submit', function (e) {
  e.preventDefault();

  const name    = document.getElementById('name')?.value.trim();
  const email   = document.getElementById('email')?.value.trim();
  const message = document.getElementById('message')?.value.trim();

  if (!name || !email || !message) {
    showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
    return;
  }

  // Simulate send
  const btn = this.querySelector('.submit-btn');
  const originalText = btn.textContent;
  btn.textContent = '⏳ جاري الإرسال...';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = '✅ تم الإرسال!';
    showToast('💌 شكراً! سنتواصل معك قريباً');
    this.reset();
    setTimeout(() => {
      btn.textContent = originalText;
      btn.disabled = false;
    }, 3000);
  }, 1500);
});

/* ---- Newsletter ---- */
document.querySelector('.newsletter-form button')?.addEventListener('click', function () {
  const input = this.previousElementSibling;
  const email = input?.value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
    return;
  }

  showToast('🎉 تم اشتراكك بنجاح! ستحصل على أحدث العروض');
  if (input) input.value = '';
});

/* ---- Quick View ---- */
document.querySelectorAll('.quick-view').forEach(btn => {
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    const card = this.closest('.product-card');
    const name  = card?.querySelector('.product-name')?.textContent ?? '';
    const price = card?.querySelector('.price-new')?.textContent ?? '';
    const emoji = card?.querySelector('.product-emoji')?.textContent ?? '';
    showToast(`${emoji} ${name} — ${price}`);
  });
});

/* ---- Smooth scroll for anchor links ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ---- Continue shopping button ---- */
document.querySelector('.continue-btn')?.addEventListener('click', closeCart);

/* ---- Toast helper ---- */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

/* ---- Page load animation ---- */
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});