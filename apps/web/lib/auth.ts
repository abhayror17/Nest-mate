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

function generateId(): string {
  try {
    return `user_${crypto.randomUUID().slice(0, 8)}`;
  } catch {
    return `user_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const hashed = await hashPassword(password);
  return hashed === hash;
}

type StoredUser = {
  id: string;
  email: string;
  password: string;
  fullName: string;
  userType: "tenant" | "landlord";
};

const USERS_KEY = "nestmate_users";

export function getStoredUsers(): Record<string, StoredUser> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, StoredUser>): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  userType: "tenant" | "landlord",
): Promise<AuthUser> {
  const users = getStoredUsers();
  if (users[email]) {
    throw new Error("An account with this email already exists");
  }
  const id = generateId();
  const hashedPassword = await hashPassword(password);
  users[email] = { id, email, password: hashedPassword, fullName, userType };
  saveUsers(users);
  const user: AuthUser = { id, email, fullName, userType };
  setSession(user);
  return user;
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  const users = getStoredUsers();
  const stored = users[email];
  if (!stored || !(await verifyPassword(password, stored.password))) {
    throw new Error("Invalid email or password");
  }
  const user: AuthUser = {
    id: stored.id,
    email,
    fullName: stored.fullName,
    userType: stored.userType,
  };
  setSession(user);
  return user;
}
