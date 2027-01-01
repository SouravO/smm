// Real sign-in and database are switched on deliberately, after the owner's account exists;
// having the Supabase address set is not enough, or nobody could sign in.
// A production build always uses the real one, so the public dummy password can never go online.
export const usesSupabase = () => process.env.NODE_ENV === "production" || process.env.USE_SUPABASE === "true";

// shortcut: a dummy login with a public password and a forgeable cookie, used only without
// Supabase settings. Delete it, and file storage for results, after the first real sign-in.
export const DUMMY_USER = { username: "Admin", password: "admin@123" };
export const SESSION_COOKIE = "dummy-session";
