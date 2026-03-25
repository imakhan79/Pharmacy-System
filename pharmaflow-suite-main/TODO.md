# Supabase Integration Plan for PharmaFlow

## Completed Steps
- [x] Install @supabase/supabase-js dependency
- [x] Create .env.example with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

## Pending Steps
1. [x] Create src/lib/supabase.ts client
2. [x] Create src/contexts/AuthContext.tsx with provider/hooks
3. [x] Update src/main.tsx to wrap with AuthProvider
4. [x] Create src/pages/Login.tsx
5. [x] Update src/App.tsx with login route and guards
6. [x] Update src/components/AppLayout.tsx with user/logout
7. Replace src/lib/store.ts with Supabase functions (queries)
8. Update pages (Dashboard etc.) to use queries
9. Provide Supabase SQL for tables (tokens, medicines, etc.)
10. Test with npm run dev

User needs to: Add keys to .env from dashboard, create Supabase tables, npm run dev.

