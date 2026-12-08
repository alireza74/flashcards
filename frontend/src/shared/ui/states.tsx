// Einheitliche Lade- und Fehlerzustaende. Jede Seite, die Daten laedt, nutzt diese
// statt eigener Spinner und Fehlermeldungen.
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from './app-text';
import { Button } from './button';
import { spacing, usePalette } from './theme';

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  const palette = usePalette();

  return (
    <View style={styles.container} aria-busy role="progressbar" aria-label={label ?? t('common.loading')}>
      <ActivityIndicator color={palette.primary} />
      <AppText tone="secondary" variant="caption">
        {label ?? t('common.loading')}
      </AppText>
    </View>
  );
}

type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
  /** Technical cause, shown small below the message (diagnosis without developer tools, e.g. on iPhone). */
  error?: unknown;
};

function describeError(error: unknown): string | null {
  if (error === undefined || error === null) return null;
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  // On web the local database needs a cross-origin isolated page (SharedArrayBuffer).
  const isolated =
    Platform.OS === 'web' ? ` [crossOriginIsolated=${String((globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated)}]` : '';
  return text + isolated;
}

export function ErrorState({ message, onRetry, error }: ErrorStateProps) {
  const { t } = useTranslation();
  const detail = describeError(error);

  return (
    <View style={styles.container} role="alert">
      <AppText tone="danger">{message}</AppText>
      {detail ? (
        <AppText variant="label" selectable>
          {detail}
        </AppText>
      ) : null}
      {onRetry ? <Button variant="secondary" title={t('common.retry')} onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
});
