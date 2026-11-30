import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { theme } from '../visual/theme'
import { supabase } from '../services/supabase'

export function LoginPage({ onNavigate, session, isAdmin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAdmin) onNavigate('admin')
  }, [isAdmin])

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Preencha os dados', 'Informe o e-mail e a senha.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setLoading(false)

    if (error) {
      Alert.alert('Não foi possível entrar', error.message)
      return
    }

    onNavigate('conteudo')
  }

  const logout = async () => {
    await supabase.auth.signOut()
    onNavigate('home')
  }

  if (session) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => onNavigate('home')}><Text style={styles.back}>‹ Voltar</Text></Pressable>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>CONTA CONECTADA</Text>
          <Text style={styles.title}>{session.user.email}</Text>
          <Text style={styles.copy}>{isAdmin ? 'Administrador conectado.' : 'Usuário conectado.'}</Text>
          {isAdmin && <Pressable onPress={() => onNavigate('admin')} style={styles.loginButton}><Text style={styles.loginButtonText}>Gerenciar conteúdos</Text></Pressable>}
          <Pressable onPress={logout} style={styles.logoutButton}><Text style={styles.logoutButtonText}>Sair da conta</Text></Pressable>
        </View>
      </ScrollView>
    )
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => onNavigate('home')}>
        <Text style={styles.back}>‹ Voltar</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.eyebrow}>ÁREA DO USUÁRIO</Text>
        <Text style={styles.title}>Entrar no Propósito do Inglês</Text>
        <Text style={styles.copy}>Use sua conta para acessar os conteúdos e recursos da comunidade.</Text>

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          accessibilityLabel="E-mail"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="seuemail@exemplo.com"
          placeholderTextColor={theme.muted}
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          accessibilityLabel="Senha"
          autoCapitalize="none"
          placeholder="Sua senha"
          placeholderTextColor={theme.muted}
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <Pressable disabled={loading} onPress={login} style={({ pressed }) => [styles.loginButton, pressed && styles.pressed, loading && styles.disabled]}>
          {loading ? <ActivityIndicator color={theme.white} /> : <Text style={styles.loginButtonText}>Entrar</Text>}
        </Pressable>

      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40 },
  back: { marginBottom: 18, color: theme.navy, fontSize: 16, fontWeight: '800' },
  card: { padding: 20, borderWidth: 1, borderColor: theme.line, borderRadius: 10, backgroundColor: theme.white },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 8, color: theme.ink, fontFamily: 'serif', fontSize: 28, lineHeight: 34 },
  copy: { marginTop: 10, marginBottom: 20, color: theme.muted, fontSize: 15, lineHeight: 22 },
  label: { marginTop: 12, marginBottom: 7, color: theme.navy, fontSize: 13, fontWeight: '900' },
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, color: theme.ink, backgroundColor: '#F5F8FF' },
  loginButton: { minHeight: 50, marginTop: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  loginButtonText: { color: theme.white, fontSize: 15, fontWeight: '900' },
  pressed: { opacity: 0.75 },
  notice: { marginTop: 14, color: theme.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  logoutButton: { minHeight: 48, marginTop: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.line, borderRadius: 7, backgroundColor: theme.white },
  logoutButtonText: { color: theme.red, fontSize: 14, fontWeight: '900' },
  disabled: { opacity: 0.65 },
})
