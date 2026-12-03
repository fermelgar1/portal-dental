/**
 * En web, expo-print imprime la página entera y expo-sharing no comparte archivos locales:
 * se imprime el HTML de la cotización en un iframe oculto y el navegador ofrece "Guardar como PDF".
 */
export async function exportQuotePdf(html: string): Promise<void> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  Object.assign(iframe.style, { position: 'fixed', width: '0', height: '0', border: '0', right: '0', bottom: '0' });
  document.body.appendChild(iframe);
  try {
    await new Promise<void>((resolve) => {
      iframe.onload = () => resolve();
      iframe.srcdoc = html;
    });
    const win = iframe.contentWindow;
    if (!win) throw new Error('Sin ventana para imprimir');
    win.focus();
    win.print();
  } finally {
    // print() bloquea hasta cerrar el diálogo en la mayoría de navegadores; se retira después.
    setTimeout(() => iframe.remove(), 1000);
  }
}
