import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  CountdownChip,
  DemoBadge,
  PillButton,
  Screen,
  SectionLabel,
} from '../../components';
import { daysUntil, formatCad, formatDate, subscriptions } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function SubscriptionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang, cancelled, markCancelled, setDecision } = useApp();
  const sub = subscriptions.find((s) => s.id === id) ?? subscriptions[0];
  const isCancelled = !!cancelled[sub.id];

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()}>
        <Text style={styles.back}>{t.back}</Text>
      </Pressable>
      <DemoBadge />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{sub.name}</Text>
        <CountdownChip days={Math.max(0, daysUntil(sub.nextRenewal))} />
      </View>
      <Text style={styles.muted}>
        ≈ {formatCad(sub.monthlyCad)} / {t.perMonth} · {t.renews}{' '}
        {formatDate(sub.nextRenewal, lang)}
      </Text>

      {sub.priceHistory ? (
        <Card>
          <SectionLabel>{t.priceHistory}</SectionLabel>
          <Text style={styles.history}>
            {sub.priceHistory
              .map((point) => `${point.label}  ${formatCad(point.amountCad)}`)
              .join('  →  ')}
          </Text>
          {sub.note ? <Text style={styles.alert}>{sub.note}</Text> : null}
        </Card>
      ) : null}

      <Card>
        <SectionLabel>{t.howToCancel}</SectionLabel>
        {sub.cancelSteps.map((step, index) => (
          <Text key={step} style={styles.step}>
            {index + 1}. {step}
          </Text>
        ))}
      </Card>

      {isCancelled ? (
        <Text style={styles.success}>✓ {t.cancelledNote}</Text>
      ) : (
        <PillButton
          label={t.iCancelled}
          onPress={() => {
            markCancelled(sub.id);
            setDecision(sub.id, 'cancel');
          }}
        />
      )}
      <PillButton
        label={t.keepSub}
        variant="slate"
        onPress={() => {
          setDecision(sub.id, 'keep');
          router.back();
        }}
      />
      <Text style={styles.caption}>{t.cancelNote}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.orchid, fontFamily: mono, fontSize: 16, paddingVertical: 8 },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: { color: colors.white, fontFamily: mono, fontSize: 28, fontWeight: '700', flex: 1 },
  muted: { color: colors.muted, fontSize: 15 },
  history: { color: colors.white, fontFamily: mono, fontSize: 16 },
  alert: { color: colors.ember, fontSize: 14, fontWeight: '600' },
  step: { color: colors.white, fontSize: 15, lineHeight: 23 },
  success: { color: colors.success, fontSize: 15, fontWeight: '600' },
  caption: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
