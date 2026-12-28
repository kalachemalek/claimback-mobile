import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import {
  Card,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../components';
import { parseCadInput } from '../money';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

function defaultRenewal(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function AddSubscription() {
  const { t, addSubscription } = useApp();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [renewal, setRenewal] = useState(defaultRenewal());
  const [error, setError] = useState('');

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.errName);
      return;
    }
    const parsed = parseCadInput(amount);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) {
      setError(t.errAmount);
      return;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(renewal.trim());
    const date = match
      ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
      : null;
    if (
      !date ||
      date.getFullYear() !== Number(match?.[1]) ||
      date.getMonth() !== Number(match?.[2]) - 1 ||
      date.getDate() !== Number(match?.[3])
    ) {
      setError(t.errDate);
      return;
    }
    const id = addSubscription({
      name: trimmed,
      monthlyCad: Math.round(parsed * 100) / 100,
      nextRenewal: renewal.trim(),
    });
    router.replace(`/subscription/${id}`);
  };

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
      <SectionLabel>{t.addTitle}</SectionLabel>
      <Text style={styles.intro}>{t.addIntro}</Text>
      <Card>
        <Text style={styles.label}>{t.fieldName}</Text>
        <TextInput
          accessibilityLabel={t.fieldName}
          value={name}
          onChangeText={setName}
          placeholder={t.fieldNamePlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          autoCapitalize="words"
          returnKeyType="next"
        />
        <Text style={styles.label}>{t.fieldAmount}</Text>
        <TextInput
          accessibilityLabel={t.fieldAmount}
          value={amount}
          onChangeText={setAmount}
          placeholder={t.fieldAmountPlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          keyboardType="decimal-pad"
          returnKeyType="next"
        />
        <Text style={styles.label}>{t.fieldRenewal}</Text>
        <TextInput
          accessibilityLabel={t.fieldRenewal}
          value={renewal}
          onChangeText={setRenewal}
          placeholder={t.fieldRenewalPlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          returnKeyType="done"
          onSubmitEditing={save}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>
      <PillButton label={t.saveSub} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.plum, fontFamily: mono, fontSize: 16, paddingVertical: 8 },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.input,
    color: colors.ink,
    fontSize: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 52,
  },
  error: { color: colors.emberText, fontSize: 14, fontWeight: '600' },
});
