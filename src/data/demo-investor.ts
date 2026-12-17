// The one place the demo investor is defined. Change the values here and the
// login note, header and greeting all update. Demo only: not real authentication.
export const DEMO_INVESTOR = {
  name: 'Alex Morgan',
  username: 'investor',
  email: 'investor@example.com',
  password: 'Welcome2026',
  // Demo only, and public: it is shown on the login and verify screens. Not real authentication.
  authenticatorCode: '482913',
} as const
