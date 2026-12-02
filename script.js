const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
toggle.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('open', !isOpen);
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
});

// Website-specific Data Layer events; no contact details are transmitted.
window.dataLayer = window.dataLayer || [];
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href').trim();
  let name;
  if (/^mailto:/i.test(href)) name = 'fc_email_click';
  else if (/^tel:/i.test(href)) {
    const digits = href.slice(4).replace(/[^0-9]/g, '');
    const phone = digits.startsWith('0049') ? digits.slice(2) : digits.startsWith('0') ? '49' + digits.slice(1) : digits;
    if (phone === '4964414459523') name = 'fc_phone_office_click';
    else if (phone === '491632293245') name = 'fc_phone_mobile_click';
  }
  if (name) window.dataLayer.push({event:name});
}, true);
