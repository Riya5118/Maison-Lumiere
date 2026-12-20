/* MAISON LUMIÈRE — storefront interactions + premium motion */
'use strict';

const products = [
  {id:1,name:'Éclat Diamond Ring',category:'Rings',price:1890,tag:'BESTSELLER',desc:'A luminous solitaire-inspired ring, designed to catch the light from every angle.',img:'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85'},
  {id:2,name:'Solstice Gold Hoops',category:'Earrings',price:680,tag:'NEW ARRIVAL',desc:'Sculptural gold hoops with a softly polished finish. An everyday icon, elevated.',img:'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'},
  {id:3,name:'Luna Tennis Bracelet',category:'Bracelets',price:1250,tag:'BESTSELLER',desc:'A delicate line of brilliance, crafted for effortless elegance from day to evening.',img:'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85'},
  {id:4,name:'Celeste Pendant',category:'Necklaces',price:940,tag:'LIMITED',desc:'A graceful pendant that rests close to the heart, made to become a treasured signature.',img:'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85'},
  {id:5,name:'Petal Diamond Band',category:'Rings',price:1120,tag:'',desc:'A delicate floral silhouette meets fine detailing in this romantic diamond band.',img:'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=900&q=85'},
  {id:6,name:'Aurelia Drop Earrings',category:'Earrings',price:790,tag:'',desc:'Elegant drops with a refined silhouette that brings a soft glow to every occasion.',img:'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85'},
  {id:7,name:'Serene Chain Necklace',category:'Necklaces',price:560,tag:'NEW ARRIVAL',desc:'A fine chain with timeless proportions. Beautiful alone, or layered your way.',img:'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85'},
  {id:8,name:'Amara Cuff',category:'Bracelets',price:870,tag:'',desc:'A modern open cuff with a warm golden finish and understated presence.',img:'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85'},
  {id:9,name:'Émeraude Royale Necklace',category:'Necklaces',price:2480,tag:'SIGNATURE',desc:'A statement necklace with an emerald-inspired centrepiece and timeless detailing.',img:'assets/royal-emerald-necklace.jpg'},
  {id:10,name:'The Verdant Pendant',category:'Necklaces',price:1680,tag:'NEW ARRIVAL',desc:'An oval emerald framed by delicate diamonds and set in warm gold.',img:'assets/emerald-pendant-product.jpg'},
  {id:11,name:'Aurelia Emerald Solitaire',category:'Rings',price:2150,tag:'LIMITED',desc:'A richly coloured emerald takes centre stage in a refined diamond-accented setting.',img:'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85'}
];

const slides = [
  {eyebrow:'THE EMERALD SIGNATURE',title:'A world of<br><em>rare</em><br>radiance.',text:'Discover extraordinary jewels, where deep emeralds meet the timeless brilliance of diamonds.',img:'assets/emerald-pendant-motion.gif'},
  {eyebrow:'A STUDY IN ELEGANCE',title:'Forever<br><em>begins</em><br>with a detail.',text:'Discover refined forms, precious details and pieces made to mark your most meaningful moments.',img:'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=2000&q=90'},
  {eyebrow:'THE SIGNATURE COLLECTION',title:'Made to<br><em>shine</em><br>in your own way.',text:'A collection of modern heirlooms, thoughtfully designed to be worn and loved for years.',img:'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=2000&q=90'}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const money = value => '$' + Number(value).toLocaleString('en-US');
let filter = 'All';
let cart = [];
let wishlist = [];
let visible = 8;
let slideIndex = 0;
let heroTimer = null;
let toastTimer = null;

function toast(message) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2300);
}

function updateCounts() {
  const cartCount = $('#cartCount');
  const wishCount = $('#wishCount');
  if (cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  if (wishCount) wishCount.textContent = wishlist.length;
}

function addCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.qty += 1;
  else cart.push({id, qty:1});
  updateCounts();
  toast('Added to your bag');
}

function toggleWish(id) {
  if (wishlist.includes(id)) wishlist = wishlist.filter(item => item !== id);
  else wishlist.push(id);
  updateCounts();
  renderProducts();
  toast(wishlist.includes(id) ? 'Saved to your wishlist' : 'Removed from wishlist');
}

