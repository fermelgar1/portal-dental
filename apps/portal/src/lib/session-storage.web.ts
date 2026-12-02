// Almacenamiento de sesión en web: localStorage.
// En el render estático (build) no existe `window`: se comporta como "sin sesión".
const hasWindow = typeof window !== 'undefined';

export const sessionStorage = {
  getItem: (key: string) => (hasWindow ? window.localStorage.getItem(key) : null),
  setItem: (key: string, value: string) => {
    if (hasWindow) window.localStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (hasWindow) window.localStorage.removeItem(key);
  },
};

// El enlace mágico del correo regresa a la web con la sesión en la URL.
export const detectSessionInUrl = hasWindow;
