import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { daysUntilRenewal, isStopped } from '../../data';
import { useApp } from '../../state';
import { colors, mono } from '../../theme';

function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 20, fontFamily: mono }}>{glyph}</Text>;
}

export default function TabsLayout() {
  const { t, subs, alerts, resolvedAlerts, cancelStates } = useApp();
  const openAlerts = alerts.filter((a) => !resolvedAlerts[a.id]).length;
  const renewingSoon = subs.filter(
    (s) => !isStopped(cancelStates[s.id]) && daysUntilRenewal(s) <= 7,
  ).length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.plum,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontFamily: mono, fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.home,
          tabBarBadge: openAlerts > 0 ? openAlerts : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.ember },
          tabBarIcon: ({ color }) => <TabIcon glyph="⌂" color={color} />,
        }}
      />
      <Tabs.Screen
        name="radar"
        options={{
          title: t.radarTab,
          tabBarBadge: renewingSoon > 0 ? renewingSoon : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.ember },
          tabBarIcon: ({ color }) => <TabIcon glyph="◎" color={color} />,
        }}
      />
      <Tabs.Screen
        name="totals"
        options={{
          title: t.totalsTab,
          tabBarIcon: ({ color }) => <TabIcon glyph="$" color={color} />,
        }}
      />
      <Tabs.Screen
        name="assets"
        options={{
          title: t.assetsTab,
          tabBarIcon: ({ color }) => <TabIcon glyph="◆" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t.settingsTab,
          tabBarIcon: ({ color }) => <TabIcon glyph="⚙" color={color} />,
        }}
      />
    </Tabs>
  );
}
