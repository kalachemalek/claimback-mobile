import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  DecisionToggle,
  DemoBadge,
  Screen,
  SectionLabel,
} from '../../components';
import { formatCad, formatDate, subscriptions } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Dashboard() {
  const { t, lang, decisions, setDecision, cancelled } = useApp();
  const yearly = subscriptions.reduce((sum, s) => sum + s.monthlyCad * 12, 0);
  const alerts = subscriptions.filter((s) => s.note).length;

  return (
    <Screen>
      <DemoBadge />
      <SectionLabel>{t.dashboard}</SectionLabel>
      <Text style={styles.heroLabel}>{t.leakingYear}</Text>
      <Text style={styles.hero}>{formatCad(Math.round(yearly))}</Text>
      <Text style={styles.muted}>
        {t.subsAlerts(subscriptions.length, alerts)}
      </Text>
      {subscriptions.map((sub) => (
        <Card key={sub.id}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/subscription/${sub.id}`)}
          >
            <View style={styles.row}>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.amount}>
                ≈ {formatCad(sub.monthlyCad)}/mo
              </Text>
            </View>
            <Text style={styles.muted}>
              {t.renews} {formatDate(sub.nextRenewal, lang)}
              {sub.note ? ` · ${sub.note}` : ''}
              {cancelled[sub.id] ? ' · ✓' : ''}
            </Text>
          </Pressable>
          <DecisionToggle
            value={decisions[sub.id]}
            onChange={(decision) => setDecision(sub.id, decision)}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroLabel: { color: colors.muted, fontSize: 15 },
  hero: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 44,
    fontWeight: '700',
    textShadowColor: colors.orchid,
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  muted: { color: colors.muted, fontSize: 14 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { color: colors.white, fontSize: 17, fontWeight: '600', flex: 1 },
  amount: { color: colors.white, fontFamily: mono, fontSize: 14 },
});
