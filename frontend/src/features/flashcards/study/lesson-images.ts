// Bilder in Lektionen und Karten: Regeln fuer cards:check, cards:send und die App (ohne App-Abhaengigkeiten).
//
// In der Lektionsdatei:   ![Bildunterschrift](bilder/cockpit.png)    Pfad relativ zur Lektionsdatei
// Nach cards:send:        ![Bildunterschrift](storage:lesson-images/<organization_id>/<sha256>.png)
//
// Ablage: privater Supabase-Storage-Bucket "lesson-images", je Organisation ein Ordner, Dateiname = SHA-256
// des Inhalts (gleiches Bild = gleiche Datei, nie ueberschrieben). Nur eigene Bilder (eigene Screenshots).

export const LESSON_IMAGE_BUCKET = 'lesson-images';
export const STORAGE_PREFIX = 'storage:';
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const IMAGE_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

/** Dateiendung in Kleinbuchstaben ("" wenn keine). */
export function imageExtension(src: string): string {
  const match = /\.([A-Za-z0-9]+)$/.exec(src);
  return match ? match[1].toLowerCase() : '';
}

/** Problem eines Bildziels in der Lektionsdatei (vor dem Senden), sonst null. Groesse prueft der Aufrufer. */
export function localImageProblem(src: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:/i.test(src)) {
    return src.startsWith(STORAGE_PREFIX)
      ? null // schon hochgeladen (z. B. Lektion aus der Cloud zurueckgeschrieben)
      : `Bild "${src}": nur eigene Dateien, keine Adressen (Bild nach lektionen/bilder/ legen)`;
  }
  if (src.startsWith('/') || /^[A-Za-z]:/.test(src)) return `Bild "${src}": Pfad relativ zur Lektionsdatei angeben`;
  const extension = imageExtension(src);
  if (!IMAGE_TYPES[extension]) return `Bild "${src}": Typ .${extension || '?'} nicht erlaubt (png, jpg, webp)`;
  return null;
}

/** Objektpfad im Bucket. */
export function imageObjectPath(organizationId: string, sha256: string, extension: string): string {
  return `${organizationId}/${sha256}.${extension === 'jpeg' ? 'jpg' : extension}`;
}

export function storageSrc(objectPath: string): string {
  return `${STORAGE_PREFIX}${LESSON_IMAGE_BUCKET}/${objectPath}`;
}

/** "storage:lesson-images/<org>/<hash>.png" -> Objektpfad und Dateiname fuer den Zwischenspeicher; sonst null. */
export function parseStorageSrc(src: string): { objectPath: string; fileName: string } | null {
  const prefix = `${STORAGE_PREFIX}${LESSON_IMAGE_BUCKET}/`;
  if (!src.startsWith(prefix)) return null;
  const objectPath = src.slice(prefix.length);
  const match = /^([0-9a-f-]{36})\/([0-9a-f]{64}\.(png|jpg|webp))$/.exec(objectPath);
  return match ? { objectPath, fileName: match[2] } : null;
}
