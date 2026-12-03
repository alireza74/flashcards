// Freischalten ueber Lektionen: Karten, deren Notiz zu einer noch ungelesenen Lektion gehoert
// (lessons.read_at IS NULL), kommen nicht in den Lernstapel und zaehlen nicht in "faellig", "neu heute"
// und im Lernpensum. "Gelesen" setzt read_at - danach erscheinen sie als neue Karten.
// Bewusst NICHT ueber cards.suspended: das bleibt fuer "Karte aussetzen" frei und muesste sonst beim
// Lesen fuer jede Karte geaendert und abgeglichen werden.
// Eine geloeschte Lektion sperrt nichts mehr.

/** Notizen, deren Karten noch gesperrt sind (als Unterabfrage; wird von SQLite einmal berechnet). */
export const LOCKED_NOTE_IDS_SQL = `SELECT ln.id FROM notes ln JOIN lessons ll ON ll.id = ln.lesson_id
  WHERE ll.read_at IS NULL AND ll.deleted_at IS NULL`;

/** Bedingung "Karte ist freigeschaltet" fuer eine Abfrage auf cards (alias = Tabellenname oder Kuerzel). */
export function unlockedCardSql(alias: string): string {
  return `${alias}.note_id NOT IN (${LOCKED_NOTE_IDS_SQL})`;
}
