import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { WebView } from 'react-native-webview'
import { theme } from '../visual/theme'
import { supabase } from '../services/supabase'

export function ConteudoPage({ onNavigate, session }) {
  const [conteudos, setConteudos] = useState([])
  const [loading, setLoading] = useState(Boolean(session))
  const [playingContentId, setPlayingContentId] = useState(null)

  useEffect(() => {
    if (!session) {
      setConteudos([])
      setLoading(false)
      return
    }

    setLoading(true)
    supabase
      .from('conteudos')
      .select('*')
      .order('titulo')
      .then(({ data, error }) => {
        if (!error) setConteudos(data || [])
        setLoading(false)
      })
  }, [session])

  if (!session) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>CONTEÚDO</Text>
        <Text style={styles.title}>Conteúdos exclusivos</Text>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginPromptTitle}>Junte-se a nós para mais conteúdos</Text>
          <Text style={styles.loginPromptCopy}>Faça login para acompanhar novos materiais, conteúdos exclusivos e novidades de estudo.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onNavigate('login')}
            style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}
          >
            <Text style={styles.loginButtonText}>Fazer login</Text>
          </Pressable>
        </View>
        <View style={styles.lockedAreas}>
          <View style={styles.lockedItem}>
            <View style={[styles.symbol, { backgroundColor: theme.navy }]}><Text style={styles.symbolText}>V</Text></View>
            <View style={styles.itemText}><Text style={styles.itemTitle}>Vídeos e músicas</Text><Text style={styles.itemCopy}>Disponível após fazer login.</Text></View>
          </View>
          <View style={styles.lockedItem}>
            <View style={[styles.symbol, { backgroundColor: theme.red }]}><Text style={styles.symbolText}>L</Text></View>
            <View style={styles.itemText}><Text style={styles.itemTitle}>Livros</Text><Text style={styles.itemCopy}>Disponível após fazer login.</Text></View>
          </View>
        </View>
      </ScrollView>
    )
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>CONTEÚDO</Text>
      <Text style={styles.title}>Escolha por onde estudar</Text>
      {loading ? <ActivityIndicator color={theme.navy} /> : null}
      {!loading && !conteudos.length ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Nenhum conteúdo disponível no momento.</Text></View>
      ) : null}
      {conteudos.map((item) => {
        const isVideo = item.tipo === 'video' && item.youtube_id
        const isPlaying = playingContentId === item.id

        return (
          <View key={item.id} style={styles.contentCard}>
            <Pressable
              accessibilityRole={isVideo ? 'button' : undefined}
              accessibilityLabel={isPlaying ? `Fechar vídeo: ${item.titulo}` : `Assistir vídeo: ${item.titulo}`}
              disabled={!isVideo}
              onPress={() => setPlayingContentId(isPlaying ? null : item.id)}
              style={({ pressed }) => [styles.item, isPlaying && styles.itemOpen, pressed && styles.pressed]}
            >
              <View style={[styles.symbol, { backgroundColor: item.tipo === 'livro' ? theme.red : theme.navy }]}>
                <Text style={styles.symbolText}>{item.tipo === 'livro' ? 'L' : 'V'}</Text>
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>{item.titulo}</Text>
                <Text style={styles.itemCopy}>
                  {item.tipo === 'livro' ? 'Material de leitura' : isPlaying ? 'Toque para fechar o vídeo' : 'Toque para assistir'}
                </Text>
              </View>
              {isVideo ? <Text style={styles.arrow}>{isPlaying ? '×' : '▶'}</Text> : null}
            </Pressable>
            {isPlaying ? (
              <View style={styles.playerFrame}>
                <WebView
                  source={{
                    uri: `https://www.youtube.com/embed/${encodeURIComponent(item.youtube_id)}?playsinline=1`,
                    headers: { Referer: 'https://host.exp.exponent/' },
                  }}
                  style={styles.player}
                  javaScriptEnabled
                  domStorageEnabled
                  allowsFullscreenVideo
                  allowsInlineMediaPlayback
                  mediaPlaybackRequiresUserAction
                />
              </View>
            ) : null}
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40 },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 8, color: theme.ink, fontFamily: 'serif', fontSize: 32, lineHeight: 38 },
  copy: { marginTop: 10, marginBottom: 20, color: theme.muted, fontSize: 15, lineHeight: 22 },
  loginPrompt: { marginBottom: 16, padding: 18, borderLeftWidth: 4, borderLeftColor: theme.red, borderRadius: 8, backgroundColor: theme.white },
  loginPromptTitle: { color: theme.ink, fontSize: 17, fontWeight: '900' },
  loginPromptCopy: { marginTop: 7, color: theme.muted, fontSize: 14, lineHeight: 21 },
  loginButton: { minHeight: 46, marginTop: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  loginButtonText: { color: theme.white, fontSize: 14, fontWeight: '900' },
  lockedAreas: { gap: 12 },
  lockedItem: { minHeight: 94, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: '#F1EDE4', opacity: 0.72 },
  item: { minHeight: 94, marginBottom: 0, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.white },
  contentCard: { marginBottom: 12, overflow: 'hidden', borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  itemOpen: { marginBottom: 0, borderWidth: 0, borderRadius: 0 },
  playerFrame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000000' },
  player: { flex: 1, backgroundColor: '#000000' },
  empty: { padding: 20, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  emptyText: { color: theme.muted, textAlign: 'center' },
  arrow: { color: theme.red, fontSize: 28, lineHeight: 30 },
  pressed: { opacity: 0.82 },
  symbol: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  symbolText: { color: theme.white, fontFamily: 'serif', fontSize: 20, fontWeight: '900' },
  itemText: { flex: 1 },
  itemTitle: { color: theme.ink, fontSize: 16, fontWeight: '900' },
  itemCopy: { marginTop: 5, color: theme.muted, fontSize: 13, lineHeight: 18 },
  lockIcon: { color: theme.red, fontSize: 28, lineHeight: 30 },
})
