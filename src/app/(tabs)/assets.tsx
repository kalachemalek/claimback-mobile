import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BloomHero,
  Card,
  PillButton,
  Screen,
  SectionLabel,
  TopRow,
} from '../../components';
import {
  formatCad,
  formatPercent,
  holdingCost,
  holdingGain,
  holdingGainPct,
  holdingValue,
  linkedMortgage,
  propertyEquity,
} from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Assets() {
  const { t, lang, accounts, holdings, liabilities, properties } = useApp();
  const cash = accounts.reduce((sum, a) => sum + a.balanceCad, 0);
  const stocks = holdings.reduce((sum, h) => sum + holdingValue(h), 0);
  const stocksCost = holdings.reduce((sum, h) => sum + holdingCost(h), 0);
  const gain = stocks - stocksCost;
  const gainPct = stocksCost === 0 ? 0 : (gain / stocksCost) * 100;
  const propertyTotal = properties.reduce(
    (sum, prop) => sum + prop.estimatedValueCad,
    0,
  );
  const total = cash + stocks + propertyTotal;
  const totalLiabilities = liabilities.reduce(
    (sum, l) => sum + l.balanceCad,
    0,
  );
  const netWorth = total - totalLiabilities;
  const mortgageDebt = liabilities
    .filter((l) => l.kind === 'mortgage')
    .reduce((sum, l) => sum + l.balanceCad, 0);
  const loanDebt = totalLiabilities - mortgageDebt;
  const monthlyDebt = liabilities.reduce(
    (sum, l) => sum + l.monthlyPaymentCad,
    0,
  );
  const mortgagePct =
    totalLiabilities === 0 ? 0 : (mortgageDebt / totalLiabilities) * 100;
  const loanPct =
    totalLiabilities === 0 ? 0 : (loanDebt / totalLiabilities) * 100;
  const rateFmt = (rate: number) =>
    `${rate.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}${lang === 'fr' ? ' %' : '%'}`;
  const cashPct = total === 0 ? 0 : (cash / total) * 100;
  const stocksPct = total === 0 ? 0 : (stocks / total) * 100;
  const propertyPct = total === 0 ? 0 : (propertyTotal / total) * 100;
  const gainColor = gain >= 0 ? colors.gainSoft : colors.emberSoft;
  const signed = (amount: number) =>
    `${amount > 0 ? '+' : ''}${formatCad(amount, lang)}`;
  const sharesFmt = (shares: number) =>
    shares.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      maximumFractionDigits: 4,
    });

  return (
    <Screen>
      <TopRow />
      <SectionLabel>{t.assets}</SectionLabel>
      <Text style={styles.intro}>{t.assetsIntro}</Text>

      <BloomHero>
        <Text style={styles.heroLabel}>{t.netWorth}</Text>
        <Text
          style={[
            styles.big,
            netWorth < 0 && { color: colors.emberSoft },
          ]}
        >
          {netWorth < 0 ? '−' : ''}
          {formatCad(Math.abs(netWorth), lang)}
        </Text>
        <View style={styles.splitRow}>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.totalAssets}</Text>
            <Text style={styles.splitAmount}>{formatCad(total, lang)}</Text>
          </View>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.totalLiabilities}</Text>
            <Text style={[styles.splitAmount, { color: colors.emberSoft }]}>
              −{formatCad(totalLiabilities, lang)}
            </Text>
          </View>
        </View>
        <View style={styles.splitRow}>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.cashLabel}</Text>
            <Text style={styles.splitAmount}>{formatCad(cash, lang)}</Text>
          </View>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.stocksLabel}</Text>
            <Text style={styles.splitAmount}>{formatCad(stocks, lang)}</Text>
          </View>
        </View>
        <View style={styles.splitRow}>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.propertyLabel}</Text>
            <Text style={styles.splitAmount}>
              {formatCad(propertyTotal, lang)}
            </Text>
          </View>
          <View style={styles.splitCol}>
            <Text style={styles.heroMuted}>{t.monthlyDebtPayments}</Text>
            <Text style={styles.splitAmount}>
              {formatCad(monthlyDebt, lang)}
            </Text>
          </View>
        </View>
        <Text style={[styles.gain, { color: gainColor }]}>
          {t.totalGain}: {signed(gain)} ({formatPercent(gainPct, lang)})
        </Text>
        <Text style={styles.heroMuted}>
          {t.monthlyDebtPayments}: {t.perMonthDebt(formatCad(monthlyDebt, lang))}
        </Text>
      </BloomHero>

      <Card>
        <SectionLabel>{t.allocation}</SectionLabel>
        <View style={styles.allocTrack}>
          <View
            style={[
              styles.allocCash,
              { width: `${total === 0 ? 0 : Math.max(2, cashPct)}%` },
            ]}
          />
          <View
            style={[
              styles.allocStocks,
              { width: `${total === 0 ? 0 : Math.max(2, stocksPct)}%` },
            ]}
          />
          <View
            style={[
              styles.allocProperty,
              { width: `${total === 0 ? 0 : Math.max(2, propertyPct)}%` },
            ]}
          />
        </View>
        <View style={styles.allocLegend}>
          <Text style={styles.legendCash}>
            ● {t.cashLabel} {formatPercent(cashPct, lang).replace('+', '')}
          </Text>
          <Text style={styles.legendStocks}>
            ● {t.stocksLabel}{' '}
            {formatPercent(stocksPct, lang).replace('+', '')}
          </Text>
          <Text style={styles.legendProperty}>
            ● {t.propertyLabel}{' '}
            {formatPercent(propertyPct, lang).replace('+', '')}
          </Text>
        </View>
      </Card>

      <SectionLabel>{t.bankAccounts}</SectionLabel>
      {accounts.length === 0 ? (
        <Text style={styles.muted}>{t.noAccounts}</Text>
      ) : (
        [...accounts]
          .sort((a, b) => b.balanceCad - a.balanceCad)
          .map((account) => (
            <Pressable
              key={account.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/asset-account',
                  params: { id: account.id },
                })
              }
            >
              <Card>
                <View style={styles.rowBetween}>
                  <Text style={styles.name}>{account.name}</Text>
                  <Text style={styles.amount}>
                    {formatCad(account.balanceCad, lang)}
                  </Text>
                </View>
                <Text style={styles.muted}>
                  {t.accountType[account.type]} · {t.tapToEdit}
                </Text>
              </Card>
            </Pressable>
          ))
      )}
      <PillButton
        label={t.addAccount}
        variant="plum"
        onPress={() => router.push('/asset-account')}
      />

      <SectionLabel>{t.holdings}</SectionLabel>
      {holdings.length === 0 ? (
        <Text style={styles.muted}>{t.noHoldings}</Text>
      ) : (
        [...holdings]
          .sort((a, b) => holdingValue(b) - holdingValue(a))
          .map((holding) => {
            const hGain = holdingGain(holding);
            return (
              <Pressable
                key={holding.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/asset-holding',
                    params: { id: holding.id },
                  })
                }
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.ticker}>{holding.ticker}</Text>
                    <Text style={styles.amount}>
                      {formatCad(holdingValue(holding), lang)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {t.sharesAt(
                      sharesFmt(holding.shares),
                      formatCad(holding.demoPriceCad, lang),
                    )}{' '}
                    · {t.avgCostLine(formatCad(holding.avgCostCad, lang))}
                  </Text>
                  <View style={styles.rowBetween}>
                    <Text
                      style={[
                        styles.gain,
                        {
                          color:
                            hGain >= 0 ? colors.gain : colors.ember,
                        },
                      ]}
                    >
                      {signed(hGain)} (
                      {formatPercent(holdingGainPct(holding), lang)})
                    </Text>
                    <Text style={styles.muted}>{t.tapToEdit}</Text>
                  </View>
                </Card>
              </Pressable>
            );
          })
      )}
      <PillButton
        label={t.addHolding}
        variant="plum"
        onPress={() => router.push('/asset-holding')}
      />

      <SectionLabel>{t.properties}</SectionLabel>
      {properties.length === 0 ? (
        <Text style={styles.muted}>{t.noProperties}</Text>
      ) : (
        [...properties]
          .sort((a, b) => b.estimatedValueCad - a.estimatedValueCad)
          .map((property) => {
            const mortgage = linkedMortgage(property, liabilities);
            const equity = propertyEquity(property, liabilities);
            const valueChangePct =
              property.purchasePriceCad && property.purchasePriceCad > 0
                ? ((property.estimatedValueCad - property.purchasePriceCad) /
                    property.purchasePriceCad) *
                  100
                : null;
            return (
              <Pressable
                key={property.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/asset-property',
                    params: { id: property.id },
                  })
                }
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.name}>{property.name}</Text>
                    <Text style={styles.amount}>
                      {formatCad(property.estimatedValueCad, lang)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {t.propertyType[property.type]}
                    {property.cityArea ? ` · ${property.cityArea}` : ''} ·{' '}
                    {t.tapToEdit}
                  </Text>
                  {property.purchasePriceCad ? (
                    <Text style={styles.muted}>
                      {property.purchaseYear
                        ? t.purchaseLine(
                            String(property.purchaseYear),
                            formatCad(property.purchasePriceCad, lang),
                          )
                        : t.purchaseLineNoYear(
                            formatCad(property.purchasePriceCad, lang),
                          )}
                      {valueChangePct !== null
                        ? ` (${formatPercent(valueChangePct, lang)})`
                        : ''}
                    </Text>
                  ) : null}
                  {equity !== null && mortgage ? (
                    <Text
                      style={[
                        styles.gain,
                        {
                          color:
                            equity >= 0 ? colors.gain : colors.ember,
                        },
                      ]}
                    >
                      {equity >= 0
                        ? t.equityLine(
                            formatCad(equity, lang),
                            formatCad(mortgage.balanceCad, lang),
                          )
                        : t.equityNegative(
                            `−${formatCad(Math.abs(equity), lang)}`,
                          )}
                    </Text>
                  ) : (
                    <Text style={styles.muted}>{t.unlinkedMortgage}</Text>
                  )}
                </Card>
              </Pressable>
            );
          })
      )}
      <PillButton
        label={t.addProperty}
        variant="plum"
        onPress={() => router.push('/asset-property')}
      />

      <SectionLabel>{t.liabilities}</SectionLabel>
      {liabilities.length === 0 ? (
        <Text style={styles.muted}>{t.noLiabilities}</Text>
      ) : (
        <>
          <Card>
            <SectionLabel>{t.debtBreakdown}</SectionLabel>
            <View style={styles.allocTrack}>
              <View
                style={[
                  styles.allocMortgage,
                  {
                    width: `${totalLiabilities === 0 ? 0 : Math.max(2, mortgagePct)}%`,
                  },
                ]}
              />
              <View
                style={[
                  styles.allocLoans,
                  {
                    width: `${totalLiabilities === 0 ? 0 : Math.max(2, loanPct)}%`,
                  },
                ]}
              />
            </View>
            <View style={styles.allocLegend}>
              <Text style={styles.legendMortgage}>
                ● {t.mortgageLabel} {formatCad(mortgageDebt, lang)} (
                {formatPercent(mortgagePct, lang).replace('+', '')})
              </Text>
              <Text style={styles.legendLoans}>
                ● {t.loansLabel} {formatCad(loanDebt, lang)} (
                {formatPercent(loanPct, lang).replace('+', '')})
              </Text>
            </View>
            <Text style={styles.muted}>
              {t.monthlyDebtPayments}:{' '}
              {t.perMonthDebt(formatCad(monthlyDebt, lang))}
            </Text>
          </Card>
          {[...liabilities]
            .sort((a, b) => b.balanceCad - a.balanceCad)
            .map((liability) => (
              <Pressable
                key={liability.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/asset-liability',
                    params: { id: liability.id },
                  })
                }
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.name}>{liability.name}</Text>
                    <Text style={[styles.amount, { color: colors.ember }]}>
                      −{formatCad(liability.balanceCad, lang)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {liability.kind === 'mortgage'
                      ? t.mortgageLabel
                      : t.loanType[liability.loanType ?? 'other']}
                    {liability.lender ? ` · ${liability.lender}` : ''} ·{' '}
                    {t.tapToEdit}
                  </Text>
                  <Text style={styles.muted}>
                    {t.owingLine(
                      rateFmt(liability.ratePct),
                      formatCad(liability.monthlyPaymentCad, lang),
                    )}
                    {liability.amortizationYears
                      ? ` · ${t.amortizationLine(
                          liability.amortizationYears.toLocaleString(
                            lang === 'fr' ? 'fr-CA' : 'en-CA',
                            { maximumFractionDigits: 1 },
                          ),
                        )}`
                      : ''}
                  </Text>
                </Card>
              </Pressable>
            ))}
        </>
      )}
      <PillButton
        label={t.addLoan}
        variant="plum"
        onPress={() =>
          router.push({
            pathname: '/asset-liability',
            params: { kind: 'loan' },
          })
        }
      />
      <PillButton
        label={t.addMortgage}
        variant="plum"
        onPress={() =>
          router.push({
            pathname: '/asset-liability',
            params: { kind: 'mortgage' },
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  heroLabel: {
    color: colors.orchidSoft,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroMuted: { color: colors.orchidSoft, fontSize: 14, lineHeight: 20 },
  big: { color: colors.white, fontFamily: mono, fontSize: 34, fontWeight: '700' },
  splitRow: { flexDirection: 'row', gap: spacing.md },
  splitCol: { flex: 1, gap: 2 },
  splitAmount: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
  },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  gain: { fontFamily: mono, fontSize: 15, fontWeight: '700' },
  allocTrack: {
    flexDirection: 'row',
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  allocCash: { height: '100%', backgroundColor: colors.slate },
  allocStocks: { height: '100%', backgroundColor: colors.orchid },
  allocProperty: { height: '100%', backgroundColor: colors.warning },
  allocLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legendCash: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  legendStocks: { color: colors.plum, fontFamily: mono, fontSize: 12 },
  legendProperty: { color: colors.warning, fontFamily: mono, fontSize: 12 },
  allocMortgage: { height: '100%', backgroundColor: colors.ember },
  allocLoans: { height: '100%', backgroundColor: colors.warning },
  legendMortgage: { color: colors.emberText, fontFamily: mono, fontSize: 12 },
  legendLoans: { color: colors.warning, fontFamily: mono, fontSize: 12 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { color: colors.ink, fontSize: 16, fontWeight: '600', flex: 1 },
  ticker: {
    color: colors.ink,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
  },
  amount: { color: colors.ink, fontFamily: mono, fontSize: 16, fontWeight: '700' },
});
