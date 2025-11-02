
const BASE = 'https://localhost:3001';

const out = document.getElementById('out');
const btn = (id) => document.getElementById(id);
const show = (x) => {
  out.textContent = typeof x === 'string' ? x : JSON.stringify(x, null, 2);
};

async function hit(path, opts = {}) {
  try {
    const r = await fetch(BASE + path, { credentials: 'include', ...opts });
    const text = await r.text();
    show(`${r.status} ${r.statusText}\n\n${text}`);
    return { r, text };
  } catch (e) {
    show(String(e));
    return null;
  }
}


async function registerLocal() {
  const email = prompt('Email for new account?', 'you@example.com'); if (!email) return;
  const name = prompt('Your name?', 'You'); if (name === null) return;
  const password = prompt('Password?', 'Passw0rd!'); if (!password) return;
  await hit('/auth/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, password })
  });
}

async function loginLocal() {
  const email = prompt('Email?', 'you@example.com'); if (!email) return;
  const password = prompt('Password?', 'Passw0rd!'); if (!password) return;
  await hit('/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
}


function openGooglePopup() {
  const w = 520, h = 640;
  const y = window.top.outerHeight / 2 + window.top.screenY - (h / 2);
  const x = window.top.outerWidth  / 2 + window.top.screenX - (w / 2);

 
  const popup = window.open(
    BASE + '/auth/google',
    'googleLogin',
    `width=${w},height=${h},left=${x},top=${y},resizable,scrollbars`
  );


  if (!popup || popup.closed || typeof popup.closed === 'undefined') {
    location.assign(BASE + '/auth/google');
    return;
  }


  const tick = setInterval(async () => {
    try {
      if (popup.closed) {
        clearInterval(tick);
        await hit('/auth/me');
        await hit('/dashboard');
        return;
      }
      
      if (popup.location.origin === window.location.origin) {
        clearInterval(tick);
        popup.close();
        await hit('/auth/me');
        await hit('/dashboard');
      }
    } catch (_) {
      
    }
  }, 400);
}


async function logoutPost() {
  await hit('/auth/logout', { method: 'POST' });
}
function logoutGet() {

  location.assign(BASE + '/auth/logout');
}


window.addEventListener('DOMContentLoaded', () => {
  
  btn('googleBtn')    ?.addEventListener('click', (e) => { e.preventDefault(); openGooglePopup(); });
  btn('registerBtn')  ?.addEventListener('click', registerLocal);
  btn('loginBtn')     ?.addEventListener('click', loginLocal);
  btn('logoutBtn')    ?.addEventListener('click', logoutPost);
  btn('logoutGetBtn') ?.addEventListener('click', (e) => { e.preventDefault(); logoutGet(); });

  
  btn('meBtn')       ?.addEventListener('click', () => hit('/auth/me'));
  btn('profileBtn')  ?.addEventListener('click', () => hit('/profile'));
  btn('dashBtn')     ?.addEventListener('click', () => hit('/dashboard'));
  btn('adminBtn')    ?.addEventListener('click', () => hit('/admin'));
  btn('refreshBtn')  ?.addEventListener('click', () => hit('/auth/refresh', { method: 'POST' }));

  
  show('Ready. Click a button to begin.\n\nIf something fails, check DevTools → Console/Network.');
});
