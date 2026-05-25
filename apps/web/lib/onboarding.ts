export function onboardingKey(userId?: string): string {
  return userId ? `nestmate_onboarded_${userId}` : "nestmate_onboarded";
}

export function completeOnboarding(userId?: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(onboardingKey(userId), "true");
  } catch {
    // localStorage unavailable (private browsing, etc.)
  }
}

export function isOnboardingDone(userId?: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(onboardingKey(userId)) === "true";
  } catch {
    return false;
  }
}
