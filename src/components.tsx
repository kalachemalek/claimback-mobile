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
import { colors, mono, radius, spacing } from './theme';

export function Screen({ children }: { children: ReactNode }) {
  const { calmer } = useApp();
  return (
    <SafeAreaView
      style={[
        styles.screen,
        { backgroundColor: calmer ? colors.bgDeep : colors.purple },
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

/** EN/FR toggle usable on any screen. */
export function LangToggle() {
  const { lang, setLang } = useApp();
  return (
    <View style={styles.langRow}>
      {(['en', 'fr'] as const).map((code) => (
        <Pressable
          key={code}
          accessibilityRole="button"
          accessibilityState={{ selected: lang === code }}
          onPress={() => setLang(code)}
          style={[styles.langBtn, lang === code && styles.langBtnActive]}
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

export function PillButton({
  label,
  onPress,
  variant = 'ember',
}: {
  label: string;
  onPress?: () => void;
  variant?: 'ember' | 'slate' | 'ghost';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        variant === 'ember' && styles.pillEmber,
        variant === 'slate' && styles.pillSlate,
        variant === 'ghost' && styles.pillGhost,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

export function CountdownChip({ days }: { days: number }) {
  const urgent = days <= 3;
  const soon = days <= 7;
  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: urgent
            ? colors.ember
            : soon
              ? colors.warning
              : colors.orchid,
        },
      ]}
    >
      <Text style={styles.chipText}>{days}d</Text>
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
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ true: colors.orchid, false: colors.slate }}
        thumbColor={colors.white}
      />
    </View>
  );
}

const decisionOrder: Decision[] = ['keep', 'review', 'cancel'];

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
            accessibilityState={{ selected: active }}
            onPress={() => onChange(decision)}
            style={[
              styles.toggle,
              active &&
                (decision === 'cancel'
                  ? styles.toggleCancel
                  : decision === 'review'
                    ? styles.toggleReview
                    : styles.toggleKeep),
            ]}
          >
            <Text
              style={[styles.toggleText, active && styles.toggleTextActive]}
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
    borderColor: colors.warning,
    borderWidth: 1,
    borderRadius: radius.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.warning,
    fontFamily: mono,
    fontSize: 11,
    letterSpacing: 1,
  },
  langRow: { flexDirection: 'row', gap: spacing.xs },
  langBtn: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 36,
    justifyContent: 'center',
  },
  langBtnActive: { backgroundColor: colors.orchid, borderColor: colors.orchid },
  langText: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  langTextActive: { color: colors.white, fontWeight: '700' },
  sectionLabel: {
    color: colors.orchid,
    fontFamily: mono,
    fontSize: 13,
    letterSpacing: 1,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  pill: {
    borderRadius: radius.pill,
    paddingVertical: 16,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  pillEmber: { backgroundColor: colors.ember },
  pillSlate: { backgroundColor: colors.slate },
  pillGhost: { borderColor: colors.orchid, borderWidth: 1 },
  pillText: { color: colors.white, fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  chip: {
    borderRadius: radius.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 52,
    alignItems: 'center',
  },
  chipText: { color: colors.white, fontFamily: mono, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  switchLabel: { color: colors.white, fontSize: 14, flex: 1 },
  disabledText: { color: colors.muted },
  toggleRow: { flexDirection: 'row', gap: spacing.xs },
  toggle: {
    flex: 1,
    borderRadius: radius.chip,
    borderColor: colors.border,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
    minHeight: 36,
    justifyContent: 'center',
  },
  toggleKeep: { backgroundColor: colors.orchid, borderColor: colors.orchid },
  toggleReview: { backgroundColor: colors.slate, borderColor: colors.slate },
  toggleCancel: { backgroundColor: colors.ember, borderColor: colors.ember },
  toggleText: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  toggleTextActive: { color: colors.white, fontWeight: '700' },
});
