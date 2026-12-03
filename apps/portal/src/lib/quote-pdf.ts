import { File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Genera el PDF y abre la hoja de compartir; si no hay, abre el diálogo de impresión. */
export async function exportQuotePdf(html: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html });
  try {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    } else {
      await Print.printAsync({ uri });
    }
  } finally {
    // Contiene datos de salud: no se deja en la caché del dispositivo.
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // Si no se puede borrar, la caché del sistema lo limpiará; no se interrumpe al paciente.
    }
  }
}
