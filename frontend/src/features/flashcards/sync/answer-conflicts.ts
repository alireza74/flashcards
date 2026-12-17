// Two devices (improvement 16, 17.12.2026): cards sync as whole rows, the newer one wins (sync/pull.ts). If the
// same card is answered on two devices before they sync, both answers stay in review_logs, but the card state
// knows only one of them. First step: only count such answers - a learning entry (is_test = 0) newer than the
// card's last review. Recalculating the card from its history is decided only if this count shows hits.

import type { LocalDb } from '../db/local-db-types';

/** Learning answers that are not part of their card's current state (answered on another device meanwhile). */
export async function countAnswersNotInCards(db: LocalDb): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>(
    `SELECT count(*) AS n FROM review_logs r JOIN cards c ON c.id = r.card_id
     WHERE r.is_test = 0 AND c.deleted_at IS NULL
       AND (c.last_review_at IS NULL OR r.reviewed_at > c.last_review_at)`,
    [],
  );
  return row?.n ?? 0;
}
