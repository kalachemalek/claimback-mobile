import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  LangToggle,
  PillButton,
  Screen,
  SectionLabel,
  SwitchRow,
  TopRow,
} from '../../components';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

interface WindowDef {
  id: string;
  title: string;
  summary: string;
  body: string;
  extra?: ReactNode;
}

export default function Settings() {
  const {
    t,
    lang,
    calmer,
    setCalmer,
    remindersEnabled,
    setRemindersEnabled,
    resetDemo,
  } = useApp();
  const [open, setOpen] = useState<string>('appearance');
  const [resetDone, setResetDone] = useState(false);

  const windows: WindowDef[] = [
    {
      id: 'profile',
      title: t.setProfile,
      summary: t.setProfileSummary,
      body: t.setProfileBody,
    },
    {
      id: 'notifications',
      title: t.setNotifications,
      summary: t.setNotificationsSummary(remindersEnabled),
      body: t.setNotificationsBody,
      extra: (
        <SwitchRow
          label={t.setRemindersToggle}
          value={remindersEnabled}
          onValueChange={setRemindersEnabled}
        />
      ),
    },
    {
      id: 'appearance',
      title: t.setAppearance,
      summary: t.setAppearanceSummary(calmer, lang),
      body: t.setAppearanceBody,
      extra: (
        <>
          <SwitchRow
            label={t.setCalmer}
            value={calmer}
            onValueChange={setCalmer}
          />
          <View style={styles.langRow}>
            <Text style={styles.body}>{t.setLanguage}</Text>
            <LangToggle />
          </View>
        </>
      ),
    },
    {
      id: 'security',
      title: t.setSecurity,
      summary: t.setSecuritySummary,
      body: t.setSecurityBody,
    },
    {
      id: 'bank',
      title: t.setBank,
      summary: t.setBankSummary,
      body: t.setBankBody,
    },
    {
      id: 'api',
      title: t.setApi,
      summary: t.setApiSummary,
      body: t.setApiBody,
    },
    {
      id: 'data',
      title: t.setData,
      summary: t.setDataSummary,
      body: t.setDataBody,
      extra: (
        <>
          <PillButton
            label={resetDone ? t.setResetDone : t.setReset}
            variant="ghost"
            onPress={() => {
              resetDemo();
              setResetDone(true);
            }}
          />
        </>
      ),
    },
  ];

  return (
    <Screen>
      <TopRow />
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
                {win.extra}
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
  title: { color: colors.ink, fontFamily: mono, fontSize: 16, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13 },
  chevron: { color: colors.plum, fontFamily: mono, fontSize: 22 },
  body: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  langRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
});
