export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  userType: "tenant" | "landlord";
  avatarUrl?: string | null;
};

export type AuthSession = {
  user: AuthUser;
  expiresAt: number;
};

const SESSION_KEY = "nestmate_session";

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setSession(user: AuthUser): void {
  const session: AuthSession = {
    user,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

const USERS_KEY = "nestmate_users";

export function getStoredUsers(): Record<
  string,
  { email: string; password: string; fullName: string; userType: "tenant" | "landlord" }
> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveUsers(
  users: Record<string, { email: string; password: string; fullName: string; userType: "tenant" | "landlord" }>,
): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(
  email: string,
  password: string,
  fullName: string,
  userType: "tenant" | "landlord",
): AuthUser {
  const users = getStoredUsers();
  if (users[email]) {
    throw new Error("An account with this email already exists");
  }
  users[email] = { email, password, fullName, userType };
  saveUsers(users);
  const user: AuthUser = {
    id: `user_${crypto.randomUUID().slice(0, 8)}`,
    email,
    fullName,
    userType,
  };
  setSession(user);
  return user;
}

export function loginUser(email: string, password: string): AuthUser {
  const users = getStoredUsers();
  const stored = users[email];
  if (!stored || stored.password !== password) {
    throw new Error("Invalid email or password");
  }
  const user: AuthUser = {
    id: `user_${crypto.randomUUID().slice(0, 8)}`,
    email,
    fullName: stored.fullName,
    userType: stored.userType,
  };
  setSession(user);
  return user;
}
