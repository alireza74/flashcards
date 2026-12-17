// Leeches: cards that are forgotten again and again (Anki manual "Leeches": threshold 8 lapses, then a warning
// every half threshold, i.e. at 12, 16, ...). cards.lapses counts how often a review card was forgotten.
// The app only points them out (card list filter "Oft vergessen", hint while studying with the mnemonic field);
// it does not suspend them, because there is no screen yet to take a card back in (decision 17.12.2026).

export const LEECH_THRESHOLD = 8;

/** SQL condition on cards (alias c): the card is a leech. */
export const LEECH_SQL = `c.lapses >= ${LEECH_THRESHOLD}`;

/** True if a card that just reached this lapse count should be pointed out: at 8, then 12, 16, ... */
export function isLeechWarning(lapses: number): boolean {
  return lapses >= LEECH_THRESHOLD && (lapses - LEECH_THRESHOLD) % (LEECH_THRESHOLD / 2) === 0;
}
