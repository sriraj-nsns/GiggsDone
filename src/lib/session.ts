// Real authentication backed by Supabase Auth + a `profiles` table.
// The old version faked this with a localStorage blob. Now sessions are real:
// users sign up/in via Supabase, and role/city/workType live in `profiles`.
//
// IMPORTANT (SSR): TanStack Start renders on the server too. Supabase auth
// only exists in the browser, so every auth read is guarded by
// `typeof window === "undefined"` and all calls happen client-side (effects).

import { supabase } from "@/lib/supabase";

export type Role = "hirer" | "seller";
export type WorkType = "physical" | "digital";

export interface Session {
  name: string;
  email: string;
  role: Role;
  altRoleEnabled: boolean; // can act as the other role too
  city: string;
  workType: WorkType;
  userId: string; // Supabase auth user id
}

const SESSION_EVENT = "giggsdone:session";

// --- Profile row shape (matches supabase/schema.sql) -----------------------
export interface ProfileRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  city: string;
  work_type: WorkType;
  avatar_url: string | null;
  created_at: string;
}

function emit() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EVENT));
  }
}

// Build our app Session from an auth user + profile row.
function toSession(user: { id: string; email?: string }, profile: ProfileRow | null): Session {
  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    name: profile?.name ?? user.email?.split("@")[0] ?? "You",
    role: profile?.role ?? "hirer",
    city: profile?.city ?? "Bengaluru",
    workType: profile?.work_type ?? "physical",
    altRoleEnabled: false,
  };
}

// Get the current session IF a Supabase session exists (client only).
export async function getSession(): Promise<Session | null> {
  if (typeof window === "undefined") return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .maybeSingle();

  return toSession(session.user, (profile as ProfileRow) ?? null);
}

// Local cache used by components that read synchronously (kept for compat).
let cache: Session | null = null;

export function getSessionSync(): Session | null {
  return cache;
}

// Subscribe to auth changes (replaces the old storage-event listener).
export function onAuthChange(cb: (s: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      cache = null;
      cb(null);
      emit();
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .maybeSingle();
    cache = toSession(session.user, (profile as ProfileRow) ?? null);
    cb(cache);
    emit();
  });
  return () => data.subscription.unsubscribe();
}

export async function signUp(opts: {
  name: string;
  email: string;
  password: string;
  role: Role;
  city: string;
  workType: WorkType;
}) {
  const { data, error } = await supabase.auth.signUp({
    email: opts.email,
    password: opts.password,
    options: {
      data: {
        name: opts.name,
        role: opts.role,
        city: opts.city,
        work_type: opts.workType,
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// OAuth sign-in / sign-up (Google, Apple). Supabase handles both signup and
// login through the same call: first-time users get an auth.users row (and our
// handle_new_user trigger creates their profile), returning users just sign in.
// After the provider redirects back to /auth/callback we finish the session.
export type OAuthProvider = "google" | "apple";

export async function signInWithOAuth(provider: OAuthProvider, role: Role = "hirer") {
  if (typeof window === "undefined") return;
  const redirectTo = `${window.location.origin}/auth/callback?role=${role}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
  cache = null;
  emit();
}

// Patch the profile row (role/city/etc). Kept name for compatibility.
export async function updateSession(patch: Partial<Session>) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return;

  const row: Record<string, unknown> = {};
  if (patch.role !== undefined) row.role = patch.role;
  if (patch.city !== undefined) row.city = patch.city;
  if (patch.workType !== undefined) row.work_type = patch.workType;
  if (patch.name !== undefined) row.name = patch.name;

  if (Object.keys(row).length > 0) {
    await supabase.from("profiles").update(row).eq("id", userId);
  }

  // Refresh local cache.
  const fresh = await getSession();
  cache = fresh;
  emit();
}

// setSession is no longer used (signUp handles profile creation via trigger).
// Kept as a no-op shim so old imports don't break; onboarding/auth were updated.
export async function setSession(_s: Partial<Session>): Promise<void> {
  // Profile is created by the DB trigger on signup. Nothing to do here.
  emit();
}

export function clearSession() {
  cache = null;
  emit();
}
