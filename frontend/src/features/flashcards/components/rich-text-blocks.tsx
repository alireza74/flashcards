// Bausteine des formatierten Texts (components/rich-text.tsx), Regeln in study/rich-text.ts:
// - TableView: Tabelle, seitlich scrollbar. Jede Spalte bekommt eine feste Breite aus ihrem laengsten
//   Zelltext (80 bis 240 Punkte), damit die Spalten aller Zeilen untereinander stehen; Text bricht in der
//   Zelle um. Kopfzeile fett auf "surface".
// - CalloutBox: Hinweiskasten mit farbigem Rand am Zeilenanfang und Ueberschrift
//   (pitfall = Typische Falle, important = Wichtig, exam = Pruefungsrelevant).
// - SolutionBox: Loesung zu einer Uebung, zugeklappt; Antippen zeigt/verbirgt den Inhalt.
// Farben aus der Palette (hell/dunkel); Raender mit Start/End wegen Rechts-nach-links (Persisch).

import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, usePalette, type Palette } from '@/shared/ui/theme';

import type { Block, CalloutKind, Inline } from '../study/rich-text';

type RenderInline = (parts: Inline[], key: string | number) => ReactNode;
type TableBlock = Extract<Block, { type: 'table' }>;

const MIN_COLUMN = 80;
const MAX_COLUMN = 240;
const CHAR_WIDTH = 8; // grobe Breite eines Zeichens bei Schriftgroesse 15
const CELL_PADDING = 2 * spacing.sm;

const plainLength = (parts: Inline[]) => parts.reduce((sum, part) => sum + part.text.length, 0);

/** Breite je Spalte aus dem laengsten Text (Kopf und Zeilen), begrenzt auf 80-240. */
export function columnWidths(table: Pick<TableBlock, 'header' | 'rows'>): number[] {
  return table.header.map((head, column) => {
    const longest = Math.max(plainLength(head), ...table.rows.map((row) => plainLength(row[column] ?? [])));
    return Math.min(MAX_COLUMN, Math.max(MIN_COLUMN, longest * CHAR_WIDTH + CELL_PADDING));
  });
}

export function TableView({ table, renderInline }: { table: TableBlock; renderInline: RenderInline }) {
  const palette = usePalette();
  const widths = columnWidths(table);
  const textAlign = (column: number) => table.align[column] ?? 'left';

  const row = (cells: Inline[][], header: boolean, rowIndex: number) => (
    <View key={rowIndex} style={styles.row}>
      {cells.map((cell, column) => (
        <View
          key={column}
          style={[
            styles.cell,
            { width: widths[column], borderColor: palette.border },
            header ? { backgroundColor: palette.surface } : null,
          ]}
        >
          <Text
            style={[styles.cellText, header ? styles.headerText : null, { color: palette.text, textAlign: textAlign(column) }]}
          >
            {renderInline(cell, 0)}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView horizontal style={styles.tableScroll}>
      <View style={[styles.table, { borderColor: palette.border }]}>
        {row(table.header, true, -1)}
        {table.rows.map((cells, rowIndex) => row(cells, false, rowIndex))}
      </View>
    </ScrollView>
  );
}

function calloutColors(kind: Exclude<CalloutKind, 'solution'>, palette: Palette) {
  switch (kind) {
    case 'pitfall':
      return { accent: palette.warning, surface: palette.warningSurface };
    case 'important':
      return { accent: palette.infoText, surface: palette.infoSurface };
    case 'exam':
      return { accent: palette.accent, surface: palette.accentSurface };
  }
}

type BoxProps = { title: Inline[] | null; renderInline: RenderInline; children: ReactNode };

export function CalloutBox({ kind, title, renderInline, children }: BoxProps & { kind: Exclude<CalloutKind, 'solution'> }) {
  const { t } = useTranslation();
  const palette = usePalette();
  const { accent, surface } = calloutColors(kind, palette);
  return (
    <View style={[styles.callout, { borderColor: accent, backgroundColor: surface }]}>
      <Text style={[styles.calloutLabel, { color: accent }]}>
        {t(`flashcards.richText.${kind}`)}
        {title ? ': ' : null}
        {title ? renderInline(title, 0) : null}
      </Text>
      {children}
    </View>
  );
}

export function SolutionBox({ title, renderInline, children }: BoxProps) {
  const { t } = useTranslation();
  const palette = usePalette();
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.solution, { borderColor: palette.border, backgroundColor: palette.surface }]}>
      <Pressable
        role="button"
        aria-expanded={open}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.solutionHead, pressed && styles.pressed]}
      >
        <Text style={[styles.calloutLabel, { color: palette.infoText }]}>
          {t(open ? 'flashcards.richText.hideSolution' : 'flashcards.richText.showSolution')}
        </Text>
        {title ? <Text style={[styles.solutionTitle, { color: palette.textSecondary }]}>{renderInline(title, 0)}</Text> : null}
      </Pressable>
      {open ? children : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tableScroll: { flexGrow: 0 },
  table: { borderTopWidth: 1, borderStartWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  cell: { borderEndWidth: 1, borderBottomWidth: 1, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  cellText: { fontSize: 15, lineHeight: 21 },
  headerText: { fontWeight: '700' },
  callout: {
    borderStartWidth: 4,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  calloutLabel: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
  solution: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  solutionHead: { paddingVertical: spacing.sm, gap: 2 },
  solutionTitle: { fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.7 },
});
