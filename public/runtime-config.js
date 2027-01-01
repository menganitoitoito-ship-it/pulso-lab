// El servidor Node sirve la API en el mismo sitio. La compilación de Pages
// sustituye este archivo por su configuración estática.
export const apiBase = new URL('./api/', import.meta.url).href;
