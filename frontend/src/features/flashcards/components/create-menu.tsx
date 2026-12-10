// "+" in the header of the desk and the library: new card, new book or shelf (library tab), new area (setup).
// Anki import stays in the deck menu because it needs a target deck.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { MoreMenu } from '@/shared/ui/header-buttons';

export function CreateMenu() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <MoreMenu
      icon="plus"
      label={t('flashcards.create.open')}
      items={[
        { key: 'card', label: t('flashcards.create.card'), onPress: () => router.push('/cards/new') },
        { key: 'book', label: t('flashcards.create.book'), onPress: () => router.navigate('/library') },
        { key: 'area', label: t('flashcards.create.area'), onPress: () => router.push('/setup') },
      ]}
    />
  );
}
