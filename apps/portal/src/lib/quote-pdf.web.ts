/**
 * En web, expo-print imprime la página entera y expo-sharing no comparte archivos locales:
 * se imprime el HTML de la cotización en un iframe oculto y el navegador ofrece "Guardar como PDF".
 */
export async function exportQuotePdf(html: string): Promise<void> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  Object.assign(iframe.style, { position: 'fixed', width: '0', height: '0', border: '0', right: '0', bottom: '0' });
  document.body.appendChild(iframe);
  await new Promise<void>((resolve) => {
    iframe.onload = () => resolve();
    iframe.srcdoc = html;
  });
  const win = iframe.contentWindow;
  if (!win) {
    iframe.remove();
    throw new Error('Sin ventana para imprimir');
  }
  // Safari regresa de print() sin esperar al diálogo: el iframe se retira al terminar la
  // impresión (afterprint), con un respaldo largo por si el evento no llega.
  const fallback = setTimeout(() => iframe.remove(), 10 * 60 * 1000);
  win.addEventListener('afterprint', () => {
    clearTimeout(fallback);
    iframe.remove();
  });
  win.focus();
  win.print();
}
