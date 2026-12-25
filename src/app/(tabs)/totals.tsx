import { StyleSheet, Text, View } from 'react-native';
import { Card, DemoBadge, Screen, SectionLabel } from '../../components';
import { formatCad, subscriptions } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Totals() {
  const { t, decisions } = useApp();
  const monthly = subscriptions.reduce((sum, s) => sum + s.monthlyCad, 0);
  const cancelMonthly = subscriptions
    .filter((s) => decisions[s.id] === 'cancel')
    .reduce((sum, s) => sum + s.monthlyCad, 0);
  const max = Math.max(...subscriptions.map((s) => s.monthlyCad));

  return (
    <Screen>
      <DemoBadge />
      <SectionLabel>{t.totals}</SectionLabel>
      <Card>
        <Text style={styles.big}>{formatCad(monthly)}</Text>
        <Text style={styles.muted}>{t.perMonth}</Text>
        <Text style={styles.big}>{formatCad(Math.round(monthly * 12))}</Text>
        <Text style={styles.muted}>{t.perYear}</Text>
      </Card>
      <Card>
        <SectionLabel>{t.markedCancel.toUpperCase()}</SectionLabel>
        <Text style={styles.big}>
          {formatCad(Math.round(cancelMonthly * 12))} / {t.perYear}
        </Text>
      </Card>
      {[...subscriptions]
        .sort((a, b) => b.monthlyCad - a.monthlyCad)
        .map((sub) => (
          <View key={sub.id} style={styles.barRow}>
            <View style={styles.barLabelRow}>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.amount}>{formatCad(sub.monthlyCad)}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.max(4, (sub.monthlyCad / max) * 100)}%` },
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
  muted: { color: colors.muted, fontSize: 14 },
  barRow: { gap: spacing.xs },
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.white, fontSize: 15 },
  amount: { color: colors.muted, fontFamily: mono, fontSize: 13 },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: colors.orchid, borderRadius: 5 },
});
