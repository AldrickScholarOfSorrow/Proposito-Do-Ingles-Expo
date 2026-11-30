import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { theme } from '../visual/theme'

const adminSections = [
  { id: 'games', title: 'Editar jogos', description: 'Gerencie perguntas, frases e palavras dos jogos.' },
  { id: 'video', title: 'Editar mídias', description: 'Adicione ou organize vídeos do YouTube.' },
  { id: 'livro', title: 'Editar livros', description: 'Adicione ou organize materiais de leitura.' },
]

export function AdminConteudosPage({ onBack, onEditGames, onEditContent }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable onPress={onBack}><Text style={styles.back}>‹ Voltar ao site</Text></Pressable>
      <Text style={styles.eyebrow}>ÁREA DE ADMINISTRAÇÃO</Text>
      <Text style={styles.title}>O que deseja editar?</Text>
      <Text style={styles.copy}>Escolha uma área para gerenciar os materiais do aplicativo.</Text>

      <View style={styles.options}>
        {adminSections.map((section) => (
          <Pressable
            key={section.id}
            accessibilityRole="button"
            onPress={() => section.id === 'games' ? onEditGames() : onEditContent(section.id)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{section.title}</Text>
              <Text style={styles.cardDescription}>{section.description}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40 },
  back: { marginBottom: 18, color: theme.navy, fontSize: 16, fontWeight: '800' },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 8, color: theme.ink, fontFamily: 'serif', fontSize: 30, lineHeight: 36 },
  copy: { marginTop: 8, marginBottom: 20, color: theme.muted, fontSize: 14, lineHeight: 21 },
  options: { gap: 12 },
  card: { minHeight: 86, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 8, backgroundColor: '#F5F8FF' },
  cardText: { flex: 1 },
  cardTitle: { color: theme.navy, fontSize: 16, fontWeight: '900' },
  cardDescription: { marginTop: 5, color: theme.muted, fontSize: 13, lineHeight: 18 },
  arrow: { marginLeft: 12, color: theme.red, fontSize: 28 },
  pressed: { opacity: 0.75 },
})
