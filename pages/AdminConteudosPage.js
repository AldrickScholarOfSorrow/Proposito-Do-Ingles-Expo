import { useEffect, useState } from 'react'
import { Alert, ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../services/supabase'
import { theme } from '../visual/theme'

function getYouTubeVideoId(value) {
  const input = value.trim()
  const videoIdPattern = /^[A-Za-z0-9_-]{11}$/

  if (videoIdPattern.test(input)) return input

  try {
    const url = new URL(input.includes('://') ? input : `https://${input}`)
    const hostname = url.hostname.toLowerCase().replace(/^www\./, '')
    const isYouTubeHost = hostname === 'youtube.com'
      || hostname.endsWith('.youtube.com')
      || hostname === 'youtu.be'

    if (!isYouTubeHost) return null

    const pathParts = url.pathname.split('/').filter(Boolean)
    const videoId = hostname === 'youtu.be'
      ? pathParts[0]
      : url.searchParams.get('v')
        || (['embed', 'shorts', 'live'].includes(pathParts[0]) ? pathParts[1] : null)

    return videoId && videoIdPattern.test(videoId) ? videoId : null
  } catch {
    return null
  }
}

export function AdminConteudosPage({ onBack, onEditGames }) {
  const [titulo, setTitulo] = useState('')
  const [tipo, setTipo] = useState('video')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [conteudos, setConteudos] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('conteudos').select('*').order('titulo')
    if (!error) setConteudos(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const add = async () => {
    if (!titulo.trim()) {
      Alert.alert('Título obrigatório', 'Informe o título do conteúdo.')
      return
    }
    const youtubeId = tipo === 'video' ? getYouTubeVideoId(youtubeUrl) : null
    if (tipo === 'video' && !youtubeId) {
      Alert.alert(
        'Link do YouTube inválido',
        'Cole o link completo de um vídeo do YouTube, como https://www.youtube.com/watch?v=XXXXXXXXXXX.',
      )
      return
    }

    setSaving(true)
    const { error } = await supabase.from('conteudos').insert({
      titulo: titulo.trim(),
      tipo,
      youtube_id: tipo === 'video' ? youtubeId.trim() : null,
    })
    setSaving(false)

    if (error) {
      Alert.alert('Não foi possível adicionar', error.message)
      return
    }

    setTitulo('')
    setYoutubeUrl('')
    setTipo('video')
    await load()
  }

  const remove = async (id) => {
    const { error } = await supabase.from('conteudos').delete().eq('id', id)
    if (error) {
      Alert.alert('Não foi possível remover', error.message)
      return
    }
    await load()
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable onPress={onBack}><Text style={styles.back}>‹ Voltar</Text></Pressable>
      <Text style={styles.eyebrow}>ADMINISTRADOR</Text>
      <Text style={styles.title}>Gerenciar conteúdos</Text>
      <Pressable onPress={onEditGames} style={({ pressed }) => [styles.gamesButton, pressed && styles.pressed]}>
        <Text style={styles.gamesButtonTitle}>Editar jogos</Text>
        <Text style={styles.gamesButtonCopy}>Gerencie perguntas, frases e palavras dos jogos.</Text>
      </Pressable>

      <View style={styles.form}>
        <Text style={styles.label}>Título</Text>
        <TextInput value={titulo} onChangeText={setTitulo} placeholder="Título do conteúdo" style={styles.input} />
        <Text style={styles.label}>Tipo</Text>
        <View style={styles.types}>
          {['video', 'livro'].map((value) => (
            <Pressable key={value} onPress={() => setTipo(value)} style={[styles.type, tipo === value && styles.typeSelected]}>
              <Text style={[styles.typeText, tipo === value && styles.typeTextSelected]}>{value === 'video' ? 'Vídeo' : 'Livro'}</Text>
            </Pressable>
          ))}
        </View>
        {tipo === 'video' ? (
          <>
            <Text style={styles.label}>Link do vídeo no YouTube</Text>
            <TextInput
              value={youtubeUrl}
              onChangeText={setYoutubeUrl}
              placeholder="Cole aqui o link do vídeo"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.input}
            />
            <Text style={styles.helper}>Copie o link do YouTube e cole neste campo. Nós cuidamos do restante.</Text>
          </>
        ) : null}
        <Pressable disabled={saving} onPress={add} style={styles.addButton}>
          {saving ? <ActivityIndicator color={theme.white} /> : <Text style={styles.addButtonText}>Adicionar conteúdo</Text>}
        </Pressable>
      </View>

      {loading ? <ActivityIndicator color={theme.navy} /> : null}
      {conteudos.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.rowText}><Text style={styles.rowTitle}>{item.titulo}</Text><Text style={styles.rowType}>{item.tipo}</Text></View>
          <Pressable onPress={() => remove(item.id)} style={styles.removeButton}><Text style={styles.removeText}>Remover</Text></Pressable>
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40 },
  back: { marginBottom: 18, color: theme.navy, fontSize: 16, fontWeight: '800' },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 8, marginBottom: 18, color: theme.ink, fontFamily: 'serif', fontSize: 30 },
  gamesButton: { marginBottom: 18, padding: 16, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 8, backgroundColor: '#F5F8FF' },
  gamesButtonTitle: { color: theme.navy, fontSize: 16, fontWeight: '900' },
  gamesButtonCopy: { marginTop: 5, color: theme.muted, fontSize: 13, lineHeight: 18 },
  form: { marginBottom: 20, padding: 16, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  label: { marginTop: 10, marginBottom: 7, color: theme.navy, fontSize: 13, fontWeight: '900' },
  input: { minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, backgroundColor: '#F5F8FF' },
  helper: { marginTop: 6, color: theme.muted, fontSize: 12, lineHeight: 17 },
  types: { flexDirection: 'row', gap: 8 },
  type: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.line, borderRadius: 7, backgroundColor: theme.white },
  typeSelected: { borderColor: theme.navy, backgroundColor: '#EAF0F8' },
  typeText: { color: theme.muted, fontWeight: '800' },
  typeTextSelected: { color: theme.navy },
  addButton: { minHeight: 48, marginTop: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  addButtonText: { color: theme.white, fontWeight: '900' },
  row: { minHeight: 72, marginBottom: 8, padding: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  rowText: { flex: 1 },
  rowTitle: { color: theme.ink, fontSize: 15, fontWeight: '900' },
  rowType: { marginTop: 4, color: theme.muted, fontSize: 12 },
  removeButton: { paddingHorizontal: 10, paddingVertical: 8 },
  removeText: { color: theme.red, fontWeight: '900' },
  pressed: { opacity: 0.78 },
})
