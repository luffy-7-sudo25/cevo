/* Sign in with Google, Facebook and Apple.
   With an id in config.js the real provider window opens. Without one, a clearly marked demo form is used.
   This file only reads the name, email and photo to fill the profile. A live product must also
   verify the sign-in on a server before trusting it. */
const Auth = (() => {
  const loaded = {};
  const loadScript = src => loaded[src] ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.async = true; s.onload = ok;
    s.onerror = () => { delete loaded[src]; s.remove(); no(new Error('Could not reach the sign-in service. Check your connection.')); };
    document.head.append(s);
  });
  const cancelled = () => Object.assign(new Error('Sign-in was cancelled'), { cancelled: true });

  const providers = {
    google: {
      name: 'Google', ready: () => !!AUTH_CONFIG.googleClientId, script: 'https://accounts.google.com/gsi/client',
      signIn: () => new Promise((ok, no) => {
        google.accounts.oauth2.initTokenClient({
          client_id: AUTH_CONFIG.googleClientId, scope: 'openid email profile',
          error_callback: e => no(e.type === 'popup_closed' ? cancelled() : new Error('Google sign-in could not open. Allow pop-ups and try again.')),
          callback: async r => {
            if (r.error) return no(r.error === 'access_denied' ? cancelled() : new Error('Google sign-in did not finish.'));
            try {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + r.access_token } });
              if (!res.ok) throw 0;
              const u = await res.json();
              ok({ first: u.given_name || u.name || '', last: u.family_name || '', email: u.email || '', photo: u.picture || '' });
            } catch { no(new Error('Google did not return your profile. Try again.')); }
          }
        }).requestAccessToken();
      })
    },
    facebook: {
      name: 'Facebook', ready: () => !!AUTH_CONFIG.facebookAppId, script: 'https://connect.facebook.net/en_US/sdk.js',
      init: () => FB.init({ appId: AUTH_CONFIG.facebookAppId, version: AUTH_CONFIG.facebookVersion, xfbml: false }),
      signIn: () => new Promise((ok, no) => {
        FB.login(r => {
          if (!r.authResponse) return no(cancelled());
          FB.api('/me', { fields: 'first_name,last_name,email,picture.width(200)' }, u =>
            !u || u.error ? no(new Error('Facebook did not return your profile. Try again.'))
              : ok({ first: u.first_name || '', last: u.last_name || '', email: u.email || '', photo: u.picture?.data?.url || '' }));
        }, { scope: 'public_profile,email' });
      })
    },
    apple: {
      name: 'Apple', ready: () => !!(AUTH_CONFIG.appleServicesId && AUTH_CONFIG.appleRedirectUri),
      script: 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js',
      init: () => AppleID.auth.init({ clientId: AUTH_CONFIG.appleServicesId, scope: 'name email', redirectURI: AUTH_CONFIG.appleRedirectUri, usePopup: true }),
      signIn: async () => {
        let r;
        try { r = await AppleID.auth.signIn(); }
        catch (e) { throw /closed|cancel/i.test(e?.error || '') ? cancelled() : new Error('Apple sign-in did not finish.'); }
        // Apple sends the name only the first time a person signs in
        let email = r.user?.email || '';
        try { email ||= JSON.parse(atob(r.authorization.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch { /* keep empty */ }
        return { first: r.user?.name?.firstName || '', last: r.user?.name?.lastName || '', email, photo: '' };
      }
    }
  };

  // Load the scripts when the page with the buttons opens. A click must open the window right away, or browsers block it.
  const start = p => p.started ??= loadScript(p.script).then(() => p.init?.()).then(() => { p.loaded = true; }, e => { delete p.started; throw e; });
  return {
    name: id => providers[id].name,
    isReady: id => providers[id].ready(),
    prepare: () => { if (location.protocol !== 'file:') Object.values(providers).forEach(p => p.ready() && start(p).catch(() => {})); },
    async signIn(id) {
      const p = providers[id];
      if (location.protocol === 'file:') throw new Error('Real sign-in needs the site to run from a web address. See README.');
      if (!p.loaded) await start(p);
      return p.signIn();
    }
  };
})();
