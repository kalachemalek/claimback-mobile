import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Card, DemoBadge, PillButton, Screen, SectionLabel } from '../components';
import { useApp } from '../state';
import { colors, mono, spacing } from '../theme';

export default function Onboarding() {
  const { t, lang, setLang } = useApp();
  const enter = () => router.replace('/(tabs)');
  return (
    <Screen>
      <View style={styles.topRow}>
        <DemoBadge />
        <Text
          accessibilityRole="button"
          onPress={() => setLang(lang === 'en' ? 'fr' : 'en')}
          style={styles.lang}
        >
          {lang === 'en' ? 'FR' : 'EN'}
        </Text>
      </View>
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
      {/* Demo only: real Plaid Link needs a dev build + backend link token. */}
      <PillButton label={t.connectBank} onPress={enter} />
      <PillButton label={t.continueApple} variant="slate" onPress={enter} />
      <Text style={styles.caption}>{t.freeScan}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lang: { color: colors.orchid, fontFamily: mono, fontWeight: '700', padding: 8 },
  logo: { width: 96, height: 96, borderRadius: 24, marginTop: spacing.md },
  wordmark: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 2,
  },
  hook: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 42,
  },
  hookAccent: { color: colors.orchid },
  body: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  cardBody: { color: colors.white, fontSize: 15, lineHeight: 22 },
  caption: { color: colors.muted, textAlign: 'center', fontSize: 13 },
});
