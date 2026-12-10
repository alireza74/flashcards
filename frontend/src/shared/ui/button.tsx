// Schaltflaeche in drei Varianten: primary (Hauptaktion), secondary, link (Textlink).
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

// Ausnahme von der Schichtregel: breadcrumbs.ts hat keine weiteren Abhaengigkeiten.
import { addBreadcrumb } from '@/core/monitoring/breadcrumbs';

import { radius, spacing, usePalette } from './theme';

type ButtonProps = {
  title: string;
  /** optional second line, small (e.g. the next interval on the study buttons) */
  subtitle?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'link';
  loading?: boolean;
  disabled?: boolean;
  // Kennung fuer Oberflaechentests (Maestro), unabhaengig von Sprache und Beschriftung
  testID?: string;
};

export function Button({
  title,
  subtitle,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  testID,
}: ButtonProps) {
  const palette = usePalette();
  const inactive = disabled || loading;

  const containerStyle =
    variant === 'primary'
      ? { backgroundColor: palette.primary }
      : variant === 'secondary'
        ? { borderColor: palette.border, borderWidth: 1 }
        : undefined;
  const textColor = variant === 'primary' ? palette.onPrimary : palette.primary;

  return (
    <Pressable
      testID={testID}
      // role/aria-* statt accessibility*: wird von iOS, Android und Web gleich verstanden
      role="button"
      // Name fuer Screenreader; sonst ist die Schaltflaeche waehrend des Ladens namenlos
      aria-label={subtitle ? `${title}, ${subtitle}` : title}
      aria-disabled={inactive}
      aria-busy={loading}
      disabled={inactive}
      onPress={() => {
        // Schritt fuer Fehlerberichte: welcher Knopf (Beschriftung ist ein fester App-Text)
        addBreadcrumb('ui', `Knopf: ${title}`);
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        variant === 'link' ? styles.link : styles.box,
        containerStyle,
        (pressed || inactive) && styles.dimmed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <Text style={[styles.text, { color: textColor }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: textColor }]}>{subtitle}</Text> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  // 44 px: Mindestgroesse einer Tippflaeche nach Apple/Google, kompakter als vorher (48)
  box: { borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 44 },
  link: { paddingVertical: spacing.sm },
  text: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 12, opacity: 0.85 },
  dimmed: { opacity: 0.6 },
});
