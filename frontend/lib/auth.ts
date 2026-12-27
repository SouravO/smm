// shortcut: a dummy login with a public password and a forgeable cookie. It only
// keeps casual visitors out; replace with Supabase Auth (M3) at MVP, before any real data.
export const DUMMY_USER = { username: "Admin", password: "admin@123" };
export const SESSION_COOKIE = "dummy-session";
