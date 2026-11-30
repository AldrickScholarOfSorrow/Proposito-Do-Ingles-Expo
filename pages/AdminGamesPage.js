import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { theme } from '../visual/theme'

const games = [
  { id: 'quiz', title: 'Múltipla escolha', description: 'Pergunta, quatro alternativas e resposta correta.' },
  { id: 'drag', title: 'Monte a frase', description: 'Frase correta e dica para ajudar o aluno.' },
  { id: 'hangman', title: 'Forca', description: 'Palavra e pista para adivinhar.' },
]

export function AdminGamesPage({ onBack, onSelectGame }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable onPress={onBack}><Text style={styles.back}>‹ Voltar ao painel</Text></Pressable>
      <Text style={styles.eyebrow}>EDIÇÃO DE JOGOS</Text>
      <Text style={styles.title}>Qual jogo deseja editar?</Text>
      <Text style={styles.copy}>Escolha um jogo para ver, adicionar ou editar seus itens.</Text>

      <View style={styles.options}>
        {games.map((game) => (
          <Pressable
            key={game.id}
            accessibilityRole="button"
            onPress={() => onSelectGame(game.id)}
            style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}
          >
            <View style={styles.gameCardText}>
              <Text style={styles.gameTitle}>{game.title}</Text>
              <Text style={styles.gameDescription}>{game.description}</Text>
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
  gameCard: { minHeight: 88, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 8, backgroundColor: '#F5F8FF' },
  gameCardText: { flex: 1 },
  gameTitle: { color: theme.navy, fontSize: 16, fontWeight: '900' },
  gameDescription: { marginTop: 5, color: theme.muted, fontSize: 13, lineHeight: 18 },
  arrow: { marginLeft: 12, color: theme.red, fontSize: 28 },
  pressed: { opacity: 0.75 },
})
