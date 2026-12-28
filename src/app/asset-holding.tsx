import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  Card,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../components';
import { parseNumberInput } from '../data';
import { parseSharePriceInput } from '../money';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

export default function AssetHoldingForm() {
  const { t, holdings, addHolding, updateHolding, removeHolding } = useApp();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? holdings.find((h) => h.id === id) : undefined;

  const [ticker, setTicker] = useState(existing?.ticker ?? '');
  const [shares, setShares] = useState(
    existing ? String(existing.shares) : '',
  );
  const [avgCost, setAvgCost] = useState(
    existing ? String(existing.avgCostCad) : '',
  );
  const [demoPrice, setDemoPrice] = useState(
    existing ? String(existing.demoPriceCad) : '',
  );
  const [error, setError] = useState('');
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const save = () => {
    const cleanTicker = ticker.trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9.\-]{0,11}$/.test(cleanTicker)) {
      setError(t.errTicker);
      return;
    }
    const parsedShares = parseNumberInput(shares);
    if (
      !Number.isFinite(parsedShares) ||
      parsedShares <= 0 ||
      parsedShares > 10_000_000
    ) {
      setError(t.errShares);
      return;
    }
    const parsedAvgCost = parseSharePriceInput(avgCost);
    if (
      !Number.isFinite(parsedAvgCost) ||
      parsedAvgCost <= 0 ||
      parsedAvgCost > 1_000_000
    ) {
      setError(t.errAvgCost);
      return;
    }
    const parsedDemoPrice = parseSharePriceInput(demoPrice);
    if (
      !Number.isFinite(parsedDemoPrice) ||
      parsedDemoPrice <= 0 ||
      parsedDemoPrice > 1_000_000
    ) {
      setError(t.errDemoPrice);
      return;
    }
    const input = {
      ticker: cleanTicker,
      shares: Math.round(parsedShares * 10_000) / 10_000,
      avgCostCad: Math.round(parsedAvgCost * 100) / 100,
      demoPriceCad: Math.round(parsedDemoPrice * 100) / 100,
    };
    if (existing) {
      updateHolding(existing.id, input);
    } else {
      addHolding(input);
    }
    router.back();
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
      <SectionLabel>
        {existing ? t.editHoldingTitle : t.addHoldingTitle}
      </SectionLabel>
      <Text style={styles.intro}>{t.assetFormIntro}</Text>
      {id && !existing ? (
        <Text style={styles.error}>{t.notFoundAsset}</Text>
      ) : (
        <>
          <Card>
            <Text style={styles.label}>{t.fieldTicker}</Text>
            <TextInput
              accessibilityLabel={t.fieldTicker}
              value={ticker}
              onChangeText={setTicker}
              placeholder={t.fieldTickerPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldShares}</Text>
            <TextInput
              accessibilityLabel={t.fieldShares}
              value={shares}
              onChangeText={setShares}
              placeholder={t.fieldSharesPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldAvgCost}</Text>
            <TextInput
              accessibilityLabel={t.fieldAvgCost}
              value={avgCost}
              onChangeText={setAvgCost}
              placeholder={t.fieldAvgCostPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldDemoPrice}</Text>
            <TextInput
              accessibilityLabel={t.fieldDemoPrice}
              value={demoPrice}
              onChangeText={setDemoPrice}
              placeholder={t.fieldDemoPricePlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="done"
              onSubmitEditing={save}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </Card>
          <PillButton label={t.saveHolding} onPress={save} />
          {existing ? (
            confirmingRemove ? (
              <Card style={styles.removeCard}>
                <Text style={styles.confirmText}>{t.confirmRemove}</Text>
                <View style={styles.confirmRow}>
                  <View style={styles.confirmBtn}>
                    <PillButton
                      label={t.confirmYes}
                      onPress={() => {
                        removeHolding(existing.id);
                        router.back();
                      }}
                    />
                  </View>
                  <View style={styles.confirmBtn}>
                    <PillButton
                      label={t.confirmNo}
                      variant="ghost"
                      onPress={() => setConfirmingRemove(false)}
                    />
                  </View>
                </View>
              </Card>
            ) : (
              <PillButton
                label={t.removeHolding}
                variant="ghost"
                onPress={() => setConfirmingRemove(true)}
              />
            )
          ) : null}
        </>
      )}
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
  removeCard: { backgroundColor: colors.emberSoft, borderColor: colors.emberSoft },
  confirmText: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  confirmRow: { flexDirection: 'row', gap: spacing.sm },
  confirmBtn: { flex: 1 },
});
