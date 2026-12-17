// Sign-in helper for Decap CMS (the /admin page), as a Cloudflare Worker.
//
// GitHub Pages only serves files, so it can't do the GitHub login handshake
// that needs a secret. This Worker does just that step:
//   1. /auth      sends you to GitHub to approve the login
//   2. /callback  GitHub sends you back; we swap the one-time code for an
//                 access token and pass it to the /admin window that opened us.
// It stores nothing. The token goes only to the sites listed in ALLOWED_ORIGINS.
//
// Settings (Cloudflare dashboard > Worker > Settings > Variables and Secrets):
//   GITHUB_CLIENT_ID      text    from the GitHub OAuth app
//   GITHUB_CLIENT_SECRET  secret  from the GitHub OAuth app
//   ALLOWED_ORIGINS       text    e.g. https://nusasu.github.io,http://localhost:5173

const STATE_COOKIE = 'decap_oauth_state';
const SCOPES = new Set(['public_repo', 'repo']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/auth') return startLogin(url, env);
      if (url.pathname === '/callback') return await finishLogin(request, url, env);
      return new Response('Nusa Subur CMS sign-in helper is running.', { status: 200 });
    } catch (err) {
      return page(env, 'error', { message: 'Sign-in failed. Close this window and try again.' }, 500);
    }
  },
};

function startLogin(url, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return new Response('Worker is missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET.', { status: 500 });
  }
  const requested = url.searchParams.get('scope') || 'public_repo';
  const scope = SCOPES.has(requested) ? requested : 'public_repo';
  const state = crypto.randomUUID();

  const github = new URL('https://github.com/login/oauth/authorize');
  github.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  github.searchParams.set('redirect_uri', `${url.origin}/callback`);
  github.searchParams.set('scope', scope);
  github.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: github.toString(),
      'Set-Cookie': `${STATE_COOKIE}=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}

async function finishLogin(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = readCookie(request.headers.get('Cookie'), STATE_COOKIE);

  if (!code || !state || state !== cookieState) {
    return page(env, 'error', { message: 'Login link expired or was not started here. Please try again.' }, 400);
  }

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'decap-cms-auth-worker' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/callback`,
    }),
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.access_token) {
    return page(env, 'error', { message: data.error_description || 'GitHub did not return a token.' }, 401);
  }
  return page(env, 'success', { token: data.access_token, provider: 'github' }, 200);
}

// Returns the small page that hands the result back to the /admin window,
// using the message format Decap CMS expects.
function page(env, status, content, httpStatus) {
  const allowed = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Signing in…</title></head>
<body style="font-family:system-ui,sans-serif;padding:2rem">
<p id="msg">${status === 'success' ? 'Signed in. You can close this window.' : 'Sign-in failed. You can close this window and try again.'}</p>
<script>
(function () {
  var allowed = ${JSON.stringify(allowed)};
  var message = ${JSON.stringify(message)};
  if (!window.opener) { return; }
  window.addEventListener('message', function (e) {
    if (allowed.indexOf(e.origin) === -1) {
      document.getElementById('msg').textContent = 'This site is not allowed to sign in here (' + e.origin + '). Add it to ALLOWED_ORIGINS.';
      return;
    }
    window.opener.postMessage(message, e.origin);
    setTimeout(function () { window.close(); }, 300);
  }, false);
  window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`;

  return new Response(html, {
    status: httpStatus,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': `${STATE_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    },
  });
}

function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}
