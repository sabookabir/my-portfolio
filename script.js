// ── Navbar: add .scrolled class on scroll ──
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ── Scroll Reveal ──
const reveals = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

reveals.forEach(el => revealObserver.observe(el));

// ── Contact Form: send data to Node.js backend ──
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const btn       = this.querySelector('button[type="submit"]');
  const successMsg = document.getElementById('successMsg');
  const errorMsg   = document.getElementById('errorMsg');

  // Hide previous messages
  successMsg.style.display = 'none';
  errorMsg.style.display   = 'none';

  // Collect form values
  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();

  btn.textContent = 'Sending...';
  btn.disabled    = true;

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });

    const data = await response.json();

    if (data.success) {
      successMsg.style.display = 'block';
      contactForm.reset();
      btn.textContent = 'Sent ✦';
    } else {
      errorMsg.textContent    = data.error || 'Something went wrong.';
      errorMsg.style.display  = 'block';
      btn.textContent         = 'Send Message →';
      btn.disabled            = false;
    }
  } catch (err) {
    errorMsg.textContent   = 'Could not reach the server. Is it running?';
    errorMsg.style.display = 'block';
    btn.textContent        = 'Send Message →';
    btn.disabled           = false;
  }
});
