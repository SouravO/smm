# Frontend

Next.js + TypeScript dashboard with Tailwind CSS, shadcn/ui and Aceternity UI. It has its own `package.json`. Businesses are added and connected on `/businesses`; the dashboard screens have no data yet; see [the screen plan](../docs/frontend-screens.md).

```sh
cd frontend
npm install
npm run dev     # http://localhost:3000
npm run build
npm test        # metric calculations
```

## Sign-in
Until the MVP there is one dummy login, set in `lib/auth.ts`. It is not real security: do not put real data behind it. The Supabase sign-in it replaced is saved in `../docs/m3-supabase-signin.patch`.
