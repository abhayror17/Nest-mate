const SAVED_IDS_KEY = "nestmate_saved";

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
    return false;
  }
  ids.push(id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
  return true;
}
