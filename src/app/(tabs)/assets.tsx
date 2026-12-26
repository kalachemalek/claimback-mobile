import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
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
} from '../../data';
import { useApp } from '../../state';
import { colors, mono, spacing } from '../../theme';

export default function Assets() {
  const { t, lang, accounts, holdings } = useApp();
  const cash = accounts.reduce((sum, a) => sum + a.balanceCad, 0);
  const stocks = holdings.reduce((sum, h) => sum + holdingValue(h), 0);
  const stocksCost = holdings.reduce((sum, h) => sum + holdingCost(h), 0);
  const gain = stocks - stocksCost;
  const gainPct = stocksCost === 0 ? 0 : (gain / stocksCost) * 100;
  const total = cash + stocks;
  const cashPct = total === 0 ? 0 : (cash / total) * 100;
  const stocksPct = total === 0 ? 0 : (stocks / total) * 100;
  const gainColor = gain >= 0 ? colors.success : colors.ember;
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

      <Card>
        <Text style={styles.heroLabel}>{t.netWorth}</Text>
        <Text style={styles.big}>{formatCad(total, lang)}</Text>
        <View style={styles.splitRow}>
          <View style={styles.splitCol}>
            <Text style={styles.muted}>{t.cashLabel}</Text>
            <Text style={styles.splitAmount}>{formatCad(cash, lang)}</Text>
          </View>
          <View style={styles.splitCol}>
            <Text style={styles.muted}>{t.stocksLabel}</Text>
            <Text style={styles.splitAmount}>{formatCad(stocks, lang)}</Text>
          </View>
        </View>
        <Text style={[styles.gain, { color: gainColor }]}>
          {t.totalGain}: {signed(gain)} ({formatPercent(gainPct, lang)})
        </Text>
      </Card>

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
        </View>
        <View style={styles.allocLegend}>
          <Text style={styles.legendCash}>
            ● {t.cashLabel} {formatPercent(cashPct, lang).replace('+', '')}
          </Text>
          <Text style={styles.legendStocks}>
            ● {t.stocksLabel}{' '}
            {formatPercent(stocksPct, lang).replace('+', '')}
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
        variant="slate"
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
                            hGain >= 0 ? colors.success : colors.ember,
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
        variant="slate"
        onPress={() => router.push('/asset-holding')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  heroLabel: {
    color: colors.orchid,
    fontFamily: mono,
    fontSize: 13,
    letterSpacing: 1,
  },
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
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  allocCash: { height: '100%', backgroundColor: colors.slate },
  allocStocks: { height: '100%', backgroundColor: colors.orchid },
  allocLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legendCash: { color: colors.muted, fontFamily: mono, fontSize: 12 },
  legendStocks: { color: colors.orchid, fontFamily: mono, fontSize: 12 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { color: colors.white, fontSize: 16, fontWeight: '600', flex: 1 },
  ticker: {
    color: colors.white,
    fontFamily: mono,
    fontSize: 18,
    fontWeight: '700',
  },
  amount: { color: colors.white, fontFamily: mono, fontSize: 16, fontWeight: '700' },
});
