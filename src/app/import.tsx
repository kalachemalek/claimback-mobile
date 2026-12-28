import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { Card, PillButton, Screen, SectionLabel, TopRow } from '../components';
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
    let count = 0;
    const seen = new Set<string>();
    for (const line of text.split('\n').slice(0, 5000)) {
      const parts = line.split(',').map((p) => p.trim());
      if (parts.length < 3) continue;
      const [name, amountRaw, date] = parts;
      const amount = Number(amountRaw.replace('$', ''));
      if (!name || !(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      if (Number.isNaN(Date.parse(date))) continue;
      const key = `${name.toLowerCase()}|${amount}|${date}`;
      if (seen.has(key)) continue;
      seen.add(key);
      addSubscription({
        name,
        monthlyCad: Math.round(amount * 100) / 100,
        nextRenewal: date,
      });
      count += 1;
    }
    setMessage(count > 0 ? t.importDone(count) : t.importErr);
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
