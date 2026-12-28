import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { CSV_IMPORT_MAX_ROWS } from '../api';
import { Card, PillButton, Screen, SectionLabel, TopRow } from '../components';
import { parseSubscriptionCsv } from '../csv';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

/**
 * Manual/CSV onboarding path — no bank connection needed (Irving
 * feedback). Demo only: parsed on-device, in memory, nothing sent.
 * Format per line: name,monthly CAD,next renewal YYYY-MM-DD
 */
export default function CsvImport() {
  const { t, addSubscription } = useApp();
  const [text, setText] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  function runImport() {
    const { rows, unread } = parseSubscriptionCsv(text, CSV_IMPORT_MAX_ROWS);
    rows.forEach(addSubscription);
    const count = rows.length;
    const result = count > 0 ? t.importDone(count) : t.importErr;
    setMessage(
      count > 0 && unread > 0 ? `${result} ${t.importUnread(unread)}` : result,
    );
    if (count > 0) setText('');
  }

  return (
    <Screen>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.back}
        hitSlop={12}
        onPress={() => router.back()}
      >
        <Text style={styles.back}>{t.back}</Text>
      </Pressable>
      <TopRow />
      <SectionLabel>{t.importTitle}</SectionLabel>
      <Card>
        <Text style={styles.body}>{t.importIntro}</Text>
        <TextInput
          accessibilityLabel={t.importTitle}
          value={text}
          onChangeText={setText}
          placeholder={t.importPlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
        />
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <PillButton label={t.importButton} onPress={runImport} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.plum, fontFamily: mono, fontSize: 14 },
  body: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  input: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.input,
    padding: spacing.md,
    minHeight: 120,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.card,
    textAlignVertical: 'top',
  },
  message: { color: colors.emberText, fontSize: 14, lineHeight: 20 },
});
