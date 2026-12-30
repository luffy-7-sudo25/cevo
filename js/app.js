/* CEVO. Copyright (c) 2026 Mohammad Yazan Hassanein. All rights reserved. */
/* CEVO – single page app in plain JavaScript (hash routing, no build step needed) */
'use strict';

/* ---------- Settings ---------- */
// true  = high quality photos from Unsplash (needs internet; falls back to the local copy)
// false = always use the copies in assets/images
const USE_ONLINE_PHOTOS = true;

/* ---------- Saved state ---------- */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('cevo.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cevo.' + k, JSON.stringify(v)); } catch { /* storage is blocked: keep state in memory */ } }
};
const NEW_USER = { first: 'Guest', last: '', phone: '', email: '', photo: '', gender: 'Prefer not to say', dob: '2000-01-01', location: 'Gaza' };
const state = {
  loggedIn: store.get('loggedIn', false),
  user: store.get('user', { ...NEW_USER }),
  favs: store.get('favs', ['burger-corner', 'smile-dental', 'code-academy']),
  cart: store.get('cart', []),
  orders: store.get('orders', [
    { id: 2456, img: 'burger', title: 'Classic Beef Burger', by: 'Burger Corner', when: 'Jan 18, 10:00 AM', price: 9, status: 'Active' },
    { id: 2455, img: 'smile', title: 'Dental cleaning', by: 'Smile Dental', when: 'Jan 20, 10:30 AM', price: 20, status: 'Active' },
    { id: 2454, img: 'fashion', title: 'Yellow Two-piece Set', by: 'Lina Fashion', when: 'Jan 12, 4:00 PM', price: 35, status: 'Completed' },
    { id: 2453, img: 'code', title: 'Python Basics', by: 'Code Academy', when: 'Jan 8, 9:00 AM', price: 200, status: 'Canceled' }
  ]),
  theme: store.get('theme', 'light')
};
const save = k => store.set(k, state[k]);

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), modal = $('#modal');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n;

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>',
  heart: '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  pin: '<path d="M12 22c5-6 8-9 8-13a8 8 0 0 0-16 0c0 4 3 7 8 13z"/><circle cx="12" cy="9" r="3"/>',
  phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  star: '<path d="M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 13v7h14v-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', out: '<path d="M9 4H4v16h5M15 8l4 4-4 4M19 12H9"/>',
  cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', bank: '<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18"/>'
};
const icon = (n, cls = 'h-5 w-5', fill = 'none') => `<svg class="${cls}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const localPhoto = k => `assets/images/${k}.jpg`;
const photoUrl = (k, w) => USE_ONLINE_PHOTOS ? `https://images.unsplash.com/photo-${PHOTOS[k]}?auto=format&fit=crop&w=${w}&q=80` : localPhoto(k);
const photo = (k, cls, w = 600, alt = '') => `<img src="${photoUrl(k, w)}" data-local="${localPhoto(k)}" alt="${esc(alt)}" loading="lazy" class="photo ${cls}">`;
// If an online photo cannot load, switch to the local copy once
document.addEventListener('error', e => {
  const i = e.target;
  if (i.tagName === 'IMG' && i.dataset.local) { i.src = i.dataset.local; delete i.dataset.local; }
}, true);

const stars = (r, n) => `<span class="inline-flex items-center gap-1 text-sm font-semibold">${icon('star', 'h-4 w-4 text-star', 'currentColor')}${r}${n ? `<span class="font-normal text-muted">(${n} reviews)</span>` : ''}</span>`;
const secHead = (t, href) => `<div class="mb-3 mt-8 flex items-baseline justify-between gap-4"><h2 class="h-sec">${t}</h2>${href ? `<a class="see-all" href="${href}">See all<span class="sr-only"> ${t}</span></a>` : ''}</div>`;
// Profile picture: the provider photo when there is one, otherwise the person's initials
const avatar = cls => {
  const u = state.user, ini = ((u.first || '?')[0] + (u.last ? u.last[0] : '')).toUpperCase();
  return /^https:/.test(u.photo || '') ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer" class="photo rounded-full ${cls}">`
    : `<span class="inline-flex items-center justify-center rounded-full bg-fill font-bold text-white ${cls}" aria-hidden="true">${esc(ini)}</span>`;
};
const backBtn = (light) => `<button type="button" data-act="back" class="icon-btn ${light ? 'shadow-card' : ''}" aria-label="Back">${icon('back')}</button>`;
const favBtn = id => { const on = state.favs.includes(id); return `<button type="button" data-fav="${id}" aria-pressed="${on}" aria-label="Save ${esc(PLACES[id].name)}" class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card transition hover:scale-105 ${on ? 'text-red-600' : 'text-slate-500'}">${icon('heart', 'h-5 w-5', on ? 'currentColor' : 'none')}</button>`; };

const placeCard = p => `
  <article class="surface relative overflow-hidden transition hover:-translate-y-0.5">
    <a href="#/place/${p.id}" class="block">
      ${photo(p.img, 'aspect-[16/10] w-full rounded-2xl', 600, p.name)}
      <div class="p-3">
        <h3 class="truncate font-semibold">${p.name}</h3>
        <p class="truncate text-sm text-muted">${p.type}</p>
        <p class="mt-3 flex items-center justify-between gap-2 text-sm text-muted"><span class="flex min-w-0 items-center gap-1">${icon('pin', 'h-4 w-4 shrink-0 text-brand')}<span class="truncate">${p.loc}</span></span><span class="text-ink">${stars(p.rating)}</span></p>
      </div>
    </a>
    <div class="absolute right-2 top-2">${favBtn(p.id)}</div>
  </article>`;
const productCard = p => `
  <article class="surface flex flex-col overflow-hidden">
    <a href="#/product/${p.id}" class="block">${photo(p.img, 'aspect-[16/10] w-full rounded-2xl', 600, p.name)}<h3 class="px-3 pt-3 text-sm font-semibold md:text-base">${p.name}</h3></a>
    <div class="mt-auto flex items-center justify-between p-3"><span class="text-lg font-bold text-brand">${money(p.price)}</span><button type="button" class="btn-sm" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">Add</button></div>
  </article>`;
const personRow = id => { const d = PEOPLE[id]; return `
  <a href="#/person/${id}" class="surface flex items-center gap-4 p-3 transition hover:border-brand">
    ${photo(d.img, 'h-14 w-14 shrink-0 rounded-full object-top', 200, d.name)}
    <span class="min-w-0 flex-1"><span class="block truncate font-semibold">${d.name}</span><span class="flex flex-wrap items-center gap-x-3 text-sm text-muted">${d.role} <span class="text-ink">${stars(d.rating)}</span></span></span>
    <span class="btn-sm">View profile</span></a>`; };
const courseRow = id => { const c = COURSES[id]; return `
  <a href="#/course/${id}" class="surface flex items-center gap-4 p-3 transition hover:border-brand">
    ${photo(c.img, 'h-20 w-20 shrink-0 rounded-xl', 300, c.name)}
    <span class="min-w-0 flex-1"><span class="block font-semibold">${c.name}</span><span class="block text-sm text-muted">${c.level} · ${c.weeks} weeks · ${c.mode}</span><span class="mt-1 block font-bold text-brand">${money(c.price)}</span></span>
    <span class="btn-sm hidden sm:inline-flex">View details</span></a>`; };
const reviewCard = (r, text) => `
  <li class="surface p-4"><div class="flex items-center gap-3">${photo(r.img, 'h-10 w-10 rounded-full object-top', 120, '')}<div class="flex-1"><p class="font-semibold">${r.name}</p><p class="text-xs text-muted">${r.date}</p></div><span class="tracking-widest text-star" role="img" aria-label="5 out of 5 stars">★★★★★</span></div><p class="mt-3 text-sm">${text || r.text}</p></li>`;
const chips = (a, name) => `<div class="grid grid-cols-2 gap-3 md:grid-cols-4" data-single="${name}">${a.map((t, i) => `<button type="button" class="slot min-h-[3rem]" aria-pressed="${!i}" data-value="${esc(t)}">${t}</button>`).join('')}</div>`;
const about = t => `<div class="surface mt-6 p-4 md:p-5"><h2 class="font-bold">About</h2><p class="mt-1 text-muted">${t}</p></div>`;
const gallery = a => `<div class="grid grid-cols-3 gap-3">${a.map(k => photo(k, 'aspect-square w-full rounded-2xl md:aspect-[4/3]', 600, '')).join('')}</div>`;
const circles = a => `<div class="grid grid-cols-4 gap-3">${a.map(([k, t]) => `<div class="rounded-2xl border border-line bg-card px-1 py-3 text-center">${photo(k, 'mx-auto h-14 w-14 rounded-full object-top', 200, '')}<p class="mt-2 text-xs font-semibold sm:text-sm">${t}</p></div>`).join('')}</div>`;

const profileHead = o => `
  <section class="relative">
    ${photo(o.cover, 'h-44 w-full md:h-64', 1400, '')}<div class="absolute inset-0 bg-teal-950/40"></div>
    <div class="absolute inset-x-0 top-0 mx-auto flex max-w-6xl justify-between p-5 md:px-6">${backBtn(1)}${o.fav ? favBtn(o.fav) : ''}</div>
  </section>
  <div class="relative z-10 -mt-16 text-center">
    ${photo(o.img, 'mx-auto h-32 w-32 rounded-full border-8 border-page object-top', 400, o.name)}
    <h1 class="mt-3 px-5 text-2xl font-bold md:text-3xl">${o.name}</h1>
    <p class="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-muted">${stars(o.rating, o.reviews)}<span>${o.sub}</span></p>
    <div class="mt-4 flex justify-center gap-2 px-5">${o.btns.map(([i, t]) => `<button type="button" class="pill flex-1 sm:flex-none sm:px-6" data-contact="${t}">${icon(i, 'h-4 w-4')}${t}</button>`).join('')}</div>
  </div>`;

