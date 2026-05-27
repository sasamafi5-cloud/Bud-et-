const inMemoryStorage = new Map<string, string>();

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) return value;
    } catch (e) {
      console.warn("localStorage is disabled or secure sandbox restricts access. Using memory fallback.", e);
    }
    return inMemoryStorage.get(key) || null;
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("localStorage is disabled or secure sandbox restricts access. Saving in memory.", e);
    }
    inMemoryStorage.set(key, value);
  },
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn("localStorage is disabled or secure sandbox restricts access. Removing from memory.", e);
    }
    inMemoryStorage.delete(key);
  }
};
