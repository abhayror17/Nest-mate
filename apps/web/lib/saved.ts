const SAVED_IDS_KEY = "nestmate_saved";
export const SAVED_CHANGED_EVENT = "nestmate:saved-changed";

function dispatchSavedChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SAVED_CHANGED_EVENT));
}

export function getSavedIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_IDS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleSaved(id: string): boolean {
  const ids = getSavedIds();
  const idx = ids.indexOf(id);
  if (idx >= 0) {
    ids.splice(idx, 1);
    localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
    dispatchSavedChanged();
    return false;
  }
  ids.push(id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
  dispatchSavedChanged();
  return true;
}
