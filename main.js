// Mobile navigation
const hamburger = document.getElementById('hamb');
const nav = document.getElementById('nav');
if (hamburger && nav) {
  hamburger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
  });
}

// Image resilience: retry with alternate photo sources, then show a branded fallback
// rather than a broken-image icon if a remote image host is unavailable.
const photoFallbacks = [
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1200&q=80'
];
const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#382323"/><stop offset="1" stop-color="#15100e"/></linearGradient><pattern id="p" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M0 46L46 0" stroke="#c5a36b" stroke-opacity=".09"/></pattern></defs><rect width="1200" height="800" fill="url(#g)"/><rect width="1200" height="800" fill="url(#p)"/><circle cx="600" cy="365" r="115" fill="none" stroke="#c5a36b" stroke-opacity=".65"/><text x="600" y="390" fill="#d7bd91" text-anchor="middle" font-family="Georgia,serif" font-size="76">G A</text><text x="600" y="540" fill="#e9dfd0" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" letter-spacing="8">THE GRAND ATELIER</text><text x="600" y="580" fill="#c5a36b" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" letter-spacing="5">HOUSE OF DINING</text></svg>`;
const fallbackData = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(fallbackSvg);
document.querySelectorAll('img').forEach((img) => {
  img.decoding = 'async';
  if (!img.hasAttribute('loading')) img.loading = 'lazy';
  img.addEventListener('error', () => {
    let tried = Number(img.dataset.fallbackTry || 0);
    while (tried < photoFallbacks.length) {
      const candidate = photoFallbacks[tried++];
      img.dataset.fallbackTry = String(tried);
      if (!img.src.includes(candidate.split('?')[0].split('/').pop())) {
        img.src = candidate;
        return;
      }
    }
    img.onerror = null;
    img.src = fallbackData;
    img.classList.add('image-fallback');
  });
});

// CSS background photos also receive a graceful dark-and-gold fallback.
const backgroundSelectors = ['.hero-bg', '.pagehero', '.callout', '.menuhero'];
backgroundSelectors.forEach((selector) => {
  document.querySelectorAll(selector).forEach((element) => {
    const background = getComputedStyle(element, selector === '.pagehero' || selector === '.menuhero' ? '::before' : null).backgroundImage;
    const match = background.match(/url\(["']?(.*?)["']?\)/);
    if (!match) return;
    const probe = new Image();
    probe.onerror = () => {
      if (selector === '.pagehero' || selector === '.menuhero') element.style.setProperty('--photo-fallback', '1');
      else element.style.backgroundImage = 'linear-gradient(135deg,#382323,#15100e)';
    };
    probe.src = match[1];
  });
});

// Menu filters (supports filtering whole menu groups cleanly)
const filterButtons = document.querySelectorAll('.filters button[data-filter]');
filterButtons.forEach((button) => button.addEventListener('click', () => {
  const selected = button.dataset.filter;
  filterButtons.forEach((item) => item.classList.toggle('sel', item === button));
  document.querySelectorAll('.menugroup[data-group]').forEach((group) => {
    group.hidden = selected !== 'all' && group.dataset.group !== selected;
  });
}));

// Reservation request demo
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  const date = document.getElementById('date');
  if (date) date.min = new Date().toISOString().slice(0, 10);
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(bookingForm).entries());
    const message = `Hello The Grand Atelier, I'd like to request a table.\nName: ${values.name}\nEmail: ${values.email}\nDate: ${values.date}\nTime: ${values.time}\nGuests: ${values.guests}\nNotes: ${values.notes || 'None'}`;
    const feedback = document.getElementById('feedback');
    if (feedback) feedback.textContent = 'Your request is ready. Opening WhatsApp…';
    window.open(`https://wa.me/910000000000?text=${encodeURIComponent(message)}`, '_blank');
  });
}

// Contact inquiry form demo
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(contactForm).entries());
    const feedback = document.getElementById('contactFeedback');
    if (feedback) {
      feedback.textContent = `Thank you, ${values.name}. Your note regarding "${values.subject}" has been prepared for our concierge team.`;
    }
    contactForm.reset();
  });
}
