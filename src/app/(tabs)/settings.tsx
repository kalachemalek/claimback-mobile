import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Card, DemoBadge, Screen, SectionLabel } from '../../components';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

interface WindowDef {
  id: string;
  title: string;
  summary: string;
  body: string;
}

export default function Settings() {
  const { t, lang, setLang, calmer, setCalmer } = useApp();
  const [open, setOpen] = useState<string>('profile');

  const windows: WindowDef[] = [
    {
      id: 'profile',
      title: '01 Profile',
      summary: 'Abd · getclaimback@muse.ai',
      body: 'Display name, avatar and email. (Demo — no account yet.)',
    },
    {
      id: 'notifications',
      title: '02 Notifications',
      summary: 'Radar push · 3 days before',
      body: 'Renewal reminders 1 / 3 / 7 / 14 days before. Push needs a dev build + APNs/FCM.',
    },
    {
      id: 'appearance',
      title: '03 Appearance',
      summary: calmer ? 'Calmer' : 'Full Bloom',
      body: 'Cyber Bloom intensity and language.',
    },
    {
      id: 'security',
      title: '04 Security',
      summary: 'Biometrics · sessions',
      body: 'Face ID / fingerprint unlock and session management. (Later.)',
    },
    {
      id: 'bank',
      title: '05 Bank',
      summary: 'Demo bank · sandbox',
      body: 'Read-only Plaid connection. Real bank connect arrives with Plaid production + backend.',
    },
    {
      id: 'data',
      title: '06 Data & Privacy',
      summary: 'Export · delete account',
      body: 'JSON export, disconnect bank, delete account (store requirement). PIPEDA + Quebec Law 25.',
    },
  ];

  return (
    <Screen>
      <DemoBadge />
      <SectionLabel>{t.settings}</SectionLabel>
      {windows.map((win) => {
        const isOpen = open === win.id;
        return (
          <Card key={win.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setOpen(isOpen ? '' : win.id)}
              style={styles.header}
            >
              <View style={styles.flex}>
                <Text style={styles.title}>{win.title}</Text>
                <Text style={styles.muted}>{win.summary}</Text>
              </View>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen ? (
              <>
                <Text style={styles.body}>{win.body}</Text>
                {win.id === 'appearance' ? (
                  <>
                    <View style={styles.row}>
                      <Text style={styles.body}>Calmer theme</Text>
                      <Switch
                        value={calmer}
                        onValueChange={setCalmer}
                        trackColor={{ true: colors.orchid, false: colors.slate }}
                        thumbColor={colors.white}
                      />
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.body}>Français</Text>
                      <Switch
                        value={lang === 'fr'}
                        onValueChange={(value) => setLang(value ? 'fr' : 'en')}
                        trackColor={{ true: colors.orchid, false: colors.slate }}
                        thumbColor={colors.white}
                      />
                    </View>
                  </>
                ) : null}
              </>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  flex: { flex: 1, gap: 2 },
  title: { color: colors.white, fontFamily: mono, fontSize: 16, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13 },
  chevron: { color: colors.orchid, fontFamily: mono, fontSize: 22 },
  body: { color: colors.white, fontSize: 15, lineHeight: 22 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 44,
  },
});
