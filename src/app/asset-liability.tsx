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
import {
  parseNumberInput,
  type LiabilityKind,
  type LoanType,
} from '../data';
import { parseCadInput } from '../money';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

const loanTypes: LoanType[] = [
  'personal',
  'auto',
  'student',
  'creditCard',
  'other',
];

const round2 = (n: number) => Math.round(n * 100) / 100;

export default function AssetLiabilityForm() {
  const { t, liabilities, addLiability, updateLiability, removeLiability } =
    useApp();
  const { id, kind: kindParam } = useLocalSearchParams<{
    id?: string;
    kind?: string;
  }>();
  const existing = id ? liabilities.find((l) => l.id === id) : undefined;
  const kind: LiabilityKind =
    existing?.kind ?? (kindParam === 'mortgage' ? 'mortgage' : 'loan');
  const isMortgage = kind === 'mortgage';

  const [name, setName] = useState(existing?.name ?? '');
  const [loanType, setLoanType] = useState<LoanType>(
    existing?.loanType ?? 'personal',
  );
  const [lender, setLender] = useState(existing?.lender ?? '');
  const [balance, setBalance] = useState(
    existing ? String(existing.balanceCad) : '',
  );
  const [rate, setRate] = useState(existing ? String(existing.ratePct) : '');
  const [payment, setPayment] = useState(
    existing ? String(existing.monthlyPaymentCad) : '',
  );
  const [amortization, setAmortization] = useState(
    existing?.amortizationYears ? String(existing.amortizationYears) : '',
  );
  const [error, setError] = useState('');
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.errName);
      return;
    }
    const parsedBalance = parseCadInput(balance);
    if (
      !Number.isFinite(parsedBalance) ||
      parsedBalance < 0 ||
      parsedBalance > 10_000_000
    ) {
      setError(t.errOwing);
      return;
    }
    const parsedRate = parseNumberInput(rate);
    if (!Number.isFinite(parsedRate) || parsedRate < 0 || parsedRate > 100) {
      setError(t.errRate);
      return;
    }
    const parsedPayment = parseCadInput(payment);
    if (
      !Number.isFinite(parsedPayment) ||
      parsedPayment < 0 ||
      parsedPayment > 1_000_000
    ) {
      setError(t.errMonthlyPayment);
      return;
    }
    let amortizationYears: number | undefined;
    if (isMortgage && amortization.trim()) {
      const parsedYears = parseNumberInput(amortization);
      if (
        !Number.isFinite(parsedYears) ||
        parsedYears < 1 ||
        parsedYears > 50
      ) {
        setError(t.errAmortization);
        return;
      }
      amortizationYears = round2(parsedYears);
    }
    const input = {
      kind,
      name: trimmed,
      loanType: isMortgage ? undefined : loanType,
      lender: lender.trim(),
      balanceCad: round2(parsedBalance),
      ratePct: round2(parsedRate),
      monthlyPaymentCad: round2(parsedPayment),
      amortizationYears,
    };
    if (existing) {
      updateLiability(existing.id, input);
    } else {
      addLiability(input);
    }
    router.back();
  };

  const title = existing
    ? isMortgage
      ? t.editMortgageTitle
      : t.editLoanTitle
    : isMortgage
      ? t.addMortgageTitle
      : t.addLoanTitle;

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
      <SectionLabel>{title}</SectionLabel>
      <Text style={styles.intro}>{t.assetFormIntro}</Text>
      {id && !existing ? (
        <Text style={styles.error}>{t.notFoundAsset}</Text>
      ) : (
        <>
          <Card>
            <Text style={styles.label}>
              {isMortgage ? t.fieldPropertyLabel : t.fieldLoanName}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={
                isMortgage
                  ? t.fieldPropertyPlaceholder
                  : t.fieldLoanNamePlaceholder
              }
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="next"
            />
            {!isMortgage ? (
              <>
                <Text style={styles.label}>{t.fieldLoanType}</Text>
                <View style={styles.typeRow}>
                  {loanTypes.map((option) => {
                    const active = option === loanType;
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => setLoanType(option)}
                        style={[
                          styles.typeBtn,
                          active && styles.typeBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.typeText,
                            active && styles.typeTextActive,
                          ]}
                        >
                          {t.loanType[option]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}
            <Text style={styles.label}>{t.fieldLender}</Text>
            <TextInput
              accessibilityLabel={t.fieldLender}
              value={lender}
              onChangeText={setLender}
              placeholder={t.fieldLenderPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldOwing}</Text>
            <TextInput
              accessibilityLabel={t.fieldOwing}
              value={balance}
              onChangeText={setBalance}
              placeholder={t.fieldOwingPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldRate}</Text>
            <TextInput
              accessibilityLabel={t.fieldRate}
              value={rate}
              onChangeText={setRate}
              placeholder={t.fieldRatePlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
            <Text style={styles.label}>{t.fieldMonthlyPayment}</Text>
            <TextInput
              accessibilityLabel={t.fieldMonthlyPayment}
              value={payment}
              onChangeText={setPayment}
              placeholder={t.fieldMonthlyPaymentPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="decimal-pad"
              returnKeyType={isMortgage ? 'next' : 'done'}
              onSubmitEditing={isMortgage ? undefined : save}
            />
            {isMortgage ? (
              <>
                <Text style={styles.label}>{t.fieldAmortization}</Text>
                <TextInput
                  accessibilityLabel={t.fieldAmortization}
                  value={amortization}
                  onChangeText={setAmortization}
                  placeholder={t.fieldAmortizationPlaceholder}
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  onSubmitEditing={save}
                />
              </>
            ) : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </Card>
          <PillButton
            label={isMortgage ? t.saveMortgage : t.saveLoan}
            onPress={save}
          />
          {existing ? (
            confirmingRemove ? (
              <Card style={styles.removeCard}>
                <Text style={styles.confirmText}>{t.confirmRemove}</Text>
                <View style={styles.confirmRow}>
                  <View style={styles.confirmBtn}>
                    <PillButton
                      label={t.confirmYes}
                      onPress={() => {
                        removeLiability(existing.id);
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
                label={isMortgage ? t.removeMortgage : t.removeLoan}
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
