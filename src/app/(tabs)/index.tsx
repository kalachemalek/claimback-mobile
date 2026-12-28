import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BloomHero,
  Card,
  DecisionToggle,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../../components';
import { formatCad, formatDate, isStopped, nextRenewalDate } from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Dashboard() {
  const {
    t,
    lang,
    subs,
    decisions,
    setDecision,
    cancelStates,
    alerts,
    resolvedAlerts,
    resolveAlert,
  } = useApp();

  const active = subs.filter((s) => !isStopped(cancelStates[s.id]));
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

      <BloomHero>
        <Text style={styles.heroCardLabel}>{t.savingsTitle}</Text>
        {cancelMonthly > 0 ? (
          <Text style={styles.savings}>
            {t.savingsLine(
              formatCad(cancelMonthly, lang),
              formatCad(Math.round(cancelMonthly * 12), lang),
            )}
          </Text>
        ) : (
          <Text style={styles.heroMuted}>{t.savingsEmpty}</Text>
        )}
      </BloomHero>

      <SectionLabel>{t.actionItems}</SectionLabel>
      {openAlerts.length === 0 ? (
        <Text style={styles.muted}>{t.noActionItems}</Text>
      ) : (
        openAlerts.map((alert) => (
          <Card key={alert.id} style={styles.alertCard}>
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
            {cancelStates[sub.id] ? (
              <Text
                style={
                  isStopped(cancelStates[sub.id])
                    ? styles.cancelledTag
                    : styles.pendingTag
                }
              >
                {t.cancelTag[cancelStates[sub.id]]}
              </Text>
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
  heroLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  hero: {
    color: colors.ink,
    fontFamily: mono,
    fontSize: 44,
    fontWeight: '700',
  },
  heroCardLabel: {
    color: colors.orchidSoft,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroMuted: { color: colors.orchidSoft, fontSize: 14, lineHeight: 20 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  savings: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  alertCard: { backgroundColor: colors.emberSoft, borderColor: colors.emberSoft },
  alertTitle: { color: colors.emberText, fontSize: 16, fontWeight: '700' },
  alertBody: { color: colors.ink, fontSize: 14, lineHeight: 20, marginTop: 4 },
  resolveBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderColor: colors.gain,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    minHeight: 44,
    justifyContent: 'center',
  },
  resolveText: { color: colors.gainText, fontFamily: mono, fontSize: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { color: colors.ink, fontSize: 17, fontWeight: '600', flex: 1 },
  amount: { color: colors.ink, fontFamily: mono, fontSize: 14 },
  cancelledTag: { color: colors.gainText, fontSize: 13, marginTop: 2 },
  pendingTag: { color: colors.emberText, fontSize: 13, marginTop: 2 },
});
