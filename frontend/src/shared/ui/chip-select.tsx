// Auswahl als umbrechende Kacheln (fuer viele Optionen auf schmalen Bildschirmen).
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

type ChipOption<T extends string> = { value: T; label: string; color?: string; disabled?: boolean };

type ChipSelectProps<T extends string> = {
  label?: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Exactly one option selected (radio group). */
export function ChipSelect<T extends string>({ label, options, value, onChange }: ChipSelectProps<T>) {
  return (
    <ChipGroup
      label={label}
      options={options}
      multiple={false}
      isSelected={(option) => option === value}
      onPress={onChange}
    />
  );
}

type ChipMultiSelectProps<T extends string> = {
  label?: string;
  options: ChipOption<T>[];
  values: readonly T[];
  /** called with the tapped option; the caller adds or removes it */
  onToggle: (value: T) => void;
};

/** Any number of options selected (checkboxes), e.g. several articles of a noun. */
export function ChipMultiSelect<T extends string>({ label, options, values, onToggle }: ChipMultiSelectProps<T>) {
  return (
    <ChipGroup
      label={label}
      options={options}
      multiple
      isSelected={(option) => values.includes(option)}
      onPress={onToggle}
    />
  );
}

type ChipGroupProps<T extends string> = {
  label?: string;
  options: ChipOption<T>[];
  multiple: boolean;
  isSelected: (value: T) => boolean;
  onPress: (value: T) => void;
};

function ChipGroup<T extends string>({ label, options, multiple, isSelected, onPress }: ChipGroupProps<T>) {
  const palette = usePalette();

  return (
    <View style={styles.wrapper}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View role={multiple ? 'group' : 'radiogroup'} aria-label={label} style={styles.chips}>
        {options.map((option) => {
          const selected = isSelected(option.value);
          const accent = option.color ?? palette.primary;
          return (
            <Pressable
              key={option.value}
              role={multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              aria-label={option.label}
              aria-disabled={option.disabled}
              disabled={option.disabled}
              onPress={() => onPress(option.value)}
              style={[
                styles.chip,
                option.disabled && styles.disabled,
                { borderColor: selected ? accent : palette.border },
                selected && { backgroundColor: accent },
              ]}
            >
              <AppText variant="caption" style={{ color: selected ? palette.onPrimary : palette.text }}>
                {option.label}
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
  disabled: { opacity: 0.45 },
  chip: { borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
});
