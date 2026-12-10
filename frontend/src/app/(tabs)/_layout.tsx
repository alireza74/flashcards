// Tab bar of the main pages: desk (start page), library, statistics, profile.
// Detail pages (book, study, editor ...) are pushed on the root stack above the tabs, without tab bar.
// Book statistics and a single department have their own stack routes (/deck-stats, /departments/[id]),
// so opening them does not switch the tab.
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Icon, type IconName } from '@/shared/ui/icons';
import { usePalette } from '@/shared/ui/theme';

const TABS: { name: string; icon: IconName; labelKey: string }[] = [
  { name: 'index', icon: 'desk', labelKey: 'tabs.desk' },
  { name: 'library', icon: 'library', labelKey: 'tabs.library' },
  { name: 'stats', icon: 'stats', labelKey: 'tabs.stats' },
  { name: 'profile', icon: 'profile', labelKey: 'tabs.profile' },
];

export default function TabsLayout() {
  const { t } = useTranslation();
  const palette = usePalette();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textSecondary,
        tabBarStyle: { backgroundColor: palette.background, borderTopColor: palette.border },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.labelKey),
            tabBarIcon: ({ color, size }) => (
              <Icon name={tab.icon} color={typeof color === 'string' ? color : palette.text} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
