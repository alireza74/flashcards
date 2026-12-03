// Zeichnet ein Ablaufdiagramm (Regeln in study/diagram.ts) mit einfachen Views:
// - je Schritt eine Zeile mit Kaesten (nebeneinander, gleich breit, Text bricht um)
// - zwischen den Schritten ein Pfeil nach unten, optional mit Beschriftung rechts daneben
// - Bildschirmleser bekommen das Diagramm als einen Satz (diagramToPlain)
// Ohne SVG: Kaesten und Text passen sich so der Handybreite und der Schriftgroesse an.

import { Fragment, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { diagramToPlain, type Diagram } from '../study/diagram';
import type { Inline } from '../study/rich-text';

type Props = {
  diagram: Diagram;
  /** Inline-Formatierung (fett, Code, Link) wie im uebrigen Text */
  renderInline: (parts: Inline[], key: string | number) => ReactNode;
};

export function DiagramView({ diagram, renderInline }: Props) {
  const palette = usePalette();
  return (
    <View style={styles.container} accessible role="img" aria-label={diagramToPlain(diagram)}>
      {diagram.steps.map((step, stepIndex) => (
        <Fragment key={stepIndex}>
          {stepIndex > 0 ? (
            <View style={styles.arrowRow}>
              <View style={styles.arrowSide} />
              <Text style={[styles.arrow, { color: palette.text }]}>↓</Text>
              <View style={styles.arrowSide}>
                {step.arrowLabel ? (
                  <Text style={[styles.arrowLabel, { color: palette.textSecondary }]}>
                    {renderInline(step.arrowLabel, 0)}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}
          <View style={styles.row}>
            {step.boxes.map((box, boxIndex) => (
              <View
                key={boxIndex}
                style={[styles.box, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Text style={[styles.title, { color: palette.text }]}>{renderInline(box.title, 0)}</Text>
                {box.note ? (
                  <Text style={[styles.note, { color: palette.textSecondary }]}>{renderInline(box.note, 0)}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', gap: spacing.sm },
  box: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  title: { fontSize: 15, lineHeight: 21, fontWeight: '600', textAlign: 'center' },
  note: { fontSize: 13, lineHeight: 18, textAlign: 'center', marginTop: 2 },
  // Pfeil mittig zwischen zwei gleich breiten Haelften; die Beschriftung steht in der rechten Haelfte
  // und bricht dort um (lange Texte laufen nicht aus dem Bildschirm)
  arrowRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xs },
  arrowSide: { flex: 1, minWidth: 0 },
  arrow: { fontSize: 26, lineHeight: 30, fontWeight: '700', marginHorizontal: spacing.sm },
  arrowLabel: { fontSize: 13, lineHeight: 18 },
});
