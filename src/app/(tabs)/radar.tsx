import { router } from 'expo-router';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import {
  Card,
  CountdownChip,
  DemoBadge,
  Screen,
  SectionLabel,
} from '../../components';
import { daysUntil, formatCad, formatDate, subscriptions } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Radar() {
  const { t, lang, remind, toggleRemind } = useApp();
  const upcoming = [...subscriptions]
    .map((sub) => ({ sub, days: daysUntil(sub.nextRenewal) }))
    .filter(({ days }) => days >= 0 && days <= 30)
    .sort((a, b) => a.days - b.days);
  const next = upcoming[0];

  return (
    <Screen>
      <DemoBadge />
      <SectionLabel>{t.radar}</SectionLabel>
      <Text style={styles.title}>{t.next30}</Text>
      {upcoming.map(({ sub, days }) => (
        <Card key={sub.id}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/subscription/${sub.id}`)}
            style={styles.row}
          >
            <View style={styles.flex}>
              <Text style={styles.muted}>
                {formatDate(sub.nextRenewal, lang)}
              </Text>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.muted}>≈ {formatCad(sub.monthlyCad)}</Text>
            </View>
            <CountdownChip days={days} />
          </Pressable>
          <View style={styles.row}>
            <Text style={styles.remindLabel}>{t.remind}</Text>
            <Switch
              value={!!remind[sub.id]}
              onValueChange={() => toggleRemind(sub.id)}
              trackColor={{ true: colors.orchid, false: colors.slate }}
              thumbColor={colors.white}
            />
          </View>
        </Card>
      ))}
      {next ? (
        <Card>
          <SectionLabel>{t.pushAlert}</SectionLabel>
          <Text style={styles.pushText}>
            “{next.sub.name} renews in 3 days — keep or cancel?” [Keep]
            [Cancel]
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.white,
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
  name: { color: colors.white, fontSize: 17, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14 },
  remindLabel: { color: colors.white, fontSize: 14, flex: 1 },
  pushText: { color: colors.white, fontSize: 15, lineHeight: 22 },
});
