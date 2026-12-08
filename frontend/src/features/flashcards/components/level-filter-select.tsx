// Multiple choice of levels A1-C2 for the level filter of a book (null = all levels chosen).
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { LEVELS } from '../data/notes';

type LevelFilterSelectProps = {
  label: string;
  value: string[] | null;
  onChange: (value: string[] | null) => void;
};

export function LevelFilterSelect({ label, value, onChange }: LevelFilterSelectProps) {
  const palette = usePalette();
  const chosen = value ?? [...LEVELS];

  function toggle(level: string) {
    const next = chosen.includes(level) ? chosen.filter((item) => item !== level) : [...chosen, level];
    onChange(next.length === LEVELS.length ? null : LEVELS.filter((item) => next.includes(item)));
  }

  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <View role="group" aria-label={label} style={styles.chips}>
        {LEVELS.map((level) => {
          const selected = chosen.includes(level);
          return (
            <Pressable
              key={level}
              role="checkbox"
              aria-checked={selected}
              aria-label={level}
              onPress={() => toggle(level)}
              style={[
                styles.chip,
                { borderColor: selected ? palette.primary : palette.border },
                selected && { backgroundColor: palette.primary },
              ]}
            >
              <AppText variant="caption" style={{ color: selected ? palette.onPrimary : palette.text }}>
                {level}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
});
