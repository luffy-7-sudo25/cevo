/* Sign-in settings.
   Leave a value empty to keep that button in demo mode.
   These ids are public by design. Never put a client SECRET in this file. */
const AUTH_CONFIG = {
  // This id only works on the published site, so other addresses stay in demo mode.
  googleClientId: location.hostname === 'luffy-7-sudo25.github.io'
    ? '453530555667-s2dhb347a1ri4pbde1npj16fo2fg0cf1.apps.googleusercontent.com' : '',
  facebookAppId: '',         // 1234567890
  facebookVersion: 'v26.0',
  appleServicesId: '',       // com.example.cevo
  appleRedirectUri: ''       // https://your-site.com/ (must match the Apple settings exactly)
};