/* ---------- Booking block ---------- */
const nextDays = () => { const a = [], d = new Date(); while (a.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) a.push(new Date(d)); } return a; };
const fmtDay = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const booking = (o) => `
  <form data-form="booking" data-title="${esc(o.title)}" data-by="${esc(o.by)}" data-img="${o.img}" data-price="${o.price}">
    ${secHead('Availability')}
    <div class="grid grid-cols-6 gap-2 md:max-w-2xl md:gap-3" data-single="day">${nextDays().map((d, i) => `<button type="button" class="slot py-3" aria-pressed="${!i}" data-value="${fmtDay(d)}"><span class="block text-xs font-medium opacity-80">${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="block text-lg font-bold">${d.getDate()}</span></button>`).join('')}</div>
    <div class="mt-4 grid grid-cols-3 gap-2 md:max-w-2xl md:gap-3" data-single="time">${['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'].map((t, i) => `<button type="button" class="slot" aria-pressed="${i === 1}" data-value="${t}" ${i === 4 ? 'disabled' : ''}>${t}</button>`).join('')}</div>
    ${o.where ? `<div class="mt-4 grid grid-cols-2 gap-3 md:max-w-2xl" data-single="where"><button type="button" class="slot" aria-pressed="true" data-value="At shop">At shop</button><button type="button" class="slot" aria-pressed="false" data-value="Home service">Home service</button></div>` : ''}
    <p data-summary class="mt-4 rounded-2xl bg-tint px-4 py-3 text-center text-sm font-semibold text-brand md:max-w-2xl" aria-live="polite"></p>
    <button class="btn mt-4 w-full md:max-w-2xl">Book appointment now</button>
  </form>`;
function updateSummary(f) {
  const v = n => $(`[data-single="${n}"] [aria-pressed="true"]`, f)?.dataset.value;
  const s = $('[data-summary]', f); if (!s) return;
  s.textContent = [v('day'), v('time'), v('where'), f.dataset.title, +f.dataset.price ? money(f.dataset.price) : ''].filter(Boolean).join(' · ');
}

/* ---------- Page pieces ---------- */
const catStrip = act => `
  <nav class="-mx-5 flex justify-center gap-1 px-2 sm:gap-6 md:gap-10" aria-label="Categories">${CATEGORIES.map(c => `
    <a href="#/explore/${c.id}" ${c.id === act ? 'aria-current="page"' : ''} class="group w-[4.4rem] text-center text-xs sm:w-24 sm:text-sm ${c.id === act ? 'font-bold text-brand' : 'font-medium text-muted'}">
      ${photo(c.img, `mx-auto h-14 w-14 rounded-full transition group-hover:scale-105 sm:h-20 sm:w-20 ${c.id === act ? 'ring-4 ring-brand ring-offset-2 ring-offset-page' : ''}`, 240, '')}<span class="mt-2 block">${c.name}</span></a>`).join('')}</nav>`;
const mobileTop = () => `
  <div class="mb-5 flex items-center justify-between md:hidden">${state.loggedIn ? `<a href="#/profile" aria-label="Profile">${avatar('h-11 w-11')}</a>` : '<a href="#/login" class="btn-sm">Log in</a>'}<a href="#/home" class="text-2xl font-extrabold text-brand">CEVO</a><span class="flex gap-2"><a href="#/search" class="icon-btn" aria-label="Search">${icon('search')}</a><a href="#/cart" class="icon-btn relative" aria-label="Cart">${icon('cart')}<span data-cart-count class="badge-count hidden"></span></a></span></div>`;
const pageTitle = (t, back = 1) => `<div class="mb-6 grid grid-cols-[2.75rem_1fr_2.75rem] items-center">${back ? backBtn() : '<span></span>'}<h1 class="text-center text-xl font-bold md:text-2xl">${t}</h1><span></span></div>`;
const empty = (i, t, p, btn) => `<div class="mx-auto max-w-sm py-16 text-center"><span class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tint text-brand">${icon(i, 'h-9 w-9')}</span><h2 class="mt-5 text-lg font-bold">${t}</h2><p class="mt-1 text-muted">${p}</p>${btn || ''}</div>`;
const authShell = html => `<div class="flex min-h-screen items-center justify-center md:bg-tint md:p-8"><div class="min-h-screen w-full max-w-md bg-card px-6 py-8 md:min-h-0 md:rounded-3xl md:shadow-2xl">${html}</div></div>`;
const authTop = (ic, t, p) => `<div class="mt-6 text-center"><span class="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-tint text-brand">${icon(ic, 'h-12 w-12')}</span><h1 class="mt-6 text-2xl font-bold">${t}</h1><p class="mx-auto mt-2 max-w-xs text-muted">${p}</p></div>`;
const input = (label, name, type = 'text', attrs = '', val = '') => `<label class="field"><span>${label}</span><input class="input" name="${name}" type="${type}" value="${esc(val)}" ${attrs}></label>`;
const BRAND_COLOR = { google: 'text-[#4285F4]', facebook: 'text-[#0866FF] dark:text-[#5b9bff]', apple: 'text-black dark:text-white' };
const brandIcon = (id, cls = 'h-5 w-5') => `<svg class="${cls} ${BRAND_COLOR[id]}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${BRAND_ICONS[id]}"/></svg>`;
// On a published site only the connected providers are shown. On your own computer all three show, in demo mode.
const isLocal = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
const socialIds = () => ['google', 'facebook', 'apple'].filter(id => isLocal || Auth.isReady(id));
const social = () => `<div class="my-6 flex items-center gap-4 text-sm text-muted"><span class="h-px flex-1 bg-line"></span>or<span class="h-px flex-1 bg-line"></span></div><div class="space-y-3">${socialIds().map(id => `<button type="button" data-provider="${id}" class="relative flex min-h-[3.25rem] w-full items-center justify-center rounded-2xl border border-line bg-card font-semibold transition hover:bg-tint disabled:opacity-60">${brandIcon(id, 'absolute left-5 h-6 w-6')}<span>Continue with ${Auth.name(id)}</span></button>`).join('')}</div><p class="mt-5 text-center text-sm"><a href="privacy.html" class="text-muted underline">Privacy policy</a></p>`;
const codeForm = (next, resend) => `<form data-form="code" data-next="${next}" class="mt-8"><fieldset><legend class="sr-only">4-digit code</legend><div class="flex justify-center gap-3">${[1, 2, 3, 4].map(n => `<input class="input h-[4.5rem] w-16 px-0 text-center text-2xl font-bold" inputmode="numeric" autocomplete="off" maxlength="1" pattern="[0-9]" required aria-label="Digit ${n}">`).join('')}</div></fieldset><p class="mt-5 text-center"><button type="button" class="text-sm font-semibold text-brand disabled:text-muted" data-resend="${resend}" disabled></button></p><button class="btn mt-6 w-full">Verify code</button><p class="mt-4 text-center text-sm text-muted">Demo: any 4 digits work.</p></form>`;

/* ---------- Pages ---------- */
const pages = {
  splash() {
    setTimeout(() => { if (location.hash === '#/splash') location.replace('#/onboarding/1'); }, 1800);
    return `<div class="relative flex min-h-screen items-center justify-center text-center text-white">${photo('resto', 'absolute inset-0 h-full w-full', 1600)}<div class="absolute inset-0 bg-gradient-to-b from-teal-700/80 to-teal-800"></div><div class="relative"><span class="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-white text-8xl font-extrabold text-teal-700">C</span><h1 class="mt-8 text-5xl font-extrabold">CEVO</h1><p class="mt-3 text-teal-50">Everything around you, in one place</p></div></div>`;
  },
  onboarding(n = 1) {
    n = Math.min(3, Math.max(1, +n || 1));
    const [k, t, p] = [['resto', 'Discover places near you', 'Restaurants, shops, clinics and schools in Gaza, all in one guide.'], ['smile', 'Book in a few taps', 'Choose a doctor, class or service and pick the time that suits you.'], ['friends', 'Choose with confidence', 'Compare ratings and reviews before you order or visit.']][n - 1];
    return authShell(`<div class="h-11">${n > 1 ? `<a href="#/onboarding/${n - 1}" class="icon-btn" aria-label="Back">${icon('back')}</a>` : ''}</div>${photo(k, 'mt-4 aspect-square w-full rounded-[2rem]', 900)}<h1 class="mt-8 text-center text-2xl font-bold">${t}</h1><p class="mx-auto mt-3 max-w-xs text-center text-muted">${p}</p><div class="my-8 flex justify-center gap-2" aria-label="Step ${n} of 3">${[1, 2, 3].map(i => `<span class="h-2.5 rounded-full ${i === n ? 'w-7 bg-fill' : 'w-2.5 bg-line'}"></span>`).join('')}</div>${n < 3 ? `<div class="flex items-center justify-between"><a href="#/welcome" class="px-3 py-3 font-medium text-muted">Skip</a><a href="#/onboarding/${n + 1}" class="btn">Next</a></div>` : `<a href="#/welcome" class="btn w-full">Let's get started</a>`}`);
  },
  welcome: () => authShell(`<h1 class="mt-6 text-center text-3xl font-bold">Welcome to CEVO</h1><p class="mx-auto mt-3 max-w-xs text-center text-muted">Your smart guide to everything you need, all in one place</p><div class="mt-8 grid grid-cols-2 gap-4 rounded-[2rem] bg-fill p-6">${['burger', 'fashion', 'hospital', 'books'].map(k => photo(k, 'aspect-square w-full rounded-3xl', 500)).join('')}</div><a href="#/signup" class="btn mt-8 w-full">Create account</a><a href="#/login" class="btn-outline mt-3 w-full">Log in</a>`),
  signup: () => authShell(`${backBtn()}<h1 class="mt-6 text-2xl font-bold">Create new account</h1><p class="mt-1 text-muted">Join CEVO and start exploring your city.</p><form data-form="signup" class="mt-6 space-y-4">${input('Full name', 'name', 'text', 'required autocomplete="name"')}${input('Email', 'email', 'email', 'required autocomplete="email"')}${input('Phone number', 'phone', 'tel', 'required autocomplete="tel"')}${input('Password', 'pass', 'password', 'required minlength="8" autocomplete="new-password"')}${input('Confirm password', 'pass2', 'password', 'required minlength="8" autocomplete="new-password"')}<label class="flex items-start gap-3 text-sm text-muted"><input type="checkbox" required class="mt-0.5 h-5 w-5 accent-teal-700">I agree to the Terms of Service and Privacy Policy</label><p data-error class="hidden text-sm font-semibold text-red-600" role="alert"></p><button class="btn w-full">Get started</button></form>${social()}<p class="mt-6 text-center text-sm">Already have an account? <a class="font-semibold text-brand" href="#/login">Log in</a></p>`),
  login: () => authShell(`${backBtn()}<div class="mt-2 text-center"><span class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-fill text-5xl font-extrabold text-white">C</span><h1 class="mt-5 text-2xl font-bold">Welcome back</h1><p class="mt-1 text-muted">Log in to continue to CEVO</p></div><form data-form="login" class="mt-8 space-y-4">${input('Email or phone number', 'id', 'text', 'required autocomplete="username"')}${input('Password', 'pass', 'password', 'required autocomplete="current-password"')}<div class="flex items-center justify-between text-sm"><label class="flex items-center gap-2 text-muted"><input type="checkbox" class="h-5 w-5 accent-teal-700">Remember me</label><a href="#/forgot" class="font-semibold text-brand">Forgot password?</a></div><button class="btn w-full">Log in</button><p class="text-center text-sm text-muted">Demo: any email and password work. The password is not saved or sent.</p></form>${social()}<p class="mt-6 text-center text-sm">Don't have an account? <a class="font-semibold text-brand" href="#/signup">Sign up</a></p>`),
  forgot: () => authShell(`${backBtn()}${authTop('lock', 'Forgot password?', 'Enter your email and we will send you a 4-digit recovery code.')}<form data-form="forgot" class="mt-8 space-y-4">${input('Email', 'email', 'email', 'required autocomplete="email"')}<button class="btn w-full">Send code</button></form><a href="#/verify-phone" class="mt-6 block text-center text-sm font-semibold text-brand">Use phone number instead</a>`),
  'verify-email': () => authShell(`${backBtn()}${authTop('mail', 'Check your email', 'Enter the 4-digit code we sent to your email.')}${codeForm('#/reset', 27)}`),
  'verify-phone': () => authShell(`${backBtn()}${authTop('phone', 'Verify your number', 'Enter the 4-digit code we sent to your phone.')}${codeForm('#/reset', 45)}`),
  reset: () => authShell(`${backBtn()}${authTop('lock', 'Set new password', 'Use at least 8 characters with letters and numbers.')}<form data-form="reset" class="mt-8 space-y-4">${input('New password', 'pass', 'password', 'required minlength="8" autocomplete="new-password"')}${input('Confirm new password', 'pass2', 'password', 'required minlength="8" autocomplete="new-password"')}<p data-error class="hidden text-sm font-semibold text-red-600" role="alert"></p><button class="btn w-full">Reset password</button></form>`),
  'password-changed': () => authShell(`<div class="py-16">${authTop('check', 'Password changed', 'You can now log in with your new password.')}<a href="#/login" class="btn mt-10 w-full">Back to log in</a></div>`),

  home() {
    const P = a => a.map(id => placeCard(PLACES[id])).join('');
    const slides = [['shopbag', '40% off', 'On your first order this week', 'Order now', '#/explore/shopping'], ['burger', 'Lunch deals', 'Fresh meals from places near you', 'See menus', '#/explore/food'], ['smile', 'Book online', 'Clinics with open times this week', 'Find a clinic', '#/explore/healthcare']];
    return `<div class="wrap">${mobileTop()}<p class="text-muted">${state.loggedIn ? `Hi, ${esc(state.user.first)}!` : 'Welcome to CEVO'}</p><h1 class="text-2xl font-bold md:text-4xl">Your guide to comfort</h1>
      <section class="relative mt-5 overflow-hidden rounded-3xl" data-carousel aria-roledescription="carousel" aria-label="Offers">${slides.map(([k, t, p, b, h], i) => `<div data-slide class="relative h-44 md:h-80 ${i ? 'hidden' : ''}">${photo(k, 'absolute inset-0 h-full w-full', 1600)}<div class="absolute inset-0 bg-gradient-to-r from-teal-950/95 via-teal-950/70 to-teal-950/5"></div><div class="relative flex h-full flex-col items-start justify-center px-6 text-white md:px-12"><p class="text-3xl font-extrabold md:text-6xl">${t}</p><p class="mt-1 text-sm md:mt-3 md:text-xl">${p}</p><a href="${h}" class="mt-4 rounded-full bg-star px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:brightness-110 md:text-base">${b}</a></div></div>`).join('')}<div class="absolute bottom-3 right-5 flex gap-1">${slides.map((_, i) => `<button type="button" data-dot="${i}" class="p-2" aria-label="Offer ${i + 1}"><span class="block h-2 rounded-full bg-white ${i ? 'w-2 opacity-60' : 'w-6'}"></span></button>`).join('')}</div></section>
      <div class="mt-8">${catStrip()}</div>
      ${secHead('Popular near you', '#/explore/food')}<div class="rail">${P(['burger-corner', 'lina-fashion', 'city-hospital', 'glow-salon'])}</div>
      ${secHead('New on CEVO', '#/explore/education')}<div class="rail">${P(['morning-cup', 'code-academy', 'rose-garden', 'tech-zone'])}</div>
      ${secHead('Top rated', '#/list/healthcare/dental-care')}<div class="rail">${P(['shawarma-house', 'smile-dental', 'book-nook', 'relax-spa'])}</div>
      ${secHead('Latest offers', '#/explore/shopping')}<div class="rail">${P(['elegance', 'pizza-bella', 'sound-lab', 'cozy-home'])}</div></div>`;
  },
  explore(cat = 'food') {
    if (!DIRECTORY[cat]) return pages.notFound();
    return `<div class="wrap">${mobileTop()}${catStrip(cat)}<h1 class="mt-8 text-center text-2xl font-bold">${CATEGORIES.find(c => c.id === cat).name}</h1>${Object.keys(DIRECTORY[cat]).map(s => secHead(s, cat === 'services' ? '#/services/' + slug(s) : `#/list/${cat}/${slug(s)}`) + `<div class="rail">${DIRECTORY[cat][s].slice(0, 4).map(x => placeCard(PLACES[slug(x[1])])).join('')}</div>`).join('')}</div>`;
  },
  list(cat, sec) {
    const name = Object.keys(DIRECTORY[cat] || {}).find(s => slug(s) === sec);
    if (!name) return pages.notFound();
    return `<div class="wrap" data-list="${cat}|${name}">${pageTitle(name)}${searchBox('Search ' + name.toLowerCase())}<div class="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0" data-single="filter">${['All', 'Top rated', 'Saved', ...LOCATIONS].map((t, i) => `<button type="button" class="chip" aria-pressed="${!i}" data-value="${t}">${t}</button>`).join('')}</div><div data-results class="mt-5"></div></div>`;
  },
  services(g) {
    const s = SERVICE_GROUPS[g]; if (!s) return pages.notFound();
    return `<section class="relative">${photo(s[2], 'h-56 w-full md:h-72', 1600)}<div class="absolute inset-0 bg-teal-950/60"></div><div class="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-between p-5 text-white md:px-6"><div>${backBtn(1)}</div><div><h1 class="text-3xl font-bold md:text-4xl">${s[0]}</h1><p class="mt-1">${s[1]}</p></div></div></section>
      <div class="wrap grid gap-4 md:grid-cols-2">${s[3].map(([k, n, d, id]) => `<a href="#/place/${id}" class="surface flex items-center gap-4 p-3 transition hover:border-brand">${photo(k, 'h-24 w-28 shrink-0 rounded-xl', 400)}<span class="flex-1"><span class="block font-semibold">${n}</span><span class="block text-sm text-muted">${d}</span><span class="mt-2 block">${stars(PLACES[id].rating)}</span></span><span class="icon-btn">${icon('next')}</span></a>`).join('')}</div>`;
  },
  place(id) {
    const p = PLACES[id]; if (!p) return pages.notFound();
    const B3 = [['phone', 'Call'], ['chat', 'WhatsApp'], ['globe', 'Website']];
    const head = profileHead({ cover: p.img, img: p.img, name: p.name, rating: p.rating, reviews: p.reviews, sub: p.loc, btns: p.cat === 'services' ? [B3[0], B3[1], ['pin', 'Location']] : B3, fav: id });
    const goods = productsOf(p), revs = `${secHead('Reviews')}<ul class="grid gap-4 md:grid-cols-2">${REVIEWS.map(r => reviewCard(r)).join('')}</ul>`;
    const prodSec = (t, href) => `${secHead(t, href)}<div class="rail">${goods.slice(0, 4).map(productCard).join('')}</div>`;
    let body = '';
    if (p.cat === 'food') body = about(`${p.type} in ${p.loc} with dine-in, pickup and delivery.`) + prodSec('Popular on the menu', '#/menu/' + id) + `<a href="#/menu/${id}" class="btn mt-2 w-full md:w-auto">View full menu</a>` + revs;
    else if (p.cat === 'shopping') body = about(`${p.type} and more from ${p.name}, with delivery in Gaza.`) + prodSec('Products', '#/menu/' + id) + `<a href="#/menu/${id}" class="btn mt-2 w-full md:w-auto">View all products</a>` + revs;
    else if (p.section === 'Pharmacies') body = about('Vitamins and personal care with pharmacist advice.') + secHead('Categories') + circles([['pharm', 'Vitamins'], ['beauty', 'Skincare'], ['baby', 'Baby care'], ['glasses', 'Eye care']]) + prodSec('Available products', '#/menu/' + id) + secHead('Our pharmacist') + personRow('hala-saad') + revs;
    else if (p.section === 'Vision Care') body = about('Eye tests, prescription glasses and contact lenses.') + secHead('Categories') + circles([['glasses', 'Glasses'], ['sunglass', 'Sunglasses'], ['docM2', 'Eye test'], ['store', 'Frames']]) + prodSec('Available products', '#/menu/' + id) + secHead('Our doctor') + personRow('sami-haddad') + booking({ title: 'Eye test', by: p.name, img: p.img, price: 25 });
    else if (p.section === 'Lab & Diagnostics') body = about('Accurate tests with fast digital results.') + secHead('Available tests') + serviceOptions([['lab', 'Blood count', 'Results in 24 hours', 15], ['clean', 'Chest X-ray', 'Results in 1 hour', 25], ['lab', 'Vitamin D', 'Results in 48 hours', 20]]) + secHead('Our specialist') + personRow('rania-taha') + booking({ title: 'Blood count', by: p.name, img: p.img, price: 15 });
    else if (p.section === 'Dental Care') body = about('Checkups, whitening and orthodontics for adults and children.') + secHead('Treatments') + serviceOptions([['dental', 'Cleaning', '30 min', 20], ['smile', 'Whitening', '60 min', 60], ['woman', 'Braces consultation', '30 min', 25]]) + secHead('Our dentist') + personRow('lina-qasem') + booking({ title: 'Cleaning', by: p.name, img: p.img, price: 20 });
    else if (p.cat === 'healthcare') body = about('Emergency care, specialist clinics and diagnostic services.') + secHead('Departments', '#/department/cardiology') + `<div class="grid grid-cols-2 gap-3 md:grid-cols-4">${['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics'].map(t => t === 'Cardiology' ? `<a class="pill rounded-2xl" href="#/department/cardiology">${icon('heart', 'h-4 w-4')}${t}</a>` : `<span class="pill rounded-2xl">${t}</span>`).join('')}</div>` + secHead('Our doctors') + `<div class="grid gap-4 md:grid-cols-2">${['ahmad-saleh', 'sara-nasser', 'dina-omar'].map(personRow).join('')}</div>` + booking({ title: 'General consultation', by: p.name, img: p.img, price: 20 });
    else if (['Schools', 'Universities & Colleges'].includes(p.section)) body = about('Qualified teachers, science labs and a wide range of activities.') + secHead(p.section === 'Schools' ? 'Education levels' : 'Programs') + chips(p.section === 'Schools' ? ['Kindergarten', 'Primary', 'Junior high', 'High school'] : ['Engineering', 'Business', 'Arts', 'Science'], 'level') + secHead('Highlights') + circles([['lab', 'Labs'], ['books', 'Library'], ['gym', 'Sports'], ['it', 'Computers']]) + secHead('Gallery') + gallery(['kidsclass', 'classrm', 'books']) + `<button type="button" class="btn mt-8 w-full md:w-auto" data-contact="Call">Contact ${p.section === 'Schools' ? 'school' : 'admissions'}</button>`;
    else if (p.cat === 'education') body = about('Hands-on courses in programming, languages and business skills for all levels.') + secHead('Courses & programs') + chips(['Programming', 'Languages', 'Business skills', 'Tutoring'], 'program') + secHead('Available courses') + `<div class="grid gap-4 md:grid-cols-2">${Object.keys(COURSES).map(courseRow).join('')}</div>` + secHead('Highlights') + circles([['it', 'Projects'], ['consult', 'Teamwork'], ['study', 'Materials'], ['biz', 'Careers']]) + secHead('Gallery') + gallery(['lecture', 'it', 'consult']);
    else { const sv = servicesFor(p); body = about(`${p.type} by an experienced team in ${p.loc}.`) + secHead('Available services') + serviceOptions(sv) + secHead('Gallery') + gallery(p.name === 'Glow Salon' ? ['salon', 'beauty', 'massage'] : [p.img, 'consult', 'tools']) + booking({ title: sv[0][1], by: p.name, img: p.img, price: sv[0][3], where: 1 }) + revs; }
    return `${head}<div class="wrap !pt-0">${body}</div>`;
  },
  menu(id) {
    const p = PLACES[id], a = p && productsOf(p); if (!a || !a.length) return pages.notFound();
    return `<div class="wrap">${pageTitle(p.name + (p.cat === 'food' ? ' menu' : ''))}<div class="grid-cards">${a.map(productCard).join('')}</div></div>`;
  },
  product(id) {
    const p = findProduct(id); if (!p) return pages.notFound();
    const s = p.place.section, food = p.place.cat === 'food', sizes = s === 'Shoes & Accessories' && /Sneakers|Heels/.test(p.name) ? ['36', '38', '40', '42', '44'] : s === 'Fashion & Apparel' ? ['S', 'M', 'L', 'XL'] : null;
    return `<div class="mx-auto max-w-6xl pb-28 md:grid md:grid-cols-2 md:gap-10 md:px-6 md:pb-16 md:pt-8"><div class="relative">${photo(p.img, `h-80 w-full md:h-[32rem] md:rounded-3xl ${p.img === 'dress' ? 'object-top' : ''}`, 1200, p.name)}<div class="absolute inset-x-5 top-5 flex justify-between">${backBtn(1)}${favBtn(p.place.id)}</div></div>
      <form data-form="product" data-id="${id}" data-price="${p.price}" class="relative -mt-8 rounded-t-3xl bg-page px-6 pt-7 md:mt-0 md:px-0 md:pt-2">
        <div class="flex items-start justify-between gap-4"><h1 class="text-2xl font-bold md:text-4xl">${p.name}</h1><p class="text-2xl font-bold text-brand md:text-3xl">${money(p.price)}</p></div>
        <p class="mt-2 flex flex-wrap items-center gap-3 text-muted">${stars(p.place.rating, p.place.reviews)} <a class="font-semibold text-brand hover:underline" href="#/place/${p.place.id}">${p.place.name}</a></p>
        <div class="mt-4 flex flex-wrap gap-2">${(food ? ['20 min', p.place.loc, 'Free delivery'] : [p.place.loc, 'Free delivery']).map(t => `<span class="rounded-full bg-tint px-4 py-2 text-sm font-semibold text-brand">${t}</span>`).join('')}</div>
        <p class="mt-5 text-muted">${p.desc}</p>
        ${sizes ? `<h2 class="mb-3 mt-6 h-sec">Select size</h2><div class="grid grid-cols-5 gap-2" data-single="size">${sizes.map((z, i) => `<button type="button" class="slot" aria-pressed="${i === 1}" data-value="${z}">${z}</button>`).join('')}</div>` : ''}
        ${food && /Burger|Chicken|Shawarma|Dog/.test(p.name) ? `<h2 class="mb-3 mt-6 h-sec">Add-ons</h2><div class="space-y-3">${[['cheese', 'Extra cheese', 1], ['fries', 'French fries', 2], ['tea', 'Iced tea', 2]].map(([k, n, c]) => `<label class="flex cursor-pointer items-center gap-4 rounded-2xl border border-line bg-card p-2.5 has-[:checked]:border-brand has-[:checked]:bg-tint">${photo(k, 'h-12 w-12 rounded-xl', 160)}<span class="flex-1"><span class="block font-semibold">${n}</span><span class="text-sm text-muted">+${money(c)}</span></span><input type="checkbox" name="addon" value="${n}" data-cost="${c}" class="mr-2 h-6 w-6 accent-teal-700"></label>`).join('')}</div>` : ''}
        <div class="mt-8 flex gap-3"><div class="flex items-center rounded-2xl bg-tint text-brand"><button type="button" class="h-12 w-12 text-2xl" data-qty="-1" aria-label="Decrease quantity">−</button><output class="w-7 text-center font-bold" data-count>1</output><button type="button" class="h-12 w-12 text-2xl" data-qty="1" aria-label="Increase quantity">+</button></div><button class="btn flex-1 px-3">Add to cart · <span data-total>${money(p.price)}</span></button></div>
      </form></div>`;
  },
  course(id) {
    const c = COURSES[id]; if (!c) return pages.notFound();
    return `<section class="relative">${photo(c.img, 'h-64 w-full md:h-80', 1600)}<div class="absolute inset-0 bg-teal-950/40"></div><div class="absolute inset-x-0 top-0 mx-auto max-w-6xl p-5 md:px-6">${backBtn(1)}</div></section>
      <div class="wrap"><div class="flex items-start justify-between gap-4"><h1 class="text-2xl font-bold md:text-4xl">${c.name}</h1><p class="text-2xl font-bold text-brand md:text-3xl">${money(c.price)}</p></div><p class="mt-1 text-muted">${c.field} · ${c.level}</p><div class="mt-4 flex flex-wrap gap-2">${[['clock', c.weeks + ' weeks'], ['cal', '3 / week'], ['pin', c.mode]].map(([i, t]) => `<span class="pill">${icon(i, 'h-4 w-4')}${t}</span>`).join('')}</div>
      <div class="md:grid md:grid-cols-2 md:gap-10"><div>${about(c.about)}${secHead("What you'll learn")}<ul class="space-y-3">${c.learn.map(t => `<li class="flex items-center gap-3"><span class="flex h-7 w-7 items-center justify-center rounded-full bg-tint text-brand">${icon('check', 'h-4 w-4')}</span>${t}</li>`).join('')}</ul></div>
      <div>${secHead('Instructor')}${personRow(c.teacher)}${secHead('Schedule')}<ul class="surface space-y-3 p-4">${[['cal', 'Starts March 15'], ['clock', '5:00 PM - 7:00 PM'], ['pin', 'Al-Rimal, Gaza']].map(([i, t]) => `<li class="flex items-center gap-3">${icon(i, 'h-5 w-5 text-brand')}${t}</li>`).join('')}</ul><button type="button" class="btn mt-6 w-full" data-enroll="${id}">Enroll now</button></div></div></div>`;
  },
  person(id) {
    const d = PEOPLE[id]; if (!d) return pages.notFound();
    return `${profileHead({ cover: d.cover, img: d.img, name: d.name, rating: d.rating, reviews: d.reviews, sub: d.role, btns: [['phone', 'Call'], ['chat', 'WhatsApp']] })}<div class="wrap !pt-0">${about(d.about)}${secHead('Specialty')}${chips(d.tags, 'tag')}${d.courses ? secHead('Courses by ' + d.name.split(' ')[1]) + `<div class="grid gap-4 md:grid-cols-2">${d.courses.map(courseRow).join('')}</div>` : ''}${secHead(d.courses ? 'Student reviews' : 'Reviews')}<ul class="grid gap-4 md:grid-cols-2">${d.courses ? reviewCard(REVIEWS[0], 'Clear explanations and useful projects.') + reviewCard({ name: 'Huda', img: 'teachF', date: 'Feb 18, 2026' }, 'I built my first website in this course.') : REVIEWS.map(r => reviewCard(r)).join('')}</ul>${d.price ? booking({ title: d.tags[0], by: d.name, img: d.img, price: d.price }) : ''}</div>`;
  },
  department: () => `${profileHead({ cover: 'hospital', img: 'clean', name: 'Cardiology', rating: 4.8, reviews: 238, sub: 'City Hospital', btns: [['pin', '3rd floor'], ['chat', 'WhatsApp']] })}<div class="wrap !pt-0">${about('Diagnosis, treatment and follow-up for heart conditions.')}${secHead('Services & treatments')}${chips(['Heart check-up', 'ECG test', 'Consultation', 'Surgery'], 'tag')}${secHead('Doctors')}<div class="grid gap-4 md:grid-cols-2">${['ahmad-saleh', 'dina-omar'].map(personRow).join('')}</div>${booking({ title: 'Heart check-up', by: 'City Hospital', img: 'hospital', price: 30 })}</div>`,

  orders: () => `<div class="wrap">${pageTitle('My orders', 0)}<div class="-mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" data-single="orders">${['All', 'Active', 'Completed', 'Canceled'].map((t, i) => `<button type="button" class="chip" aria-pressed="${!i}" data-value="${t}">${t}</button>`).join('')}</div><div data-orders class="mt-5"></div></div>`,
  favourites: () => `<div class="wrap" data-list="favs">${pageTitle('My favourites', 0)}${searchBox('Search favourites')}<div data-results class="mt-5"></div></div>`,
  search: () => `<div class="wrap" data-list="all">${pageTitle('Search')}${searchBox('Restaurants, shops, clinics, services')}<div data-results class="mt-5"></div></div>`,
  cart: () => `<div class="wrap">${pageTitle('My cart')}<div data-cart></div></div>`,
  profile() {
    const row = (i, t, v, attr) => `<button type="button" ${attr} class="flex min-h-[3.4rem] w-full items-center gap-4 px-4 text-left hover:bg-tint">${icon(i, 'h-5 w-5 text-brand')}<span class="flex-1 font-medium">${t}</span><span class="text-sm text-muted">${v || ''}</span>${icon('next', 'h-4 w-4 text-muted')}</button>`;
    const box = (t, r) => `<h2 class="mb-2 mt-6 text-sm font-bold text-muted">${t}</h2><div class="surface divide-y divide-line overflow-hidden">${r.join('')}</div>`;
    return `<section class="relative">${photo('flowers', 'h-44 w-full md:h-56', 1600)}<div class="absolute inset-0 bg-teal-950/40"></div><h1 class="absolute inset-x-0 top-6 text-center text-xl font-bold text-white">Profile</h1></section><div class="relative -mt-16 text-center">${avatar('mx-auto h-32 w-32 border-8 border-page text-4xl')}<p class="mt-2 text-xl font-bold">${esc(state.user.first)} ${esc(state.user.last)}</p><p class="text-muted">${esc(state.user.email)}</p></div>
      <div class="wrap !pt-0 md:grid md:grid-cols-2 md:gap-x-8"><div>${box('Account', [row('user', 'Personal information', '', 'data-go="#/info"'), row('lock', 'Change password', '', 'data-modal="password"')])}${box('Preferences', [row('globe', 'Language', 'English', 'data-modal="language"'), row('moon', 'Theme', state.theme === 'dark' ? 'Dark' : 'Light', 'data-modal="theme"')])}</div><div>${box('Payment methods', [row('card', 'Credit card', '', 'data-modal="card"'), row('phone', 'PalPay', '', 'data-modal="palpay"'), row('bank', 'Bank account', '', 'data-modal="bank"')])}${box('More', [row('star', 'Rate us', '', 'data-modal="rate"'), row('share', 'Share the app', '', 'data-modal="share"'), row('home', 'All screens', '', 'data-go="#/screens"')])}<button type="button" data-act="logout" class="mt-6 flex min-h-[3.2rem] w-full items-center justify-center gap-2 rounded-2xl border border-red-300 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950">${icon('out')}Log out</button></div></div>`;
  },
  info() {
    const u = state.user, pick = (l, k, i, v) => `<div class="field"><span>${l}</span><button type="button" class="input flex items-center gap-3 text-left" data-modal="${k}">${icon(i, 'h-5 w-5 text-brand')}<span class="flex-1">${esc(v)}</span>${icon('next', 'h-4 w-4 text-muted')}</button></div>`;
    return `<div class="wrap max-w-2xl">${pageTitle('Your information')}<div class="mb-6 text-center">${avatar('mx-auto h-28 w-28 text-4xl')}</div><form data-form="info" class="grid gap-4 md:grid-cols-2">${input('First name', 'first', 'text', 'required autocomplete="given-name"', u.first)}${input('Last name', 'last', 'text', 'required autocomplete="family-name"', u.last)}${input('Phone', 'phone', 'tel', 'autocomplete="tel"', u.phone)}${input('Email', 'email', 'email', 'required autocomplete="email"', u.email)}${pick('Gender', 'gender', 'user', u.gender)}${pick('Date of birth', 'dob', 'cal', new Date(u.dob + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}${pick('Location', 'location', 'pin', u.location)}<div class="flex items-end"><button class="btn w-full">Save changes</button></div></form></div>`;
  },
  screens() {
    const g = { 'Start and account': [['Splash', '#/splash'], ['Onboarding 1', '#/onboarding/1'], ['Onboarding 2', '#/onboarding/2'], ['Onboarding 3', '#/onboarding/3'], ['Welcome', '#/welcome'], ['Sign up', '#/signup'], ['Log in', '#/login'], ['Forgot password', '#/forgot'], ['Email code', '#/verify-email'], ['Phone code', '#/verify-phone'], ['New password', '#/reset'], ['Password changed', '#/password-changed']],
      'Explore': [['Home', '#/home'], ...CATEGORIES.map(c => [c.name, '#/explore/' + c.id]), ['Restaurants list', '#/list/food/restaurants'], ['Shops list', '#/list/shopping/fashion-apparel'], ['Clinics list', '#/list/healthcare/medical-centers'], ['Services list', '#/list/services/home-services'], ['Search', '#/search']],
      'Food and shopping': [['Menu', '#/menu/burger-corner'], ['Meal details', '#/product/burger-corner--0'], ['Pharmacy products', '#/menu/al-shifa-pharmacy'], ['Clothing details', '#/product/lina-fashion--0'], ['Cart', '#/cart']],
      'Healthcare': [['Hospital', '#/place/city-hospital'], ['Cardiology department', '#/department/cardiology'], ['Dental booking', '#/place/smile-dental'], ['Pharmacy', '#/place/al-shifa-pharmacy'], ['Vision care', '#/place/clear-vision'], ['Lab & diagnostics', '#/place/precision-lab'], ['Cardiologist', '#/person/ahmad-saleh'], ['Eye doctor', '#/person/sami-haddad'], ['Lab specialist', '#/person/rania-taha'], ['Dentist', '#/person/lina-qasem']],
      'Education': [['School', '#/place/hope-school'], ['Educational center', '#/place/code-academy'], ['Course details', '#/course/web-development'], ['Instructor', '#/person/karim-odeh']],
      'Services': [...Object.keys(SERVICE_GROUPS).map(k => [SERVICE_GROUPS[k][0], '#/services/' + k]), ['Salon page', '#/place/glow-salon']],
      'My account': [['My orders', '#/orders'], ['My favourites', '#/favourites'], ['Profile', '#/profile'], ['Personal information', '#/info']] };
    const m = { password: 'Change password', card: 'Credit card', bank: 'Bank account', palpay: 'Link PalPay', language: 'Language', location: 'Location', dob: 'Date of birth', gender: 'Gender', theme: 'Theme', rate: 'Rate us', share: 'Share the app' };
    return `<div class="wrap">${pageTitle('All screens')}${Object.keys(g).map(t => `<h2 class="h-sec mb-3 mt-8">${t}</h2><div class="grid grid-cols-2 gap-3 md:grid-cols-4">${g[t].map(([n, h]) => `<a class="surface p-4 text-sm font-semibold hover:border-brand hover:text-brand" href="${h}">${n}</a>`).join('')}</div>`).join('')}<h2 class="h-sec mb-3 mt-8">Pop-ups</h2><div class="grid grid-cols-2 gap-3 md:grid-cols-4">${Object.keys(m).map(k => `<button type="button" class="surface p-4 text-left text-sm font-semibold hover:border-brand hover:text-brand" data-modal="${k}">${m[k]}</button>`).join('')}</div></div>`;
  },
  notFound: () => `<div class="wrap">${empty('search', 'Page not found', 'This link does not match any page.', '<a class="btn mt-6" href="#/home">Go home</a>')}</div>`
};
const searchBox = ph => `<label class="relative block"><span class="sr-only">${ph}</span><span class="absolute left-4 top-1/2 -translate-y-1/2 text-muted">${icon('search')}</span><input type="search" class="input pl-12" placeholder="${ph}" data-q></label>`;
const serviceOptions = a => `<div class="grid gap-3 md:grid-cols-3" data-single="service">${a.map(([k, n, d, c], i) => `<button type="button" class="opt gap-3 p-2.5" aria-pressed="${!i}" data-value="${esc(n)}" data-price="${c}">${photo(k, 'h-14 w-14 rounded-xl', 200)}<span class="flex-1"><span class="block">${n}</span><span class="block text-sm font-normal text-muted">${d}</span></span><span class="pr-2 text-lg font-bold text-brand">${money(c)}</span></button>`).join('')}</div>`;
const servicesFor = p => p.name === 'Glow Salon' ? [['salon', 'Haircut', '30 min', 25], ['makeup', 'Makeup', '60 min', 40], ['massage', 'Massage', '45 min', 35]] : [[p.img, 'Standard ' + p.type.toLowerCase(), '60 min', 25], [p.img, 'Full service', '120 min', 45], ['consult', 'Consultation', '20 min', 10]];

/* ---------- Pop-ups ---------- */
const modals = {
  password: ['Change password', () => `<form data-form="m-password" class="space-y-4">${input('Previous password', 'old', 'password', 'required autocomplete="current-password"')}${input('New password', 'pass', 'password', 'required minlength="8" autocomplete="new-password"')}${input('Confirm new password', 'pass2', 'password', 'required minlength="8" autocomplete="new-password"')}<p data-error class="hidden text-sm font-semibold text-red-600" role="alert"></p><button class="btn w-full">Save changes</button></form>`],
  card: ['Credit card', () => payForm('Save credit card', `${input('Card number', 'n', 'text', 'inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="19" required data-card')}${input('Name on card', 'h', 'text', 'autocomplete="off" required')}<div class="grid grid-cols-2 gap-3">${input('Expiry date', 'e', 'text', 'placeholder="MM / YY" autocomplete="off" maxlength="7" required')}${input('CVV', 'c', 'password', 'inputmode="numeric" autocomplete="off" maxlength="4" required')}</div>`)],
  bank: ['Bank account', () => payForm('Save bank account', input('Account holder name', 'h', 'text', 'autocomplete="off" required') + input('Bank name', 'b', 'text', 'autocomplete="off" required') + input('Account number / IBAN', 'n', 'text', 'autocomplete="off" required'))],
  palpay: ['Link PalPay', () => payForm('Save PalPay', input('PalPay email', 'e', 'email', 'autocomplete="off" required') + input('Phone number', 'p', 'tel', 'autocomplete="off" required') + input('Name on PalPay', 'n', 'text', 'autocomplete="off" required'))],
  language: ['Language', () => `<div class="space-y-3"><button type="button" class="opt" aria-pressed="true" data-act="close">English ${icon('check')}</button>${[['العربية', 'Arabic'], ['Français', 'French']].map(([a, b]) => `<button type="button" class="opt" disabled><span>${a}<span class="block text-sm font-normal text-muted">${b}</span></span><span class="text-sm font-medium text-muted">Coming soon</span></button>`).join('')}</div>`],
  location: ['Location', () => options('location', ['Gaza', 'Khan Younis', 'Rafah'])],
  gender: ['Gender', () => options('gender', ['Male', 'Female', 'Prefer not to say'])],
  dob: ['Date of birth', () => `<form data-form="m-dob" class="space-y-5">${input('Date', 'dob', 'date', `required max="${new Date().toISOString().slice(0, 10)}"`, state.user.dob)}<button class="btn w-full">Save date</button></form>`],
  theme: ['Theme', () => `<div class="grid grid-cols-2 gap-4">${[['light', 'sun', 'Light', 'bg-slate-50 text-slate-900'], ['dark', 'moon', 'Dark', 'bg-slate-900 text-white']].map(([k, i, t, c]) => `<button type="button" data-theme="${k}" aria-pressed="${state.theme === k}" class="flex h-40 flex-col items-center justify-center gap-3 rounded-2xl border-4 border-transparent font-semibold ${c} aria-pressed:border-brand">${icon(i, 'h-10 w-10 text-star')}${t}</button>`).join('')}</div>`],
  rate: ['Rate us', () => `<form data-form="m-rate"><p class="text-muted">How was your experience with CEVO?</p><fieldset class="my-5 flex justify-center gap-2"><legend class="sr-only">Stars</legend>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}" aria-pressed="false" class="p-1 text-star">${icon('star', 'h-10 w-10')}</button>`).join('')}</fieldset><label class="field"><span>Short feedback</span><textarea class="input py-3" rows="3" name="t"></textarea></label><p data-error class="mt-2 hidden text-sm font-semibold text-red-600" role="alert"></p><button class="btn mt-4 w-full">Submit</button></form>`],
  share: ['Share the app', () => `<p class="text-muted">Share CEVO with your friends</p><div class="my-6 grid grid-cols-4 gap-3 text-center text-sm font-medium">${[['chat', 'WhatsApp', 'https://wa.me/?text='], ['mail', 'Email', 'mailto:?subject=CEVO&body='], ['phone', 'SMS', 'sms:?body=']].map(([i, t, h]) => `<a href="${h + encodeURIComponent('Try CEVO: ' + shareUrl())}" target="_blank" rel="noopener"><span class="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand">${icon(i, 'h-6 w-6')}</span>${t}</a>`).join('')}<button type="button" data-act="native-share"><span class="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand">${icon('share', 'h-6 w-6')}</span>More</button></div><div class="flex items-center gap-2 rounded-2xl border border-line p-2 pl-4"><span class="min-w-0 flex-1 truncate text-sm text-muted">${esc(shareUrl())}</span><button type="button" class="btn-sm" data-act="copy">Copy link</button></div>`],
  demo: ['Demo sign-in', id => `<div class="mb-4 flex items-center gap-3">${brandIcon(id, 'h-7 w-7 shrink-0')}<p class="text-sm text-muted">This is not ${Auth.name(id)}. The real window opens after you add your id in <b>js/config.js</b>. Until then, enter any name and email.</p></div><form data-form="m-demo" class="space-y-4">${input('Name', 'name', 'text', 'required autocomplete="name"')}${input('Email', 'email', 'email', 'required autocomplete="email"')}<button class="btn w-full">Continue</button></form>`],
  order: ['Order details', o => `<div class="flex items-center gap-4">${photo(o.img, 'h-16 w-16 rounded-2xl', 240)}<div><p class="font-bold">${esc(o.title)}</p><p class="text-sm text-muted">${esc(o.by)}</p></div></div><dl class="my-6 space-y-3">${[['Order', '#CEVO-' + o.id], ['Date', o.when], ['Status', o.status], ['Total', money(o.price)]].map(([a, b]) => `<div class="flex justify-between gap-4"><dt class="text-muted">${a}</dt><dd class="text-right font-semibold">${esc(b)}</dd></div>`).join('')}</dl>${o.status === 'Active' ? `<button type="button" class="min-h-[3rem] w-full rounded-2xl border border-red-300 font-semibold text-red-600 dark:text-red-400" data-cancel="${o.id}">Cancel order</button>` : ''}`]
};
const shareUrl = () => location.href.split('#')[0];
const payForm = (b, f) => `<form data-form="m-pay" class="space-y-4">${f}<p class="flex gap-2 text-sm text-muted">${icon('lock', 'h-4 w-4 shrink-0 text-brand')}Demo form: use sample details only. Nothing is saved or sent.</p><button class="btn w-full">${b}</button></form>`;
const options = (k, a) => `<div class="space-y-3">${a.map(t => `<button type="button" class="opt" data-user="${k}" data-value="${t}" aria-pressed="${state.user[k] === t}">${t}${state.user[k] === t ? icon('check') : ''}</button>`).join('')}</div>`;
function openModal(k, arg) {
  const [t, f] = modals[k];
  modal.innerHTML = `<div class="mb-5 flex items-center justify-between"><h2 id="modal-title" class="text-xl font-bold">${t}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('close')}</button></div>${f(arg)}`;
  if (!modal.open) modal.showModal();
}
const closeModal = () => modal.open && modal.close();
let toastTimer;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400); }

/* ---------- Lists that change without leaving the page ---------- */
function drawList() {
  const root = $('[data-list]'); if (!root) return;
  const q = $('[data-q]', root).value.trim().toLowerCase(), f = $('[data-single="filter"] [aria-pressed="true"]', root)?.dataset.value || 'All', key = root.dataset.list;
  let a = Object.values(PLACES);
  if (key === 'favs') a = a.filter(p => state.favs.includes(p.id));
  else if (key !== 'all') { const [c, s] = key.split('|'); a = a.filter(p => p.cat === c && p.section === s); }
  if (q) a = a.filter(p => `${p.name} ${p.type} ${p.section} ${p.loc}`.toLowerCase().includes(q));
  if (f === 'Top rated') a = a.filter(p => p.rating >= 4.7).sort((x, y) => y.rating - x.rating);
  else if (f === 'Saved') a = a.filter(p => state.favs.includes(p.id));
  else if (f !== 'All') a = a.filter(p => p.loc === f);
  if (key === 'all' && !q) a = a.slice(0, 12);
  $('[data-results]', root).innerHTML = a.length ? `<div class="grid-cards">${a.map(placeCard).join('')}</div>` : key === 'favs' && !q ? empty('heart', 'No favourites yet', 'Tap the heart on any place to save it here.', '<a class="btn mt-6" href="#/home">Explore places</a>') : empty('search', 'No results', 'Try another word or filter.');
}
function drawOrders() {
  const el = $('[data-orders]'); if (!el) return;
  const f = $('[data-single="orders"] [aria-pressed="true"]').dataset.value, a = state.orders.filter(o => f === 'All' || o.status === f);
  const tone = { Active: 'bg-amber-100 text-amber-800', Completed: 'bg-green-100 text-green-800', Canceled: 'bg-red-100 text-red-800' };
  el.innerHTML = a.length ? `<div class="grid gap-4 md:grid-cols-2">${a.map(o => `<article class="surface p-4"><div class="flex items-center justify-between text-sm"><span class="text-muted">#CEVO-${o.id}</span><span class="rounded-full px-3 py-1 text-xs font-semibold ${tone[o.status]}">${o.status}</span></div><div class="mt-3 flex items-center gap-4">${photo(o.img, 'h-16 w-16 rounded-2xl', 240)}<div class="min-w-0"><h2 class="truncate font-semibold">${esc(o.title)}</h2><p class="truncate text-sm text-muted">Provider: ${esc(o.by)}</p></div></div><p class="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted"><span class="flex items-center gap-2">${icon('cal', 'h-4 w-4 text-brand')}${esc(o.when)}</span><span class="flex items-center gap-2">${icon('pin', 'h-4 w-4 text-brand')}Gaza</span></p><div class="mt-4 flex items-center justify-between border-t border-line pt-3"><span class="text-lg font-bold">${money(o.price)}</span><button type="button" class="btn-sm" data-order="${o.id}">View details</button></div></article>`).join('')}</div>` : empty('cal', 'Nothing here', 'Orders with this status will show up here.');
}
const cartTotal = () => state.cart.reduce((s, i) => s + i.price * i.qty, 0);
function drawCart() {
  const el = $('[data-cart]'); if (!el) return;
  el.innerHTML = state.cart.length ? `<div class="md:grid md:grid-cols-[1fr_20rem] md:gap-8"><ul class="space-y-4">${state.cart.map((c, i) => `<li class="surface flex items-center gap-4 p-3">${photo(c.img, 'h-20 w-20 shrink-0 rounded-xl', 240)}<div class="min-w-0 flex-1"><p class="font-semibold">${c.name}</p><p class="truncate text-sm text-muted">${[c.by, c.note].filter(Boolean).join(' · ')}</p><p class="mt-1 font-bold text-brand">${money(c.price * c.qty)}</p></div><div class="flex items-center rounded-xl bg-tint text-brand"><button type="button" class="h-11 w-10 text-xl" data-cart-step="${i},-1" aria-label="${c.qty === 1 ? 'Remove' : 'Decrease'} ${c.name}">${c.qty === 1 ? icon('trash', 'mx-auto h-4 w-4') : '−'}</button><span class="w-5 text-center font-bold">${c.qty}</span><button type="button" class="h-11 w-10 text-xl" data-cart-step="${i},1" aria-label="Increase ${c.name}">+</button></div></li>`).join('')}</ul><aside class="surface mt-6 h-fit p-5 md:mt-0"><p class="flex justify-between text-muted"><span>Subtotal</span><span>${money(cartTotal())}</span></p><p class="mt-2 flex justify-between text-muted"><span>Delivery</span><span>Free</span></p><p class="mt-4 flex justify-between border-t border-line pt-4 text-lg font-bold"><span>Total</span><span>${money(cartTotal())}</span></p><button type="button" class="btn mt-5 w-full" data-act="checkout">Place order</button><p class="mt-3 text-center text-sm text-muted">Demo order. No payment is taken.</p></aside></div>` : empty('cart', 'Your cart is empty', 'Add something you like and it will show up here.', '<a class="btn mt-6" href="#/explore/food">Browse food</a>');
}
function cartBadge() { const n = state.cart.reduce((s, i) => s + i.qty, 0); $$('[data-cart-count]').forEach(e => { e.textContent = n; e.classList.toggle('hidden', !n); }); }
function addToCart(p, qty = 1, extra = 0, note = '') {
  const price = p.price + extra, hit = state.cart.find(c => c.id === p.id && c.note === note);
  if (hit) hit.qty += qty; else state.cart.push({ id: p.id, name: p.name, img: p.img, by: p.place.name, price, qty, note });
  save('cart'); cartBadge(); toast(`${p.name} added to cart`);
}
function addOrder(o) { state.orders.unshift({ id: Math.max(2400, ...state.orders.map(x => x.id)) + 1, status: 'Active', ...o }); save('orders'); }
const nowText = () => new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/* ---------- Session ---------- */
let returnTo = '#/home';
const askLogin = msg => { returnTo = location.hash || '#/home'; location.hash = '#/login'; toast(msg); };
function finishLogin(profile, msg) {
  // Keep saved details when the same person comes back, start fresh for somebody else
  const same = profile.email && profile.email === state.user.email;
  const given = Object.fromEntries(Object.entries(profile).filter(([, v]) => v));
  state.user = { ...NEW_USER, ...(same ? state.user : {}), ...given };
  state.loggedIn = true; save('user'); save('loggedIn');
  const go = returnTo; returnTo = '#/home'; closeModal();
  if (location.hash === go) render(); else location.hash = go;
  toast(msg);
}
async function providerSignIn(id, btn) {
  if (!Auth.isReady(id)) return openModal('demo', id);
  btn.disabled = true;
  try { const u = await Auth.signIn(id); finishLogin(u, `Signed in with ${Auth.name(id)}`); }
  catch (e) { toast(e.message || 'Sign-in did not finish'); }
  finally { btn.disabled = false; }
}
const splitName = n => { const [first, ...rest] = n.trim().split(/\s+/); return { first, last: rest.join(' ') }; };

/* ---------- Router ---------- */
const NAV = [['home', 'Home', '#/home', ['home']], ['search', 'Explore', '#/explore/food', ['explore', 'list', 'services', 'search', 'place', 'menu', 'product', 'course', 'person', 'department']], ['cal', 'Booking', '#/orders', ['orders', 'cart']], ['heart', 'Saved', '#/favourites', ['favourites']], ['user', 'Profile', '#/profile', ['profile', 'info', 'screens']]];
const PRIVATE = ['orders', 'profile', 'info'];
const BARE = ['splash', 'onboarding', 'welcome', 'signup', 'login', 'forgot', 'verify-email', 'verify-phone', 'reset', 'password-changed'];
let slideTimer, resendTimer;
function render() {
  clearInterval(slideTimer); clearInterval(resendTimer); closeModal();
  const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch { return ''; } });
  const page = name || 'home', fn = Object.hasOwn(pages, page) ? pages[page] : pages.notFound, bare = BARE.includes(page);
  if (PRIVATE.includes(page) && !state.loggedIn) { returnTo = location.hash; location.replace('#/login'); return; }
  app.innerHTML = fn(...args);
  if (page === 'login' || page === 'signup') Auth.prepare();
  $('#account').innerHTML = state.loggedIn ? `<a href="#/profile" aria-label="Profile">${avatar('h-11 w-11')}</a>` : `<a href="#/login" class="btn-sm !min-h-[2.75rem] !px-5 !text-sm">${icon('user', 'mr-2 h-4 w-4')}Log in</a>`;
  $('#topbar').classList.toggle('md:block', !bare); $('#bottomnav').classList.toggle('hidden', bare);
  $('#topnav').innerHTML = NAV.map(([, t, h, on]) => `<a href="${h}" ${on.includes(page) ? 'aria-current="page"' : ''} class="rounded-full px-4 py-2 text-sm font-semibold transition ${on.includes(page) ? 'bg-tint text-brand' : 'text-muted hover:text-ink'}">${t}</a>`).join('');
  $('#bottomnav').innerHTML = `<div class="grid grid-cols-5">${NAV.map(([i, t, h, on]) => { const a = on.includes(page); return `<a href="${h}" ${a ? 'aria-current="page"' : ''} class="flex flex-col items-center gap-1 py-2 text-xs ${a ? 'font-bold text-brand' : 'font-medium text-muted'}"><span class="rounded-full px-4 py-1 ${a ? 'bg-tint' : ''}">${icon(i, 'h-6 w-6')}</span>${t}</a>`; }).join('')}</div>`;
  const h1 = $('h1', app); document.title = (h1 && page !== 'splash' ? h1.textContent + ' – ' : '') + 'CEVO';
  drawList(); drawOrders(); drawCart(); cartBadge(); $$('[data-form="booking"]').forEach(updateSummary);
  if ($('[data-carousel]') && !matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => showSlide(), 5000);
  startResend(); window.scrollTo(0, 0);
}
function showSlide(n) {
  const s = $$('[data-slide]'); if (!s.length) return;
  const cur = s.findIndex(x => !x.classList.contains('hidden')), next = n ?? (cur + 1) % s.length;
  s.forEach((x, i) => x.classList.toggle('hidden', i !== next));
  $$('[data-dot] span').forEach((d, i) => { d.classList.toggle('w-6', i === next); d.classList.toggle('w-2', i !== next); d.classList.toggle('opacity-60', i !== next); });
}
function startResend() {
  clearInterval(resendTimer);
  const b = $('[data-resend]'); if (!b) return; let s = +b.dataset.resend; b.disabled = true;
  const tick = () => { if (s > 0) b.textContent = `Resend code in 0:${String(s--).padStart(2, '0')}`; else { b.textContent = 'Resend code'; b.disabled = false; clearInterval(resendTimer); } };
  tick(); resendTimer = setInterval(tick, 1000);
}
function applyTheme() { document.documentElement.classList.toggle('dark', state.theme === 'dark'); }

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  if (e.target === modal) return closeModal();
  const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
  const group = b.closest('[data-single]');
  if (group && b.hasAttribute('aria-pressed')) {
    $$('[aria-pressed]', group).forEach(x => x.setAttribute('aria-pressed', x === b));
    if (group.dataset.single === 'service') { const f = $('[data-form="booking"]'); if (f) { f.dataset.title = d.value; f.dataset.price = d.price; } }
    $$('[data-form="booking"]').forEach(updateSummary);
    if (group.dataset.single === 'filter') drawList();
    if (group.dataset.single === 'orders') drawOrders();
    return;
  }
  if (d.fav) {
    const on = !state.favs.includes(d.fav);
    state.favs = on ? [...state.favs, d.fav] : state.favs.filter(x => x !== d.fav); save('favs');
    $$(`[data-fav="${d.fav}"]`).forEach(x => { x.outerHTML = favBtn(d.fav); });
    if ($('[data-list="favs"]')) drawList();
    return toast(on ? 'Saved to favourites' : 'Removed from favourites');
  }
  if (d.add) return addToCart(findProduct(d.add));
  if (d.modal) return openModal(d.modal);
  if (d.go) { location.hash = d.go; return; }
  if (d.toast) return toast(d.toast);
  if (d.contact) return toast(`${d.contact}: contact details are not connected in this demo`);
  if (d.order) return openModal('order', state.orders.find(o => o.id === +d.order));
  if (d.cancel) { state.orders.find(o => o.id === +d.cancel).status = 'Canceled'; save('orders'); closeModal(); drawOrders(); return toast('Order canceled'); }
  if (d.enroll) { if (!state.loggedIn) return askLogin('Log in to enroll'); const c = COURSES[d.enroll]; addOrder({ img: c.img, title: c.name, by: 'Code Academy', when: 'Starts March 15', price: c.price }); location.hash = '#/orders'; return toast('You are enrolled'); }
  if (d.theme) { state.theme = d.theme; save('theme'); applyTheme(); render(); return toast(d.theme === 'dark' ? 'Dark theme on' : 'Light theme on'); }
  if (d.user) { state.user[d.user] = d.value; save('user'); render(); return toast('Saved'); }
  if (d.dot) { clearInterval(slideTimer); return showSlide(+d.dot); }
  if (d.star) { $$('[data-star]').forEach(x => { const on = +x.dataset.star <= +d.star; x.setAttribute('aria-pressed', x === b); $('svg', x).setAttribute('fill', on ? 'currentColor' : 'none'); }); return; }
  if (d.resend) { startResend(); return toast('A new code was sent (demo)'); }
  if (d.qty) { const f = b.closest('form'), c = $('[data-count]', f); c.textContent = Math.max(1, +c.textContent + +d.qty); return productTotal(f); }
  if (d.cartStep) { const [i, s] = d.cartStep.split(',').map(Number); state.cart[i].qty += s; if (!state.cart[i].qty) state.cart.splice(i, 1); save('cart'); drawCart(); return cartBadge(); }
  if (d.provider) return providerSignIn(d.provider, b);
  switch (d.act) {
    case 'back': return history.length > 1 ? history.back() : (location.hash = '#/home');
    case 'close': return closeModal();
    case 'logout': state.loggedIn = false; save('loggedIn'); returnTo = '#/home'; location.hash = '#/home'; return toast('You are logged out');
    case 'checkout': if (!state.loggedIn) return askLogin('Log in to place your order'); state.cart.forEach(c => addOrder({ img: c.img, title: c.qty > 1 ? `${c.name} × ${c.qty}` : c.name, by: c.by, when: nowText(), price: c.price * c.qty })); state.cart = []; save('cart'); location.hash = '#/orders'; return toast('Order placed');
    case 'copy': (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(() => toast('Link copied'), () => toast('Copy did not work. Select the link and copy it.')); return;
    case 'native-share': if (navigator.share) navigator.share({ title: 'CEVO', url: shareUrl() }).catch(() => {}); else toast('More options are not available in this browser');
  }
});
const productTotal = f => { const extra = $$('[name="addon"]:checked', f).reduce((s, i) => s + +i.dataset.cost, 0); $('[data-total]', f).textContent = money((+f.dataset.price + extra) * +$('[data-count]', f).textContent); return extra; };
document.addEventListener('change', e => { if (e.target.name === 'addon') productTotal(e.target.form); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.matches('[data-q]')) drawList();
  if (t.matches('[data-card]')) t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
  if (t.closest('[data-form="code"]')) { t.value = t.value.replace(/\D/g, ''); if (t.value) t.nextElementSibling?.focus(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Backspace' && e.target.closest?.('[data-form="code"]') && !e.target.value) e.target.previousElementSibling?.focus(); });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f)), err = $('[data-error]', f);
  const fail = t => { err.textContent = t; err.classList.remove('hidden'); };
  if (v.pass2 !== undefined && v.pass !== v.pass2) return fail('The two passwords do not match.');
  switch (f.dataset.form) {
    case 'login': { const mail = v.id.includes('@'), known = v.id === state.user.email; return finishLogin(known ? { email: v.id } : { [mail ? 'email' : 'phone']: v.id, first: mail ? v.id.split('@')[0] : 'Guest' }, 'You are logged in'); }
    case 'm-demo': return finishLogin({ ...splitName(v.name), email: v.email }, 'Signed in (demo)');
    case 'signup': return finishLogin({ ...splitName(v.name), email: v.email, phone: v.phone }, 'Account created');
    case 'forgot': location.hash = '#/verify-email'; return;
    case 'code': location.hash = f.dataset.next; return;
    case 'reset': location.hash = '#/password-changed'; return;
    case 'info': Object.assign(state.user, v); save('user'); location.hash = '#/profile'; return toast('Changes saved');
    case 'booking': { if (!state.loggedIn) return askLogin('Log in to book your appointment'); const g = n => $(`[data-single="${n}"] [aria-pressed="true"]`, f)?.dataset.value; addOrder({ img: f.dataset.img, title: f.dataset.title + (g('where') === 'Home service' ? ' (home service)' : ''), by: f.dataset.by, when: `${g('day')}, ${g('time')}`, price: +f.dataset.price }); location.hash = '#/orders'; return toast('Appointment booked'); }
    case 'product': { const p = findProduct(f.dataset.id), size = $('[data-single="size"] [aria-pressed="true"]', f)?.dataset.value; addToCart(p, +$('[data-count]', f).textContent, productTotal(f), [size && 'Size ' + size, ...$$('[name="addon"]:checked', f).map(i => i.value)].filter(Boolean).join(', ')); return; }
    case 'm-dob': state.user.dob = v.dob; save('user'); render(); return toast('Saved');
    case 'm-rate': if (!$('[data-star][aria-pressed="true"]', f)) return fail('Choose a number of stars first.'); closeModal(); return toast('Thank you for your feedback');
    case 'm-password': closeModal(); return toast('Password changed (demo)');
    case 'm-pay': closeModal(); return toast('Done (demo). Nothing was saved');
  }
});

/* ---------- Start ---------- */
$$('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
applyTheme();
window.addEventListener('hashchange', render);
render();
