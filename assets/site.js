
'use strict';
document.documentElement.classList.replace('no-js','js');
const lang = document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
const english = lang === 'en';
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu(returnFocus = false) {
  navigation?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded','false');
  if (returnFocus) menuButton?.focus();
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open',open);
});
navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation?.classList.contains('is-open')) closeMenu(true); });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
window.matchMedia('(min-width:901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => {
  const dialog = document.getElementById(button.dataset.dialog);
  if (dialog && !dialog.open) dialog.showModal();
}));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});

const tabs = [...document.querySelectorAll('[role=tab]')];
function selectReport(tab, focus = false) {
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectReport(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {event.preventDefault();selectReport(tabs[next],true);}
  });
});

const form = document.querySelector('#diagnostic-form');
const interest = document.querySelector('#contact-interest');
if (interest) {
  const sector = new URLSearchParams(window.location.search || '').get('sector');
  if ([...interest.options].some(option => option.value === sector)) interest.value = sector;
}
form?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const channel = event.submitter?.value || 'email';
  const selectedInterest = interest?.selectedOptions?.[0]?.textContent || data.get('interest');
  const lines = english
    ? ['Hello, I would like to request a ThinkBI demonstration.', '', 'Name: '+data.get('name'), 'Company: '+(data.get('company') || '—'), 'Area of interest: '+selectedInterest, '', 'Current challenge:', data.get('message') || 'To discuss during our conversation.']
    : ['Olá, gostaria de pedir uma demonstração da ThinkBI.', '', 'Nome: '+data.get('name'), 'Empresa: '+(data.get('company') || '—'), 'Área de interesse: '+selectedInterest, '', 'Principal desafio:', data.get('message') || 'A explorar durante a conversa.'];
  const body = lines.join('\n');
  const subject = english ? 'ThinkBI — Demo request' : 'ThinkBI — Pedido de demonstração';
  const destination = channel === 'whatsapp'
    ? 'https://wa.me/351965562200?text='+encodeURIComponent(body)
    : 'mailto:geral@thinkbi.pt?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  document.getElementById('form-status').textContent = english
    ? 'Your message is ready. Complete sending in '+(channel === 'whatsapp' ? 'WhatsApp.' : 'your email application. If it does not open, contact geral@thinkbi.pt.')
    : 'A mensagem está preparada. Conclua o envio '+(channel === 'whatsapp' ? 'no WhatsApp.' : 'na sua aplicação de email. Se não abrir, contacte geral@thinkbi.pt.');
  if (channel === 'whatsapp') window.open(destination,'_blank','noopener,noreferrer');
  else window.location.href = destination;
});

// Keep the existing production analytics; do not record local previews or form contents.
if (['thinkbi.pt','www.thinkbi.pt','thinkbi-pt.github.io'].includes(window.location.hostname)) {
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  gtag('js',new Date());
  gtag('config','G-WX3JMPTLQ4');
  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=G-WX3JMPTLQ4';
  document.head.appendChild(analytics);
}
