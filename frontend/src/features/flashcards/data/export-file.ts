// Save a CSV export (data/export-csv.ts): browser = download, phone = share dialog (same way as the data export in
// core/privacy/privacy-api.ts).

import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export async function shareCsv(fileName: string, text: string): Promise<void> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
}

/** File name with today's date, e.g. karten-2026-12-17.csv. */
export function exportFileName(prefix: string, now = Date.now()): string {
  return `${prefix}-${new Date(now).toISOString().slice(0, 10)}.csv`;
}
