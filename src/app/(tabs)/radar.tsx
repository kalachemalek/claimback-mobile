import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  CountdownChip,
  Screen,
  SectionLabel,
  SwitchRow,
  TopRow,
} from '../../components';
import {
  daysUntilRenewal,
  formatCad,
  formatDate,
  isStopped,
  nextRenewalDate,
} from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Radar() {
  const { t, lang, subs, cancelStates, remind, toggleRemind, remindersEnabled } =
    useApp();
  const upcoming = subs
    .filter((s) => !isStopped(cancelStates[s.id]))
    .map((sub) => ({ sub, days: daysUntilRenewal(sub) }))
    .sort((a, b) => a.days - b.days);
  const next = upcoming[0];

  return (
    <Screen>
      <TopRow />
      <SectionLabel>{t.radar}</SectionLabel>
      <Text style={styles.title}>{t.next30}</Text>
      {!remindersEnabled ? (
        <Card style={styles.offCard}>
          <Text style={styles.muted}>{t.remindersOff}</Text>
        </Card>
      ) : null}
      {upcoming.map(({ sub, days }) => (
        <Card key={sub.id}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/subscription/${sub.id}`)}
            style={styles.row}
          >
            <View style={styles.flex}>
              <Text style={styles.muted}>
                {formatDate(nextRenewalDate(sub), lang)} · {t.inDays(days)}
              </Text>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.muted}>
                {sub.approx ? '≈ ' : ''}
                {formatCad(sub.monthlyCad, lang)}
                {t.perMonthShort}
              </Text>
            </View>
            <CountdownChip days={days} />
          </Pressable>
          <SwitchRow
            label={t.remind}
            value={!!remind[sub.id]}
            onValueChange={() => toggleRemind(sub.id)}
            disabled={!remindersEnabled}
          />
        </Card>
      ))}
      {next ? (
        <Card style={styles.pushCard}>
          <SectionLabel>{t.pushAlert}</SectionLabel>
          <Text style={styles.pushText}>
            {t.pushPreview(
              next.sub.name,
              `${next.sub.approx ? '≈ ' : ''}${formatCad(next.sub.monthlyCad, lang)}`,
            )}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  offCard: { backgroundColor: colors.warningSoft, borderColor: colors.warningSoft },
  pushCard: { backgroundColor: colors.orchidSoft, borderColor: colors.orchidSoft },
  title: {
    color: colors.ink,
    fontFamily: mono,
    fontSize: 26,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: { flex: 1, gap: 2 },
  name: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  pushText: { color: colors.ink, fontSize: 15, lineHeight: 22 },
});
