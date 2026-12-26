import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Decision } from './data';
import { useApp } from './state';
import { colors, mono, radius, shadow, spacing } from './theme';

export function Screen({ children }: { children: ReactNode }) {
  const { calmer } = useApp();
  return (
    <SafeAreaView
      style={[
        styles.screen,
        { backgroundColor: calmer ? colors.bgCalm : colors.bg },
      ]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function DemoBadge() {
  const { t } = useApp();
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{t.demoBadge}</Text>
    </View>
  );
}

/** EN/FR segmented toggle usable on any screen. */
export function LangToggle() {
  const { lang, setLang } = useApp();
  return (
    <View style={styles.langRow}>
      {(['en', 'fr'] as const).map((code) => (
        <Pressable
          key={code}
          accessibilityRole="button"
          accessibilityLabel={code === 'en' ? 'English' : 'Français'}
          accessibilityState={{ selected: lang === code }}
          onPress={() => setLang(code)}
          style={({ pressed }) => [
            styles.langBtn,
            lang === code && styles.langBtnActive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[styles.langText, lang === code && styles.langTextActive]}
          >
            {code.toUpperCase()}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function TopRow() {
  return (
    <View style={styles.topRow}>
      <DemoBadge />
      <LangToggle />
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/**
 * Gradient-bloom hero (Lovable): plum surface with a translucent ember
 * bloom top-right and orchid bloom bottom-left. Children render white text.
 */
export function BloomHero({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.hero, style]}>
      <View style={styles.heroEmber} />
      <View style={styles.heroOrchid} />
      <View style={styles.heroContent}>{children}</View>
    </View>
  );
}

export function PillButton({
  label,
  onPress,
  variant = 'ember',
  disabled = false,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'ember' | 'plum' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        variant === 'ember' && styles.pillEmber,
        variant === 'plum' && styles.pillPlum,
        variant === 'ghost' && styles.pillGhost,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[styles.pillText, variant === 'ghost' && styles.pillTextGhost]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function CountdownChip({ days }: { days: number }) {
  const { t } = useApp();
  const urgent = days <= 3;
  const soon = days <= 7;
  return (
    <View
      accessible
      accessibilityLabel={t.inDays(days)}
      style={[
        styles.chip,
        {
          backgroundColor: urgent
            ? colors.emberSoft
            : soon
              ? colors.warningSoft
              : colors.orchidSoft,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          {
            color: urgent
              ? colors.ember
              : soon
                ? colors.warning
                : colors.plum,
          },
        ]}
      >
        {days}d
      </Text>
    </View>
  );
}

export function SwitchRow({
  label,
  value,
  onValueChange,
  disabled = false,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.switchRow}>
      <Text style={[styles.switchLabel, disabled && styles.disabledText]}>
        {label}
      </Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ true: colors.orchid, false: colors.border }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.surfaceMuted}
      />
    </View>
  );
}

const decisionOrder: Decision[] = ['keep', 'review', 'cancel'];
const decisionTextColor: Record<Decision, string> = {
  keep: colors.gainText,
  review: colors.slate,
  cancel: colors.emberText,
};

export function DecisionToggle({
  value,
  onChange,
}: {
  value: Decision;
  onChange: (decision: Decision) => void;
}) {
  const { t } = useApp();
  const labels: Record<Decision, string> = {
    keep: t.keep,
    review: t.review,
    cancel: t.cancel,
  };
  return (
    <View style={styles.toggleRow}>
      {decisionOrder.map((decision) => {
        const active = decision === value;
        return (
          <Pressable
            key={decision}
            accessibilityRole="button"
            accessibilityLabel={labels[decision]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(decision)}
            style={({ pressed }) => [
              styles.toggle,
              active && styles.toggleActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                active && {
                  color: decisionTextColor[decision],
                  fontWeight: '700',
                },
              ]}
            >
              {labels[decision]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.emberSoft,
    borderRadius: radius.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.emberText,
    fontFamily: mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  langRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.chip,
    padding: 3,
    gap: 2,
  },
  langBtn: {
    borderRadius: radius.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 44,
    minWidth: 48,
    justifyContent: 'center',
  },
  langBtnActive: { backgroundColor: colors.card, ...shadow },
  langText: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  langTextActive: { color: colors.plum, fontWeight: '700' },
  sectionLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow,
  },
  hero: {
    backgroundColor: colors.plum,
    borderRadius: radius.hero,
    padding: spacing.md,
    overflow: 'hidden',
    ...shadow,
  },
  heroEmber: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: colors.ember,
    opacity: 0.45,
  },
  heroOrchid: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: colors.orchid,
    opacity: 0.5,
  },
  heroContent: { gap: spacing.sm },
  pill: {
    borderRadius: radius.pill,
    paddingVertical: 16,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  pillEmber: { backgroundColor: colors.emberText, ...shadow },
  pillPlum: { backgroundColor: colors.plum, ...shadow },
  pillGhost: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
  },
  pillText: { color: colors.white, fontSize: 16, fontWeight: '600' },
  pillTextGhost: { color: colors.plum },
  pressed: { opacity: 0.92, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.45 },
  chip: {
    borderRadius: radius.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 52,
    alignItems: 'center',
  },
  chipText: { fontFamily: mono, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  switchLabel: { color: colors.ink, fontSize: 14, flex: 1 },
  disabledText: { color: colors.muted },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.chip,
    padding: 4,
    gap: 4,
  },
  toggle: {
    flex: 1,
    borderRadius: radius.chip,
    paddingVertical: 8,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  toggleActive: { backgroundColor: colors.card, ...shadow },
  toggleText: { color: colors.muted, fontFamily: mono, fontSize: 12 },
});