function observeReveals(root=document) {
  const elements = $$('[data-reveal]', root);
  if (!('IntersectionObserver' in window)) {
    elements.forEach(element => element.classList.add('revealed'));
    return;
  }
  elements.forEach(element => {
    if (element.dataset.observed === 'true') return;
    element.dataset.observed = 'true';
    revealObserver.observe(element);
  });
}

const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:0.12, rootMargin:'0px 0px -35px 0px'}) : null;

function renderProducts() {
  const grid = $('#productGrid');
  if (!grid) return;
  let list = products.filter(product => filter === 'All' || product.category === filter);
  const sort = $('#sortSelect')?.value || 'featured';
  if (sort === 'low') list.sort((a,b) => a.price-b.price);
  if (sort === 'high') list.sort((a,b) => b.price-a.price);
  grid.innerHTML = list.slice(0, visible).map(product => `
    <article class="product-card" data-reveal>
      <div class="product-image-wrap" data-view="${product.id}" role="button" tabindex="0" aria-label="View ${product.name}">
        <img src="${product.img}" alt="${product.name}" loading="lazy" onerror="this.style.opacity='.25'">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ''}
        <button class="heart-btn ${wishlist.includes(product.id) ? 'saved' : ''}" data-wish="${product.id}" aria-label="${wishlist.includes(product.id) ? 'Remove' : 'Add'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist">${wishlist.includes(product.id) ? '♥' : '♡'}</button>
        <button class="quick-add" data-add="${product.id}">QUICK ADD ＋</button>
      </div>
      <div class="product-info"><h3>${product.name}</h3><p>${product.category}</p><div class="product-price">${money(product.price)}</div></div>
    </article>`).join('');
  const loadMore = $('#loadMore');
  if (loadMore) loadMore.hidden = list.length <= visible;
  observeReveals(grid);
}

function setFilter(nextFilter) {
  filter = nextFilter;
  visible = 8;
  $$('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === filter));
  renderProducts();
}

function openDrawer(type) {
  const title = $('#drawerTitle');
  const content = $('#drawerContent');
  const footer = $('#drawerFooter');
  if (!title || !content || !footer) return;
  title.textContent = type === 'cart' ? 'Your bag' : type === 'wishlist' ? 'Your wishlist' : type === 'search' ? 'Discover pieces' : 'Your account';

  if (type === 'account') {
    content.innerHTML = '<div class="empty-state"><h3 style="font:26px var(--serif);color:var(--emerald)">Welcome to our world.</h3><p>Account services can be connected when a secure backend is added.</p></div>';
    footer.innerHTML = '';
  } else if (type === 'search') {
    content.innerHTML = '<div class="drawer-search"><label for="storeSearch">SEARCH THE COLLECTION</label><input id="storeSearch" type="search" placeholder="Try rings, necklaces..." autocomplete="off"><div class="search-results" id="searchResults"></div></div>';
    footer.innerHTML = '';
    $('#storeSearch')?.addEventListener('input', event => renderSearchResults(event.target.value));
    renderSearchResults('');
  } else {
    const items = type === 'cart' ? cart : wishlist.map(id => ({id,qty:1}));
    content.innerHTML = items.length ? items.map(item => {
      const product = products.find(p => p.id === item.id);
      if (!product) return '';
      return `<div class="drawer-item"><img src="${product.img}" alt="${product.name}"><div><h4>${product.name}</h4><p>${money(product.price)}${type === 'cart' ? ` · Qty ${item.qty}` : ''}</p>${type === 'cart' ? `<div class="quantity-control"><button data-qty="-1" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="1" data-id="${item.id}" aria-label="Increase quantity">＋</button></div>` : ''}<button data-remove="${item.id}" data-type="${type}">Remove</button></div></div>`;
    }).join('') : `<div class="empty-state">Your ${type === 'cart' ? 'bag' : 'wishlist'} is waiting for something beautiful.<br><br><a class="text-link" href="#products" id="drawerShop">DISCOVER THE COLLECTION ↗</a></div>`;
    const subtotal = cart.reduce((sum,item) => sum + (products.find(p => p.id === item.id)?.price || 0) * item.qty, 0);
    footer.innerHTML = type === 'cart' && cart.length ? `<div class="total"><span>SUBTOTAL</span><strong>${money(subtotal)}</strong></div><button id="checkoutBtn">CONTINUE TO CHECKOUT ↗</button><p class="checkout-note">Demo storefront — no payment is collected.</p>` : '';
  }
  $('#overlay')?.classList.add('show');
  $('#drawer')?.classList.add('open');
  document.body.classList.add('drawer-open');
}

function closeDrawer() {
  $('#overlay')?.classList.remove('show');
  $('#drawer')?.classList.remove('open');
  document.body.classList.remove('drawer-open');
}

function renderSearchResults(query) {
  const results = $('#searchResults');
  if (!results) return;
  const term = query.trim().toLowerCase();
  const matches = products.filter(p => !term || `${p.name} ${p.category}`.toLowerCase().includes(term)).slice(0,6);
  results.innerHTML = matches.length ? matches.map(p => `<button class="search-result" data-view="${p.id}"><img src="${p.img}" alt=""><span><strong>${p.name}</strong><small>${p.category} · ${money(p.price)}</small></span><b>↗</b></button>`).join('') : '<p class="no-results">No pieces found. Try another search.</p>';
}

function openProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  $('#modalContent').innerHTML = `<div class="modal-layout"><img src="${product.img}" alt="${product.name}"><div><span class="eyebrow">${product.category.toUpperCase()} · MAISON LUMIÈRE</span><h2>${product.name}</h2><p>${product.desc}</p><div class="modal-price">${money(product.price)}</div><button data-add="${product.id}">ADD TO BAG ＋</button><p class="modal-note">Complimentary shipping · Gift-ready packaging</p></div></div>`;
  $('#modalBackdrop')?.classList.add('show');
  document.body.classList.add('modal-open');
}

