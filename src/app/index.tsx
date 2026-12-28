import { router } from 'expo-router';
import { useObserve } from 'expo-observe';
import { useEffect } from 'react';
import { Image, StyleSheet, Text } from 'react-native';
import {
  Card,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../components';
import { useApp } from '../state';
import { colors, mono, spacing } from '../theme';

export default function Onboarding() {
  const { t } = useApp();
  const { markInteractive } = useObserve();
  useEffect(() => {
    markInteractive();
  }, [markInteractive]);
  const enter = () => router.replace('/(tabs)');
  return (
    <Screen>
      <TopRow />
      <Image
        source={require('../../assets/icon.png')}
        style={styles.logo}
        accessibilityLabel="Claimback logo"
      />
      <Text style={styles.wordmark}>CLAIMBACK_</Text>
      <Text style={styles.hook}>{t.onboardingHook}</Text>
      <Text style={[styles.hook, styles.hookAccent]}>{t.onboardingHook2}</Text>
      <Text style={styles.body}>{t.onboardingBody}</Text>
      <Card>
        <SectionLabel>{t.trustTitle}</SectionLabel>
        <Text style={styles.cardBody}>{t.trustBody}</Text>
      </Card>
      <Card>
        <SectionLabel>{t.youCancelTitle}</SectionLabel>
        <Text style={styles.cardBody}>{t.youCancelBody}</Text>
      </Card>
      {/* Demo only: real Plaid Link needs a dev build + backend link token.
          No bank is connected and no credentials are asked for here. */}
      <PillButton label={t.connectBank} onPress={enter} />
      <PillButton label={t.exploreDemo} variant="plum" onPress={enter} />
      <PillButton
        label={t.manualEntry}
        variant="ghost"
        onPress={() => router.push('/add')}
      />
      <PillButton
        label={t.csvImport}
        variant="ghost"
        onPress={() => router.push('/import')}
      />
      <PillButton
        label={t.authEntry}
        variant="ghost"
        onPress={() => router.push('/auth')}
      />
      <Text style={styles.caption}>{t.freeScan}</Text>
      <Text style={styles.caption}>{t.applePlanned}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { width: 96, height: 96, borderRadius: 24, marginTop: spacing.md },
  wordmark: {
    color: colors.plum,
    fontFamily: mono,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 2,
  },
  hook: {
    color: colors.ink,
    fontFamily: mono,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 42,
  },
  hookAccent: { color: colors.orchidText },
  body: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  cardBody: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  caption: { color: colors.muted, textAlign: 'center', fontSize: 13 },
});
