import { StyleSheet, Text, View } from 'react-native';
import { BloomHero, Card, Screen, SectionLabel, TopRow } from '../../components';
import { formatCad, isStopped, type Decision } from '../../data';
import { RECOVERY_FEE_PERCENT } from '../../pricing';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

const decisionColor: Record<Decision, string> = {
  keep: colors.orchid,
  review: colors.slate,
  cancel: colors.ember,
};

export default function Totals() {
  const { t, lang, subs, decisions, cancelStates } = useApp();
  const active = subs.filter((s) => !isStopped(cancelStates[s.id]));
  const confirmedMonthly = subs
    .filter((s) => isStopped(cancelStates[s.id]))
    .reduce((sum, s) => sum + s.monthlyCad, 0);
  const monthly = active.reduce((sum, s) => sum + s.monthlyCad, 0);
  const cancelMonthly = active
    .filter((s) => decisions[s.id] === 'cancel')
    .reduce((sum, s) => sum + s.monthlyCad, 0);
  const counts = {
    keep: active.filter((s) => decisions[s.id] === 'keep').length,
    review: active.filter((s) => decisions[s.id] === 'review').length,
    cancel: active.filter((s) => decisions[s.id] === 'cancel').length,
  };
  const max = Math.max(1, ...active.map((s) => s.monthlyCad));

  return (
    <Screen>
      <TopRow />
      <SectionLabel>{t.totals}</SectionLabel>
      <BloomHero>
        <Text style={styles.big}>{formatCad(monthly, lang)}</Text>
        <Text style={styles.heroMuted}>{t.perMonth}</Text>
        <Text style={styles.big}>
          {formatCad(Math.round(monthly * 12), lang)}
        </Text>
        <Text style={styles.heroMuted}>{t.perYear}</Text>
        <Text style={styles.heroMuted}>
          {t.decisionCounts(counts.keep, counts.review, counts.cancel)}
        </Text>
      </BloomHero>
      <Card style={styles.savingsCard}>
        <SectionLabel>{t.markedCancel.toUpperCase()}</SectionLabel>
        <Text style={styles.savings}>
          {t.savingsLine(
            formatCad(cancelMonthly, lang),
            formatCad(Math.round(cancelMonthly * 12), lang),
          )}
        </Text>
        <Text style={styles.muted}>{t.potentialSavings}</Text>
        <Text style={styles.muted}>
          {t.confirmedSavings}: {formatCad(confirmedMonthly, lang)} {t.perMonth} ·{' '}
          {formatCad(Math.round(confirmedMonthly * 12), lang)} {t.perYear}
        </Text>
        <Text style={styles.muted}>
          {t.afterCancelling}: {formatCad(monthly - cancelMonthly, lang)}{' '}
          {t.perMonth} ·{' '}
          {formatCad(Math.round((monthly - cancelMonthly) * 12), lang)}{' '}
          {t.perYear}
        </Text>
      </Card>
      <Card>
        <SectionLabel>{t.feeExampleTitle}</SectionLabel>
        <Text style={styles.muted}>{t.feeExample(RECOVERY_FEE_PERCENT)}</Text>
      </Card>
      {[...active]
        .sort((a, b) => b.monthlyCad - a.monthlyCad)
        .map((sub) => (
          <View key={sub.id} style={styles.barRow}>
            <View style={styles.barLabelRow}>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.amount}>
                {sub.approx ? '≈ ' : ''}
                {formatCad(sub.monthlyCad, lang)}
              </Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.max(4, (sub.monthlyCad / max) * 100)}%`,
                    backgroundColor:
                      decisionColor[decisions[sub.id] ?? 'review'],
                  },
                ]}
              />
            </View>
          </View>
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { color: colors.white, fontFamily: mono, fontSize: 30, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  heroMuted: { color: colors.orchidSoft, fontSize: 14, lineHeight: 20 },
  savingsCard: { backgroundColor: colors.gainSoft, borderColor: colors.gainSoft },
  savings: {
    color: colors.gain,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  barRow: { gap: spacing.xs },
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.ink, fontSize: 15 },
  amount: { color: colors.muted, fontFamily: mono, fontSize: 13 },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 5 },
});
