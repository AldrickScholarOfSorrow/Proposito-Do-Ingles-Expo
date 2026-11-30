import { Pressable, StyleSheet, Text, View } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { theme } from './theme'
import { FlagMark } from './FlagMark'

const navItems = [
  ['home', 'Início'],
  ['jogos', 'Jogos'],
  ['conteudo', 'Conteúdo'],
  ['sobre', 'Sobre'],
]

export function AppHeader({ activePage, onNavigate, session, isAdmin }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <FlagMark compact />
          <View>
            <Text style={styles.brandName}>PROPÓSITO DO INGLÊS</Text>
            <Text style={styles.brandSubname}>CURSO GRATUITO · COMUNIDADE</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fazer login"
          onPress={() => onNavigate(isAdmin ? 'admin' : session ? 'login' : 'login')}
          style={({ pressed }) => [styles.loginButton, pressed && styles.loginButtonPressed]}
        >
          <MaterialCommunityIcons name="account-circle-outline" size={18} color={theme.navy} />
          <Text style={styles.loginText}>{isAdmin ? 'Admin' : session ? 'Conta' : 'Entrar'}</Text>
        </Pressable>
      </View>
      <View style={styles.nav}>
        {navItems.map(([key, label]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            onPress={() => onNavigate(key)}
            style={[styles.navButton, activePage === key && styles.navButtonActive]}
          >
            <Text style={[styles.navText, activePage === key && styles.navTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: theme.white, borderBottomWidth: 1, borderBottomColor: theme.line },
  brandRow: { minHeight: 64, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { color: theme.navy, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  brandSubname: { marginTop: 3, color: theme.muted, fontSize: 8, fontWeight: '700', letterSpacing: 1.2 },
  loginButton: { minHeight: 38, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, backgroundColor: '#F5F8FF' },
  loginButtonPressed: { opacity: 0.72 },
  loginText: { color: theme.navy, fontSize: 12, fontWeight: '900' },
  nav: { height: 44, flexDirection: 'row', alignItems: 'stretch', borderTopWidth: 1, borderTopColor: '#EFECE4' },
  navButton: { flex: 1, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  navButtonActive: { borderBottomColor: theme.red },
  navText: { color: theme.muted, fontSize: 12, fontWeight: '800' },
  navTextActive: { color: theme.navy },
})
