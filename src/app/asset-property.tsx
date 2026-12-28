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
import { parseNumberInput, type PropertyType } from '../data';
import { parseCadInput } from '../money';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

const propertyTypes: PropertyType[] = [
  'condo',
  'house',
  'duplex',
  'land',
  'other',
];

const round2 = (n: number) => Math.round(n * 100) / 100;

export default function AssetPropertyForm() {
  const {
    t,
    properties,
    liabilities,
    addProperty,
    updateProperty,
    removeProperty,
  } = useApp();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? properties.find((p) => p.id === id) : undefined;
  const mortgages = liabilities.filter((l) => l.kind === 'mortgage');

  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState<PropertyType>(existing?.type ?? 'condo');
  const [value, setValue] = useState(
    existing ? String(existing.estimatedValueCad) : '',
  );
  const [purchasePrice, setPurchasePrice] = useState(
    existing?.purchasePriceCad ? String(existing.purchasePriceCad) : '',
  );
  const [purchaseYear, setPurchaseYear] = useState(
    existing?.purchaseYear ? String(existing.purchaseYear) : '',
  );
  const [cityArea, setCityArea] = useState(existing?.cityArea ?? '');
  const [mortgageId, setMortgageId] = useState<string | undefined>(
    existing?.mortgageId &&
      mortgages.some((m) => m.id === existing.mortgageId)
      ? existing.mortgageId
      : undefined,
  );
  const [error, setError] = useState('');
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.errName);
      return;
    }
    const parsedValue = parseCadInput(value);
    if (
      !Number.isFinite(parsedValue) ||
      parsedValue < 0 ||
      parsedValue > 100_000_000
    ) {
      setError(t.errEstimatedValue);
      return;
    }
    let purchasePriceCad: number | undefined;
    if (purchasePrice.trim()) {
      const parsed = parseCadInput(purchasePrice);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100_000_000) {
        setError(t.errPurchasePrice);
        return;
      }
      purchasePriceCad = round2(parsed);
    }
    let purchaseYearNum: number | undefined;
    if (purchaseYear.trim()) {
      const parsed = parseNumberInput(purchaseYear);
      if (
        !Number.isInteger(parsed) ||
        parsed < 1900 ||
        parsed > new Date().getFullYear() + 1
      ) {
        setError(t.errPurchaseYear);
        return;
      }
      purchaseYearNum = parsed;
    }
    const input = {
      name: trimmed,
      type,
      estimatedValueCad: round2(parsedValue),
      purchasePriceCad,
      purchaseYear: purchaseYearNum,
      cityArea: cityArea.trim() || undefined,
      mortgageId:
        mortgageId && mortgages.some((m) => m.id === mortgageId)
          ? mortgageId
          : undefined,
    };
    if (existing) {
      updateProperty(existing.id, input);
    } else {
      addProperty(input);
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
        {existing ? t.editPropertyTitle : t.addPropertyTitle}
      </SectionLabel>
      <Text style={styles.intro}>{t.assetFormIntro}</Text>
      {id && !existing ? (
        <Text style={styles.error}>{t.notFoundAsset}</Text>
      ) : (
        <>
          <Card>
            <Text style={styles.label}>{t.fieldPropertyName}</Text>
            <TextInput
              accessibilityLabel={t.fieldPropertyName}
              value={name}
              onChangeText={setName}
              placeholder={t.fieldPropertyNamePlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldPropertyType}</Text>
            <View style={styles.typeRow}>
              {propertyTypes.map((option) => {
                const active = option === type;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setType(option)}
                    style={[styles.typeBtn, active && styles.typeBtnActive]}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        active && styles.typeTextActive,
                      ]}
                    >
                      {t.propertyType[option]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.label}>{t.fieldEstimatedValue}</Text>
            <TextInput
              accessibilityLabel={t.fieldEstimatedValue}
              value={value}
              onChangeText={setValue}
              placeholder={t.fieldEstimatedValuePlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldPurchasePrice}</Text>
            <TextInput
              accessibilityLabel={t.fieldPurchasePrice}
              value={purchasePrice}
              onChangeText={setPurchasePrice}
              placeholder={t.fieldPurchasePricePlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldPurchaseYear}</Text>
            <TextInput
              accessibilityLabel={t.fieldPurchaseYear}
              value={purchaseYear}
              onChangeText={setPurchaseYear}
              placeholder={t.fieldPurchaseYearPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="number-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldCityArea}</Text>
            <TextInput
              accessibilityLabel={t.fieldCityArea}
              value={cityArea}
              onChangeText={setCityArea}
              placeholder={t.fieldCityAreaPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={save}
            />
            <Text style={styles.label}>{t.fieldLinkedMortgage}</Text>
            <View style={styles.typeRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: !mortgageId }}
                onPress={() => setMortgageId(undefined)}
                style={[styles.typeBtn, !mortgageId && styles.typeBtnActive]}
              >
                <Text
                  style={[
                    styles.typeText,
                    !mortgageId && styles.typeTextActive,
                  ]}
                >
                  {t.noLinkedMortgage}
                </Text>
              </Pressable>
              {mortgages.map((mortgage) => {
                const active = mortgage.id === mortgageId;
                return (
                  <Pressable
                    key={mortgage.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setMortgageId(mortgage.id)}
                    style={[styles.typeBtn, active && styles.typeBtnActive]}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        active && styles.typeTextActive,
                      ]}
                    >
                      {mortgage.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </Card>
          <PillButton label={t.saveProperty} onPress={save} />
          {existing ? (
            confirmingRemove ? (
              <Card style={styles.removeCard}>
                <Text style={styles.confirmText}>{t.confirmRemove}</Text>
                <View style={styles.confirmRow}>
                  <View style={styles.confirmBtn}>
                    <PillButton
                      label={t.confirmYes}
                      onPress={() => {
                        removeProperty(existing.id);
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
                label={t.removeProperty}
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
  back: {
    color: colors.plum,
    fontFamily: mono,
    fontSize: 16,
    paddingVertical: 8,
  },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  label: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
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
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  typeBtn: {
    borderRadius: radius.chip,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.surfaceMuted,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  typeBtnActive: { backgroundColor: colors.plum, borderColor: colors.plum },
  typeText: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  typeTextActive: { color: colors.white, fontWeight: '700' },
  error: { color: colors.emberText, fontSize: 14, fontWeight: '600' },
  removeCard: { backgroundColor: colors.emberSoft, borderColor: colors.emberSoft },
  confirmText: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  confirmRow: { flexDirection: 'row', gap: spacing.sm },
  confirmBtn: { flex: 1 },
});
