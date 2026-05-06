import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DS } from '@/constants/theme';
import { useAuth } from '@/context/auth';

type Tab = 'login' | 'register';

export default function LoginScreen() {
  const { login, register, user, isLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('login');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/(tabs)');
    }
  }, [isLoading, user]);

  if (isLoading || user) return null;

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    setBusy(true);
    const ok = await login(email.trim(), password);
    setBusy(false);
    if (ok) {
      router.replace('/(tabs)');
    } else {
      Alert.alert('Erro', 'E-mail ou senha inválidos.');
    }
  }

  async function handleRegister() {
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      await register(email.trim(), password, displayName.trim() || undefined);
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao cadastrar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <LinearGradient colors={DS.gradient.login} style={styles.gradient}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Text style={styles.appName}>Atacadão da Esquina</Text>
          <Text style={styles.appSubtitle}>Gestão de supermercado</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabs}>
            {(['login', 'register'] as Tab[]).map((t) => (
              <Pressable
                key={t}
                style={[styles.tabItem, tab === t && styles.tabItemActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                  {t === 'login' ? 'Entrar' : 'Cadastrar'}
                </Text>
              </Pressable>
            ))}
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.form}
          >
            {tab === 'login' ? (
              <>
                <Text style={styles.formTitle}>Bem-vindo de volta</Text>
                <Input
                  placeholder="E-mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Input
                  placeholder="Senha"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  onSubmitEditing={handleLogin}
                />
                <GradientButton label={busy ? 'Entrando...' : 'Entrar'} onPress={handleLogin} disabled={busy} />
              </>
            ) : (
              <>
                <Text style={styles.formTitle}>Criar conta</Text>
                <Input
                  placeholder="E-mail *"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Input
                  placeholder="Nome (opcional)"
                  value={displayName}
                  onChangeText={setDisplayName}
                />
                <Input
                  placeholder="Senha * (mín. 6 caracteres)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
                <Input
                  placeholder="Confirmar senha *"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  onSubmitEditing={handleRegister}
                />
                <GradientButton
                  label={busy ? 'Cadastrando...' : 'Criar conta'}
                  onPress={handleRegister}
                  disabled={busy}
                />
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function Input({
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  onSubmitEditing,
}: {
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'email-address' | 'default';
  autoCapitalize?: 'none' | 'sentences';
  onSubmitEditing?: () => void;
}) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={DS.colors.textMuted}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType ?? 'default'}
      autoCapitalize={autoCapitalize ?? 'sentences'}
      onSubmitEditing={onSubmitEditing}
    />
  );
}

function GradientButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ opacity: disabled ? 0.6 : 1 }}>
      <LinearGradient
        colors={DS.gradient.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1, justifyContent: 'flex-end' },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  appName: { fontSize: 40, fontFamily: DS.font.bold, color: '#fff', letterSpacing: 4 },
  appSubtitle: {
    fontSize: 14,
    fontFamily: DS.font.regular,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: DS.colors.surface,
    borderTopLeftRadius: DS.radius.xl,
    borderTopRightRadius: DS.radius.xl,
    paddingTop: 24,
    paddingBottom: 48,
    maxHeight: '65%',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 32,
    backgroundColor: '#F3F4F6',
    borderRadius: DS.radius.md,
    padding: 4,
    marginBottom: 8,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: DS.radius.sm,
  },
  tabItemActive: { backgroundColor: DS.colors.surface },
  tabText: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.textMuted },
  tabTextActive: { color: DS.colors.primary },
  form: { paddingHorizontal: 32, paddingTop: 12, gap: 14, paddingBottom: 8 },
  formTitle: { fontSize: 22, fontFamily: DS.font.bold, color: DS.colors.text, marginBottom: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: DS.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: DS.font.regular,
    color: DS.colors.text,
  },
  button: { borderRadius: DS.radius.md, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 16, fontFamily: DS.font.semiBold },
});