function closeModal() {
  $('#modalBackdrop')?.classList.remove('show');
  document.body.classList.remove('modal-open');
}

function changeSlide(direction=1) {
  const nextIndex = (slideIndex + direction + slides.length) % slides.length;
  const slide = slides[nextIndex];
  const hero = $('.hero');
  const imageA = $('#heroImageA');
  const imageB = $('#heroImageB');
  const eyebrow = $('#heroEyebrow');
  const title = $('#heroTitle');
  const text = $('#heroText');
  const pagination = $$('.hero-pagination span');

  // Two-image crossfade is used when both image elements exist; otherwise use the background image.
  if (imageA && imageB) {
    const active = imageA.classList.contains('active') ? imageA : imageB;
    const incoming = active === imageA ? imageB : imageA;
    const preload = new Image();
    preload.onload = () => {
      incoming.src = slide.img;
      requestAnimationFrame(() => {
        incoming.classList.add('active');
        active.classList.remove('active');
      });
    };
    preload.onerror = () => { if (hero) hero.style.backgroundImage = `url("${slide.img}")`; };
    preload.src = slide.img;
  } else {
    const image = $('#heroImage');
    if (image) image.style.backgroundImage = `url("${slide.img}")`;
  }

  const copy = $('.hero-copy');
  copy?.classList.add('fade-out');
  window.setTimeout(() => {
    if (eyebrow) eyebrow.textContent = slide.eyebrow;
    if (title) title.innerHTML = slide.title;
    if (text) text.textContent = slide.text;
    copy?.classList.remove('fade-out');
  }, 320);
  slideIndex = nextIndex;
  pagination.forEach((dot,index) => dot.classList.toggle('active', index === slideIndex));
}

function startHeroAutoplay() {
  clearInterval(heroTimer);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroTimer = setInterval(() => changeSlide(1), 6500);
  }
}

