import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Genera el PDF y abre la hoja de compartir; si no hay, abre el diálogo de impresión. */
export async function exportQuotePdf(html: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  } else {
    await Print.printAsync({ uri });
  }
}
