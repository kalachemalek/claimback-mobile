import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  CountdownChip,
  DecisionToggle,
  PillButton,
  Screen,
  SectionLabel,
  SwitchRow,
  TopRow,
} from '../../components';
import {
  daysUntilRenewal,
  formatCad,
  formatDate,
  nextRenewalDate,
} from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function SubscriptionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    t,
    lang,
    subs,
    decisions,
    setDecision,
    cancelStates,
    setCancelState,
    remind,
    toggleRemind,
    remindersEnabled,
  } = useApp();
  const sub = subs.find((s) => s.id === id) ?? subs[0];
  const cancelState = cancelStates[sub.id];
  const days = daysUntilRenewal(sub);
  const history = sub.priceHistory;
  const first = history[0]?.amountCad ?? sub.monthlyCad;
  const last = history[history.length - 1]?.amountCad ?? sub.monthlyCad;
  const pct =
    first > 0 && last !== first
      ? `${last > first ? '+' : ''}${Math.round(((last - first) / first) * 100)}%`
      : null;
  const maxHistory = Math.max(1, ...history.map((p) => p.amountCad));

  return (
    <Screen>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.back}
        hitSlop={12}
        onPress={() => router.back()}
      >
        <Text style={styles.back}>{t.back}</Text>
      </Pressable>
      <TopRow />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{sub.name}</Text>
        <CountdownChip days={days} />
      </View>
      <Text style={styles.muted}>
        {sub.approx ? '≈ ' : ''}
        {formatCad(sub.monthlyCad, lang)} / {t.perMonth} ·{' '}
        {t.yearlyCost(formatCad(Math.round(sub.monthlyCad * 12), lang))}
      </Text>
      <Text style={styles.muted}>
        {t.renews} {formatDate(nextRenewalDate(sub), lang)} ({t.inDays(days)})
        {sub.note ? ` · ${sub.note[lang]}` : ''}
      </Text>

      {sub.promoMonthlyCad ? (
        <Text style={styles.muted}>
          {t.promoNow(
            formatCad(sub.promoMonthlyCad, lang),
            formatCad(sub.monthlyCad, lang),
            formatDate(nextRenewalDate(sub), lang),
          )}
        </Text>
      ) : null}

      {sub.flagReason ? (
        <Card>
          <SectionLabel>{t.whyFlagged}</SectionLabel>
          <Text style={styles.step}>{sub.flagReason[lang]}</Text>
          <Text style={styles.step}>{t.usageLimit}</Text>
        </Card>
      ) : null}

      <DecisionToggle
        value={decisions[sub.id] ?? 'review'}
        onChange={(decision) => setDecision(sub.id, decision)}
      />

      <Card>
        <SectionLabel>{t.priceHistory}</SectionLabel>
        {history.map((point, index) => (
          <View key={`${point.label.en}-${index}`} style={styles.historyRow}>
            <Text style={styles.historyLabel}>{point.label[lang]}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.max(6, (point.amountCad / maxHistory) * 100)}%`,
                    backgroundColor:
                      index === history.length - 1 && pct
                        ? colors.ember
                        : colors.orchid,
                  },
                ]}
              />
            </View>
            <Text style={styles.historyAmount}>
              {formatCad(point.amountCad, lang)}
            </Text>
          </View>
        ))}
        {pct ? (
          <Text style={styles.alert}>{t.priceChange(pct)}</Text>
        ) : null}
      </Card>

      <Card>
        <SectionLabel>{t.howToCancel}</SectionLabel>
        {sub.cancelSteps[lang].map((step, index) => (
          <Text key={step} style={styles.step}>
            {index + 1}. {step}
          </Text>
        ))}
      </Card>

      <SwitchRow
        label={t.remind}
        value={!!remind[sub.id]}
        onValueChange={() => toggleRemind(sub.id)}
        disabled={!remindersEnabled}
      />

      {cancelState === 'confirmed' ? (
        <>
          <Text style={styles.success}>✓ {t.confirmedNote}</Text>
          <Card>
            <SectionLabel>{t.chargeCheckTitle}</SectionLabel>
            <Text style={styles.step}>
              {t.chargeCheckBody(formatDate(nextRenewalDate(sub), lang))}
            </Text>
            <PillButton
              label={t.chargeCheckStopped}
              onPress={() => setCancelState(sub.id, 'verified')}
            />
            <PillButton
              label={t.chargeCheckCharged}
              variant="ghost"
              onPress={() => setCancelState(sub.id, 'charged')}
            />
          </Card>
          <PillButton
            label={t.undoCancelled}
            variant="ghost"
            onPress={() => setCancelState(sub.id, null)}
          />
        </>
      ) : cancelState === 'verified' ? (
        <>
          <Text style={styles.success}>✓ {t.verifiedNote}</Text>
          <PillButton
            label={t.undoCancelled}
            variant="ghost"
            onPress={() => setCancelState(sub.id, null)}
          />
        </>
      ) : cancelState === 'charged' ? (
        <>
          <Text style={styles.alert}>⚠ {t.chargedNote}</Text>
          <PillButton
            label={t.confirmCancelledButton}
            onPress={() => setCancelState(sub.id, 'confirmed')}
          />
          <PillButton
            label={t.undoCancelled}
            variant="ghost"
            onPress={() => setCancelState(sub.id, null)}
          />
        </>
      ) : cancelState === 'planning' ? (
        <>
          <Text style={styles.step}>◐ {t.planningNote}</Text>
          <PillButton
            label={t.confirmCancelledButton}
            onPress={() => {
              setCancelState(sub.id, 'confirmed');
              setDecision(sub.id, 'cancel');
            }}
          />
          <PillButton
            label={t.undoCancelled}
            variant="ghost"
            onPress={() => setCancelState(sub.id, null)}
          />
        </>
      ) : (
        <PillButton
          label={t.planningButton}
          onPress={() => {
            setCancelState(sub.id, 'planning');
            setDecision(sub.id, 'cancel');
          }}
        />
      )}
      <PillButton
        label={t.keepSub}
        variant="plum"
        onPress={() => {
          setDecision(sub.id, 'keep');
          if (cancelState) setCancelState(sub.id, null);
          router.back();
        }}
      />
      <Text style={styles.caption}>{t.cancelNote}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.plum, fontFamily: mono, fontSize: 16, paddingVertical: 8 },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: { color: colors.ink, fontFamily: mono, fontSize: 28, fontWeight: '700', flex: 1 },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 28,
  },
  historyLabel: { color: colors.muted, fontFamily: mono, fontSize: 13, width: 76 },
  barTrack: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 6 },
  historyAmount: {
    color: colors.ink,
    fontFamily: mono,
    fontSize: 13,
    minWidth: 86,
    textAlign: 'right',
  },
  alert: { color: colors.emberText, fontSize: 14, fontWeight: '600' },
  step: { color: colors.ink, fontSize: 15, lineHeight: 23 },
  success: { color: colors.gainText, fontSize: 15, fontWeight: '600', lineHeight: 22 },
  caption: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