function initFeaturedCarousel() {
  const track = $('#featuredTrack');
  const previous = $('#featuredPrev');
  const next = $('#featuredNext');
  const progress = $('#featuredProgress');
  if (!track || !previous || !next || !progress) return;
  const cards = $$('.featured-card', track);
  let index = 0;
  let autoplay;
  const visibleCards = () => window.innerWidth <= 560 ? 1 : window.innerWidth <= 900 ? 2 : 4;
  const maxIndex = () => Math.max(0, cards.length - visibleCards());
  function update() {
    index = Math.min(index, maxIndex());
    const width = cards[0]?.getBoundingClientRect().width || 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    track.style.transform = `translateX(-${index * (width + gap)}px)`;
    progress.style.width = `${((index + 1) / (maxIndex() + 1)) * 100}%`;
    previous.disabled = index === 0;
    next.disabled = index === maxIndex();
  }
  function move(direction) {
    index += direction;
    if (index > maxIndex()) index = 0;
    if (index < 0) index = maxIndex();
    update();
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  window.addEventListener('resize', update);
  track.addEventListener('mouseenter', () => clearInterval(autoplay));
  track.addEventListener('mouseleave', start);
  function start() {
    clearInterval(autoplay);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) autoplay = setInterval(() => move(1), 5200);
  }
  let touchStart = 0;
  track.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, {passive:true});
  track.addEventListener('touchend', event => {
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
  }, {passive:true});
  update();
  start();
}

function initRevealAnimations() {
  $$('.category-card, .featured-card, .section-heading, .story-copy, .bridal-section, .newsletter').forEach(element => element.setAttribute('data-reveal',''));
  observeReveals();
}

function init() {
  renderProducts();
  initRevealAnimations();
  initFeaturedCarousel();
  startHeroAutoplay();

  $('#heroPrev')?.addEventListener('click', () => { changeSlide(-1); startHeroAutoplay(); });
  $('#heroNext')?.addEventListener('click', () => { changeSlide(1); startHeroAutoplay(); });
  $('#sortSelect')?.addEventListener('change', renderProducts);
  $('#loadMore')?.addEventListener('click', () => { visible += 4; renderProducts(); });
  $('#clearFilter')?.addEventListener('click', event => { event.preventDefault(); setFilter('All'); });
  $$('.filter').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));

  $('#mobileMenu')?.addEventListener('click', () => $('#mainNav')?.classList.toggle('open'));
  $('#mainNav')?.addEventListener('click', event => { if (event.target.closest('a')) $('#mainNav').classList.remove('open'); });
  $('#closeDrawer')?.addEventListener('click', closeDrawer);
  $('#overlay')?.addEventListener('click', closeDrawer);
  $('#modalClose')?.addEventListener('click', closeModal);
  $('#modalBackdrop')?.addEventListener('click', event => { if (event.target === $('#modalBackdrop')) closeModal(); });

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) { addCart(Number(add.dataset.add)); return; }
    const wish = event.target.closest('[data-wish]');
    if (wish) { event.stopPropagation(); toggleWish(Number(wish.dataset.wish)); return; }
    const view = event.target.closest('[data-view]');
    if (view) { openProduct(Number(view.dataset.view)); return; }
    const open = event.target.closest('[data-open]');
    if (open) { openDrawer(open.dataset.open); return; }
    const remove = event.target.closest('[data-remove]');
    if (remove) {
      const id = Number(remove.dataset.remove);
      if (remove.dataset.type === 'cart') cart = cart.filter(item => item.id !== id);
      else wishlist = wishlist.filter(item => item !== id);
      updateCounts(); openDrawer(remove.dataset.type); return;
    }
    const quantity = event.target.closest('[data-qty]');
    if (quantity) {
      const item = cart.find(entry => entry.id === Number(quantity.dataset.id));
      if (item) item.qty = Math.max(1, item.qty + Number(quantity.dataset.qty));
      updateCounts(); openDrawer('cart'); return;
    }
    const category = event.target.closest('[data-jump-filter], [data-category]');
    if (category) {
      const target = category.dataset.jumpFilter || category.dataset.category;
      if (target) setFilter(target);
    }
    if (event.target.id === 'checkoutBtn') toast('Checkout preview only — no payment is processed.');
    if (event.target.id === 'drawerShop') closeDrawer();
  });

  $('#newsletterForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const message = $('#newsletterMessage');
    if (message) message.textContent = 'Thank you — you are now on the list.';
    event.target.reset();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeDrawer(); closeModal(); }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-view]')) {
      event.preventDefault(); openProduct(Number(event.target.dataset.view));
    }
  });
  updateCounts();
}

document.addEventListener('DOMContentLoaded', init);
