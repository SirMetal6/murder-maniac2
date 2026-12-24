// Memoria del telefono; dove è bloccata (navigazione privata, anteprime) vale solo finché la pagina è aperta.
const fallback = new Map<string, string>();

export const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key) ?? fallback.get(key) ?? null;
  } catch {
    return fallback.get(key) ?? null;
  }
};

export const write = (key: string, value: string | null) => {
  if (value === null) fallback.delete(key);
  else fallback.set(key, value);
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // resta nella copia in memoria
  }
};
