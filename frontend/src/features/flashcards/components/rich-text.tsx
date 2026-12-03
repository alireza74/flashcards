// Zeigt formatierten Kartentext an (Regeln in study/rich-text.ts).
// - kurzer Text: gross und mittig (wie bisher bei Vokabeln)
// - langer Text, Listen, Code: linksbuendig in Lesegroesse
// - Codeblock: Festbreitenschrift, eigener Hintergrund, seitlich scrollbar (lange Zeilen brechen nicht um)
// - nach einer Trennlinie (---): kleiner und grau (Erklaerung, Quelle) - nur bei Karten
// - variant="document" (Lektionstext): immer Lesegroesse, Trennlinie ist nur eine Linie
// - Ueberschriften (#, ##, ###) und Links [Text](https://...); Links oeffnen den Browser (Linking)
// - ```diagram: Ablaufdiagramm mit Kaesten und Pfeilen (components/diagram-view.tsx)
// - Tabelle: seitlich scrollbar, Rahmen, Kopfzeile fett (components/rich-text-blocks.tsx)
// - :::pitfall / :::important / :::exam: farbiger Hinweiskasten; :::solution: aufklappbare Loesung
//   (Inhalt eines Kastens wird mit denselben Regeln gezeigt, auch verschachtelt)
// - :::quiz: Quizfrage mit Antwortknoepfen (components/quiz-view.tsx); onQuizAnswered(id) bei der ersten
//   Antwort - in Lektionen und Karten gleich
// - ![Text](storage:...): Bild mit Zwischenspeicher und Vollbild-Zoom (components/lesson-image.tsx)

import { Fragment, useMemo, type ReactNode } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { isShortText, parseRichText, type Block, type Inline } from '../study/rich-text';
import { DiagramView } from './diagram-view';
import { LessonImage } from './lesson-image';
import { QuizView } from './quiz-view';
import { CalloutBox, SolutionBox, TableView } from './rich-text-blocks';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

type Props = {
  source: string;
  variant?: 'card' | 'document';
  /** erste Antwort auf Quizfrage id (laufende Nummer im Text) */
  onQuizAnswered?: (id: number) => void;
};

export function RichText({ source, variant = 'card', onQuizAnswered }: Props) {
  const palette = usePalette();
  const blocks = useMemo(() => parseRichText(source), [source]);
  const isDocument = variant === 'document';
  const short = !isDocument && isShortText(blocks);

  const renderInline = (parts: Inline[], key: string | number) => (
    <Fragment key={key}>
      {parts.map((part, index) => (
        <Text
          key={index}
          style={[
            part.bold ? styles.bold : null,
            part.code ? [styles.inlineCode, { backgroundColor: palette.background }] : null,
            part.link ? [styles.link, { color: palette.primary }] : null,
          ]}
          {...(part.link
            ? {
                role: 'link' as const,
                onPress: () => void Linking.openURL(part.link!).catch(() => undefined),
              }
            : {})}
        >
          {part.text}
        </Text>
      ))}
    </Fragment>
  );

  /** Bloecke zeichnen; secondaryFrom: ab diesem Index klein und grau (Karten nach der ersten Trennlinie). */
  const renderBlocks = (list: Block[], secondaryFrom: number): ReactNode =>
    list.map((block, index) => {
      const secondary = secondaryFrom !== -1 && index > secondaryFrom;
      const textStyle = [
        short ? styles.shortText : secondary ? styles.noteText : styles.longText,
        { color: secondary ? palette.textSecondary : palette.text },
      ];
      switch (block.type) {
        case 'rule':
          return <View key={index} style={[styles.rule, { backgroundColor: palette.border }]} />;
        case 'heading':
          return (
            <Text
              key={index}
              role="heading"
              aria-level={block.level}
              style={[styles[`heading${block.level}`], { color: palette.text }]}
            >
              {renderInline(block.text, 0)}
            </Text>
          );
        case 'paragraph':
          return (
            <Text key={index} style={textStyle}>
              {block.lines.map((line, lineIndex) => (
                <Fragment key={lineIndex}>
                  {lineIndex > 0 ? '\n' : null}
                  {renderInline(line, lineIndex)}
                </Fragment>
              ))}
            </Text>
          );
        case 'list':
          return (
            <View key={index} style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.listItem}>
                  <Text style={[textStyle, styles.listMarker]}>{block.ordered ? `${itemIndex + 1}.` : '•'}</Text>
                  <Text style={[textStyle, styles.listText]}>{renderInline(item, itemIndex)}</Text>
                </View>
              ))}
            </View>
          );
        case 'diagram':
          return <DiagramView key={index} diagram={block.diagram} renderInline={renderInline} />;
        case 'table':
          return <TableView key={index} table={block} renderInline={renderInline} />;
        case 'callout': {
          // Im Kasten gilt die Trennlinien-Regel nicht: Inhalt immer in normaler Lesegroesse
          const content = <View style={styles.container}>{renderBlocks(block.blocks, -1)}</View>;
          return block.kind === 'solution' ? (
            <SolutionBox key={index} title={block.title} renderInline={renderInline}>
              {content}
            </SolutionBox>
          ) : (
            <CalloutBox key={index} kind={block.kind} title={block.title} renderInline={renderInline}>
              {content}
            </CalloutBox>
          );
        }
        case 'quiz':
          return (
            <QuizView
              key={index}
              quiz={block.quiz}
              renderInline={renderInline}
              onAnswered={onQuizAnswered ? () => onQuizAnswered(block.id) : undefined}
            />
          );
        case 'image':
          return <LessonImage key={`${index}-${block.src}`} src={block.src} caption={block.caption} />;
        case 'code':
          return (
            <ScrollView
              key={index}
              horizontal
              style={[styles.codeBox, { backgroundColor: palette.background, borderColor: palette.border }]}
              contentContainerStyle={styles.codeContent}
            >
              <Text style={[styles.code, { color: palette.text }]} selectable>
                {block.text}
              </Text>
            </ScrollView>
          );
      }
    });

  const firstRule = isDocument ? -1 : blocks.findIndex((block) => block.type === 'rule');
  return <View style={styles.container}>{renderBlocks(blocks, firstRule)}</View>;
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: spacing.md },
  shortText: { fontSize: 24, lineHeight: 32, textAlign: 'center' },
  longText: { fontSize: 17, lineHeight: 25, textAlign: 'auto' },
  noteText: { fontSize: 15, lineHeight: 22, textAlign: 'auto' },
  heading1: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  heading2: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  heading3: { fontSize: 17, lineHeight: 25, fontWeight: '700' },
  bold: { fontWeight: '700' },
  link: { textDecorationLine: 'underline' },
  inlineCode: { fontFamily: MONO, fontSize: 15 },
  rule: { height: 1, alignSelf: 'stretch' },
  list: { gap: spacing.xs },
  listItem: { flexDirection: 'row', gap: spacing.sm },
  listMarker: { minWidth: 18 },
  listText: { flex: 1 },
  codeBox: { borderWidth: 1, borderRadius: radius.sm, flexGrow: 0 },
  codeContent: { padding: spacing.md },
  code: { fontFamily: MONO, fontSize: 13, lineHeight: 19 },
});
