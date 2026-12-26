import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  DecisionToggle,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../../components';
import { formatCad, formatDate, nextRenewalDate } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Dashboard() {
  const {
    t,
    lang,
    subs,
    decisions,
    setDecision,
    cancelled,
    alerts,
    resolvedAlerts,
    resolveAlert,
  } = useApp();

  const active = subs.filter((s) => !cancelled[s.id]);
  const yearly = active.reduce((sum, s) => sum + s.monthlyCad * 12, 0);
  const cancelMonthly = active
    .filter((s) => decisions[s.id] === 'cancel')
    .reduce((sum, s) => sum + s.monthlyCad, 0);
  const openAlerts = alerts.filter((a) => !resolvedAlerts[a.id]);

  return (
    <Screen>
      <TopRow />
      <SectionLabel>{t.dashboard}</SectionLabel>
      <Text style={styles.heroLabel}>{t.leakingYear}</Text>
      <Text style={styles.hero}>{formatCad(Math.round(yearly), lang)}</Text>
      <Text style={styles.muted}>
        {t.subsAlerts(subs.length, openAlerts.length)}
      </Text>

      <Card style={styles.savingsCard}>
        <SectionLabel>{t.savingsTitle}</SectionLabel>
        {cancelMonthly > 0 ? (
          <Text style={styles.savings}>
            {t.savingsLine(
              formatCad(cancelMonthly, lang),
              formatCad(Math.round(cancelMonthly * 12), lang),
            )}
          </Text>
        ) : (
          <Text style={styles.muted}>{t.savingsEmpty}</Text>
        )}
      </Card>

      <SectionLabel>{t.actionItems}</SectionLabel>
      {openAlerts.length === 0 ? (
        <Text style={styles.muted}>{t.noActionItems}</Text>
      ) : (
        openAlerts.map((alert) => (
          <Card key={alert.id}>
            <Pressable
              accessibilityRole="button"
              disabled={!alert.subId}
              onPress={() =>
                alert.subId && router.push(`/subscription/${alert.subId}`)
              }
            >
              <Text style={styles.alertTitle}>⚠ {alert.title[lang]}</Text>
              <Text style={styles.alertBody}>{alert.body[lang]}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => resolveAlert(alert.id)}
              style={styles.resolveBtn}
            >
              <Text style={styles.resolveText}>✓ {t.resolve}</Text>
            </Pressable>
          </Card>
        ))
      )}

      {subs.map((sub) => (
        <Card key={sub.id}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/subscription/${sub.id}`)}
          >
            <View style={styles.row}>
              <Text style={styles.name}>{sub.name}</Text>
              <Text style={styles.amount}>
                {sub.approx ? '≈ ' : ''}
                {formatCad(sub.monthlyCad, lang)}
                {t.perMonthShort}
              </Text>
            </View>
            <Text style={styles.muted}>
              {t.renews} {formatDate(nextRenewalDate(sub), lang)}
              {sub.note ? ` · ${sub.note[lang]}` : ''}
            </Text>
            {cancelled[sub.id] ? (
              <Text style={styles.cancelledTag}>{t.cancelledTag}</Text>
            ) : null}
          </Pressable>
          <DecisionToggle
            value={decisions[sub.id] ?? 'review'}
            onChange={(decision) => setDecision(sub.id, decision)}
          />
        </Card>
      ))}

      <PillButton
        label={t.addSub}
        variant="ghost"
        onPress={() => router.push('/add')}
      />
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
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  savingsCard: { borderColor: colors.ember },
  savings: {
    color: colors.success,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  alertTitle: { color: colors.warning, fontSize: 16, fontWeight: '700' },
  alertBody: { color: colors.white, fontSize: 14, lineHeight: 20, marginTop: 4 },
  resolveBtn: {
    alignSelf: 'flex-start',
    borderColor: colors.success,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    minHeight: 36,
    justifyContent: 'center',
  },
  resolveText: { color: colors.success, fontFamily: mono, fontSize: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { color: colors.white, fontSize: 17, fontWeight: '600', flex: 1 },
  amount: { color: colors.white, fontFamily: mono, fontSize: 14 },
  cancelledTag: { color: colors.success, fontSize: 13, marginTop: 2 },
});
