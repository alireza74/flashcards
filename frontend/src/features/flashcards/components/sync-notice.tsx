// Hinweis, wenn Aenderungen noch nicht gesendet oder vom Server abgelehnt wurden.
// Ruhig gehalten: offline zu lernen ist normal, kein Fehler.
// Rejected changes can be sent again (e.g. after the missing server migration was applied).

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { reportError } from '@/core/monitoring/error-sink';
import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { spacing } from '@/shared/ui/theme';

import { retryFailedChanges } from '../sync/sync-engine';
import { useSyncStatus } from '../sync/sync-status';
import { requestSync } from '../sync/sync-triggers';

export function SyncNotice() {
  const { t } = useTranslation();
  const { pendingCount, failedCount, failedError, answersNotInCards, phase } = useSyncStatus();
  const [retrying, setRetrying] = useState(false);

  const retry = async () => {
    setRetrying(true);
    try {
      await retryFailedChanges();
      requestSync();
    } catch (error) {
      reportError(error, { context: { source: 'flashcards sync retry' } });
    } finally {
      setRetrying(false);
    }
  };

  if (failedCount > 0) {
    const text = t('flashcards.sync.failed', { count: failedCount });
    return (
      <View style={styles.box}>
        <FormMessage
          tone="error"
          text={failedError ? `${text}\n${t('flashcards.sync.lastError', { error: failedError })}` : text}
        />
        <Button
          title={t('flashcards.sync.retry')}
          variant="secondary"
          onPress={() => void retry()}
          loading={retrying}
          disabled={retrying || phase === 'syncing'}
        />
      </View>
    );
  }
  // two devices (improvement 16): only a count so far, shown after the sync
  const conflicts =
    answersNotInCards > 0 ? (
      <FormMessage tone="info" text={t('flashcards.sync.answersNotInCards', { count: answersNotInCards })} />
    ) : null;
  if (pendingCount > 0 && phase !== 'syncing') {
    return (
      <View style={styles.box}>
        <FormMessage tone="info" text={t('flashcards.sync.pending', { count: pendingCount })} />
        {conflicts}
      </View>
    );
  }
  return conflicts;
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
});
