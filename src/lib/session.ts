// Mock client-side session for MVP. No real auth.
export type Role = "hirer" | "seller";
export type WorkType = "physical" | "digital";

export interface Session {
  name: string;
  email: string;
  role: Role;
  altRoleEnabled: boolean; // can act as the other role too
  city: string;
  workType: WorkType;
}

const KEY = "giggsdone_session_v1";

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function setSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("giggsdone:session"));
}

export function updateSession(patch: Partial<Session>) {
  const cur = getSession();
  if (!cur) return;
  setSession({ ...cur, ...patch });
}

export function clearSession() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("giggsdone:session"));
}
