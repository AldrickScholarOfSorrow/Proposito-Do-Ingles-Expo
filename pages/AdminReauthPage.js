import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../services/supabase'
import { theme } from '../visual/theme'

export function AdminReauthPage({ session, onCancel, onVerified }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const verifyAdmin = async () => {
    if (!password) {
      Alert.alert('Senha necessária', 'Digite novamente sua senha para abrir a administração.')
      return
    }

    setLoading(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password,
    })

    if (signInError) {
      setLoading(false)
      Alert.alert('Não foi possível confirmar', 'A senha não confere. Verifique e tente novamente.')
      return
    }

    const { data, error } = await supabase.auth.getUser()
    setLoading(false)

    if (error) {
      Alert.alert('Não foi possível confirmar', error.message)
      return
    }

    if (data.user?.app_metadata?.role !== 'admin') {
      Alert.alert('Acesso não autorizado', 'Esta conta não possui permissão de administrador.')
      return
    }

    onVerified()
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onCancel}><Text style={styles.back}>‹ Voltar ao perfil</Text></Pressable>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>CONFIRMAÇÃO DE SEGURANÇA</Text>
        <Text style={styles.title}>Acesso administrativo</Text>
        <Text style={styles.copy}>Confirme sua senha para continuar como administrador.</Text>
        <Text style={styles.email}>{session.user.email}</Text>
        <TextInput
          accessibilityLabel="Senha do administrador"
          value={password}
          onChangeText={setPassword}
          placeholder="Digite sua senha"
          placeholderTextColor={theme.muted}
          secureTextEntry
          autoCapitalize="none"
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          disabled={loading}
          onPress={verifyAdmin}
          style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed, loading && styles.disabled]}
        >
          {loading ? <ActivityIndicator color={theme.white} /> : <Text style={styles.confirmText}>Confirmar e continuar</Text>}
        </Pressable>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40 },
  back: { marginBottom: 18, color: theme.navy, fontSize: 16, fontWeight: '800' },
  card: { padding: 20, borderWidth: 1, borderColor: theme.line, borderRadius: 10, backgroundColor: theme.white },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  title: { marginTop: 8, color: theme.ink, fontFamily: 'serif', fontSize: 28, lineHeight: 34 },
  copy: { marginTop: 10, marginBottom: 18, color: theme.muted, fontSize: 15, lineHeight: 22 },
  email: { marginBottom: 8, color: theme.navy, fontSize: 13, fontWeight: '800' },
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, color: theme.ink, backgroundColor: '#F5F8FF' },
  confirmButton: { minHeight: 50, marginTop: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  confirmText: { color: theme.white, fontSize: 14, fontWeight: '900' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.65 },
})
