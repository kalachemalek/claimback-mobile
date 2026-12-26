import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, PillButton, Screen, SectionLabel, TopRow } from '../components';
import { api, apiEnabled, ApiDisabledError } from '../api';
import { useApp } from '../state';
import { colors, mono, radius, spacing } from '../theme';

type Mode = 'login' | 'register' | 'reset' | 'verify';

/**
 * Auth screens, feature-flagged OFF until the backend is hosted and Abd
 * approves enabling EXPO_PUBLIC_CLAIMBACK_API_ENABLED. While off, the
 * form is a preview only: submit is disabled and nothing typed here is
 * sent or stored. Wiring follows API-CONTRACT.md via src/api.ts.
 */
export default function Auth() {
  const { t, lang, setLang } = useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function submit() {
    setMessage(null);
    if (mode === 'verify') {
      if (!token.trim()) return setMessage(t.authErrToken);
    } else {
      if (!emailOk) return setMessage(t.authErrEmail);
      if (mode !== 'reset' && password.length < 12)
        return setMessage(t.authErrPassword);
      if (mode === 'register' && !consent)
        return setMessage(t.authErrConsent);
    }
    if (!apiEnabled) return setMessage(t.authNotLive);
    setBusy(true);
    try {
      if (mode === 'register') {
        const created = await api.register({
          email: email.trim(),
          password,
          language: lang === 'fr' ? 'fr-CA' : 'en-CA',
          consent_scopes: ['waitlist'],
        });
        setLang(created.language);
        setMessage(t.authRegistered);
        setMode('verify');
      } else if (mode === 'login') {
        const session = await api.login(email.trim(), password);
        setLang(session.user.language);
        // TODO at enable time: persist session_token in secure storage.
        router.replace('/(tabs)');
      } else if (mode === 'reset') {
        await api.requestPasswordReset(email.trim());
        setMessage(t.authResetSent);
      } else {
        await api.verifyEmail(token.trim());
        setMode('login');
      }
    } catch (e) {
      setMessage(
        e instanceof ApiDisabledError ? t.authNotLive : t.authGenericError,
      );
    } finally {
      setBusy(false);
    }
  }

  const submitLabel =
    mode === 'login'
      ? t.authLogin
      : mode === 'register'
        ? t.authRegister
        : mode === 'reset'
          ? t.authSendReset
          : t.authVerify;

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
      <SectionLabel>{t.authTitle}</SectionLabel>

      {!apiEnabled ? (
        <Card style={styles.notLiveCard}>
          <Text style={styles.notLive}>{t.authNotLive}</Text>
        </Card>
      ) : null}

      {(mode === 'login' || mode === 'register') && (
        <View style={styles.segmented}>
          {(['login', 'register'] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={m === 'login' ? t.authLogin : t.authRegister}
              accessibilityState={{ selected: mode === m }}
              onPress={() => {
                setMode(m);
                setMessage(null);
              }}
              style={[styles.segment, mode === m && styles.segmentActive]}
            >
              <Text
                style={[
                  styles.segmentText,
                  mode === m && styles.segmentTextActive,
                ]}
              >
                {m === 'login' ? t.authLogin : t.authRegister}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <Card>
        {mode === 'reset' ? (
          <Text style={styles.body}>{t.authResetBody}</Text>
        ) : null}
        {mode === 'verify' ? (
          <>
            <Text style={styles.label}>{t.authToken}</Text>
            <TextInput
              accessibilityLabel={t.authToken}
              value={token}
              onChangeText={setToken}
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>{t.authEmail}</Text>
            <TextInput
              accessibilityLabel={t.authEmail}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.ca"
              placeholderTextColor={colors.muted}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
            {mode !== 'reset' ? (
              <>
                <Text style={styles.label}>{t.authPassword}</Text>
                <TextInput
                  accessibilityLabel={t.authPassword}
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete={
                    mode === 'register' ? 'new-password' : 'current-password'
                  }
                />
              </>
            ) : null}
            {mode === 'register' ? (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={t.authConsent}
                accessibilityState={{ checked: consent }}
                onPress={() => setConsent(!consent)}
                style={styles.consentRow}
              >
                <View
                  style={[styles.checkbox, consent && styles.checkboxOn]}
                >
                  <Text style={styles.checkMark}>{consent ? '✓' : ''}</Text>
                </View>
                <Text style={styles.consentText}>{t.authConsent}</Text>
              </Pressable>
            ) : null}
          </>
        )}

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <PillButton
          label={submitLabel}
          onPress={submit}
          disabled={!apiEnabled || busy}
        />
      </Card>

      {mode === 'login' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.authForgot}
          hitSlop={12}
          onPress={() => {
            setMode('reset');
            setMessage(null);
          }}
          style={styles.linkBtn}
        >
          <Text style={styles.link}>{t.authForgot}</Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.authBackToLogin}
          hitSlop={12}
          onPress={() => {
            setMode('login');
            setMessage(null);
          }}
          style={styles.linkBtn}
        >
          <Text style={styles.link}>{t.authBackToLogin}</Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.plum, fontFamily: mono, fontSize: 14 },
  notLiveCard: { backgroundColor: colors.emberSoft, borderColor: colors.emberSoft },
  notLive: { color: colors.emberText, fontSize: 14, lineHeight: 20 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.chip,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    borderRadius: radius.chip,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  segmentActive: { backgroundColor: colors.card },
  segmentText: { color: colors.muted, fontFamily: mono, fontSize: 13 },
  segmentTextActive: { color: colors.plum, fontWeight: '700' },
  label: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  input: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    minHeight: 52,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.card,
  },
  body: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  consentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    minHeight: 44,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.plum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.plum },
  checkMark: { color: colors.white, fontWeight: '700' },
  consentText: { flex: 1, color: colors.ink, fontSize: 14, lineHeight: 20 },
  message: { color: colors.emberText, fontSize: 14, lineHeight: 20 },
  linkBtn: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  link: { color: colors.orchidText, fontSize: 15, fontWeight: '600' },
});
