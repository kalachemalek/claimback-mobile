import { Stack } from 'expo-router';
import { Observe, ObserveRoot } from 'expo-observe';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../state';
import { colors } from '../theme';

// Expo Observe: per-route navigation metrics (SDK 58). One configure call,
// at module scope before any screen mounts.
// Off for users: `consent: 'not-granted'` in app.json stops collection and
// sending, because the app says nothing is sent anywhere. Change those texts
// (EN and FR) before granting consent.
Observe.configure({
  integrations: {
    'expo-router': { filteredParams: ['token', 'id'] },
  },
});

function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
    </AppProvider>
  );
}

export default ObserveRoot.wrap(RootLayout);
