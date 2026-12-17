// Content of one card as shown in studying and in the shelf: front, back, vocabulary view, hints.
// Read only; nothing here changes the card.

import type { LocalDb } from '../db/local-db-types';
import { ARTICLE_TEMPLATE_ORD } from '../db/system-note-types';
import { visibleFields, type HiddenCardParts } from '../study/card-parts';
import { nounOf } from '../study/games/article-game';
import { renderTemplate } from '../study/render';
import { readVocabulary } from '../study/vocabulary-fields';
import { EXPLAIN_TAG, MARKED_TAG, parseTags } from './notes';

export type CardContent = {
  marked: boolean;
  explain: boolean;
  article: boolean;
  /** vocabulary word in front: built from its parts; the reverse direction keeps the template */
  vocabulary: { view: ReturnType<typeof readVocabulary>; level: string | null; example: string } | null;
  typeKey: string | null;
  front: string;
  back: string;
};

export async function loadCardContent(db: LocalDb, cardId: string, hiddenParts: HiddenCardParts): Promise<CardContent> {
  const row = await db.getFirstAsync<{
    fields: string;
    tags: string | null;
    level: string | null;
    type_key: string | null;
    template_ord: number;
    front_template: string;
    back_template: string;
  }>(
    `SELECT n.fields, n.tags, n.level, nt.key AS type_key, c.template_ord, t.front_template, t.back_template
     FROM cards c
     JOIN notes n ON n.id = c.note_id
     JOIN note_types nt ON nt.id = n.note_type_id
     JOIN card_templates t ON t.note_type_id = n.note_type_id AND t.ord = c.template_ord
     WHERE c.id = ?`,
    [cardId],
  );
  const fields = JSON.parse(row?.fields ?? '{}') as Record<string, string>;
  const typeKey = row?.type_key ?? null;
  const shown = visibleFields(fields, typeKey, hiddenParts);
  const tags = parseTags(row?.tags);
  // article card (improvement 14): noun in front, article + noun on the back; old notes split on the fly
  const article = typeKey === 'vocabulary' && row?.template_ord === ARTICLE_TEMPLATE_ORD ? nounOf(fields) : null;
  return {
    marked: tags.includes(MARKED_TAG),
    explain: tags.includes(EXPLAIN_TAG),
    article: article !== null,
    vocabulary:
      typeKey === 'vocabulary' && row?.template_ord === 0
        ? { view: readVocabulary(fields), level: row.level, example: fields.example ?? '' }
        : null,
    typeKey,
    front: article ? article.noun : renderTemplate(row?.front_template ?? '', shown),
    back: article ? `${article.article} ${article.noun}` : renderTemplate(row?.back_template ?? '', shown),
  };
}
