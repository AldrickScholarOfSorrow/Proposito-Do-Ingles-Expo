import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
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

const contentTypes = {
  video: { title: 'Editar mídias', itemLabel: 'vídeo' },
  livro: { title: 'Editar livros', itemLabel: 'livro' },
}

export function AdminContentEditorPage({ contentType, onBack }) {
  const typeInfo = contentTypes[contentType]
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')

  const loadItems = async () => {
    setLoading(true)
    setLoadError('')
    const { data, error } = await supabase
      .from('conteudos')
      .select('*')
      .eq('tipo', contentType)
      .order('titulo')

    if (error) {
      setItems([])
      setLoadError(error.message)
    } else {
      setItems(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    if (typeInfo) loadItems()
  }, [contentType])

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setYoutubeUrl('')
  }

  const editItem = (item) => {
    setEditingId(item.id)
    setTitle(item.titulo)
    setYoutubeUrl(item.youtube_id ? `https://www.youtube.com/watch?v=${item.youtube_id}` : '')
  }

  const saveItem = async () => {
    if (!title.trim()) {
      Alert.alert('Título obrigatório', `Informe o título do ${typeInfo.itemLabel}.`)
      return
    }

    const youtubeId = contentType === 'video' ? getYouTubeVideoId(youtubeUrl) : null
    if (contentType === 'video' && !youtubeId) {
      Alert.alert('Link do YouTube inválido', 'Cole o link completo de um vídeo do YouTube.')
      return
    }

    const record = {
      titulo: title.trim(),
      tipo: contentType,
      youtube_id: youtubeId,
    }

    setSaving(true)
    const result = editingId
      ? await supabase.from('conteudos').update(record).eq('id', editingId)
      : await supabase.from('conteudos').insert(record)
    setSaving(false)

    if (result.error) {
      Alert.alert('Não foi possível salvar', result.error.message)
      return
    }

    resetForm()
    await loadItems()
  }

  const deleteItem = (item) => {
    Alert.alert('Remover este conteúdo?', item.titulo, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('conteudos').delete().eq('id', item.id)
          if (error) {
            Alert.alert('Não foi possível remover', error.message)
            return
          }
          if (editingId === item.id) resetForm()
          await loadItems()
        },
      },
    ])
  }

  if (!typeInfo) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Tipo de conteúdo não encontrado</Text>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.backButtonText}>Voltar à administração</Text></Pressable>
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onBack}><Text style={styles.back}>‹ Voltar à administração</Text></Pressable>
      <Text style={styles.eyebrow}>ÁREA DE ADMINISTRAÇÃO</Text>
      <Text style={styles.title}>{typeInfo.title}</Text>

      <View style={styles.form}>
        <Text style={styles.formTitle}>{editingId ? 'Editar item' : `Adicionar ${typeInfo.itemLabel}`}</Text>
        <Text style={styles.label}>Título</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder={`Título do ${typeInfo.itemLabel}`} style={styles.input} />

        {contentType === 'video' ? (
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
            <Text style={styles.helper}>Copie o link do YouTube e cole neste campo.</Text>
          </>
        ) : null}

        <Pressable disabled={saving} onPress={saveItem} style={[styles.saveButton, saving && styles.disabled]}>
          {saving ? <ActivityIndicator color={theme.white} /> : <Text style={styles.saveButtonText}>{editingId ? 'Salvar alterações' : 'Adicionar'}</Text>}
        </Pressable>
        {editingId ? <Pressable disabled={saving} onPress={resetForm} style={styles.cancelButton}><Text style={styles.cancelText}>Cancelar edição</Text></Pressable> : null}
      </View>

      <Text style={styles.sectionTitle}>{contentType === 'video' ? 'Mídias cadastradas' : 'Livros cadastrados'}</Text>
      {loading ? <ActivityIndicator color={theme.navy} style={styles.loader} /> : null}
      {!loading && loadError ? (
        <View style={styles.messageCard}>
          <Text style={styles.errorTitle}>Não foi possível carregar</Text>
          <Text style={styles.messageText}>{loadError}</Text>
          <Pressable onPress={loadItems} style={styles.retryButton}><Text style={styles.retryText}>Tentar novamente</Text></Pressable>
        </View>
      ) : null}
      {!loading && !loadError && items.length === 0 ? (
        <View style={styles.messageCard}><Text style={styles.messageText}>Ainda não há {contentType === 'video' ? 'mídias' : 'livros'} cadastrados.</Text></View>
      ) : null}
      {!loadError ? items.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <View style={styles.itemText}>
            <Text style={styles.itemTitle}>{item.titulo}</Text>
            {contentType === 'video' ? <Text style={styles.itemDetail}>Vídeo do YouTube</Text> : <Text style={styles.itemDetail}>Material de leitura</Text>}
          </View>
          <View style={styles.itemActions}>
            <Pressable onPress={() => editItem(item)} style={styles.editButton}><Text style={styles.editText}>Editar</Text></Pressable>
            <Pressable onPress={() => deleteItem(item)} style={styles.deleteButton}><Text style={styles.deleteText}>Remover</Text></Pressable>
          </View>
        </View>
      )) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  back: { marginBottom: 18, color: theme.navy, fontSize: 16, fontWeight: '800' },
  eyebrow: { color: theme.red, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 8, marginBottom: 16, color: theme.ink, fontFamily: 'serif', fontSize: 30 },
  form: { marginBottom: 20, padding: 16, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  formTitle: { color: theme.ink, fontSize: 17, fontWeight: '900' },
  label: { marginTop: 12, marginBottom: 7, color: theme.navy, fontSize: 13, fontWeight: '800' },
  input: { minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, color: theme.ink, backgroundColor: '#F5F8FF' },
  helper: { marginTop: 6, color: theme.muted, fontSize: 12, lineHeight: 17 },
  saveButton: { minHeight: 48, marginTop: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  saveButtonText: { color: theme.white, fontWeight: '900' },
  disabled: { opacity: 0.65 },
  cancelButton: { minHeight: 42, marginTop: 4, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: theme.muted, fontWeight: '800' },
  sectionTitle: { marginBottom: 6, color: theme.navy, fontSize: 15, fontWeight: '900' },
  loader: { marginVertical: 18 },
  messageCard: { marginTop: 8, padding: 16, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  messageText: { color: theme.muted, fontSize: 13, lineHeight: 19 },
  errorTitle: { color: theme.ink, fontSize: 16, fontWeight: '900' },
  retryButton: { minHeight: 42, marginTop: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  retryText: { color: theme.white, fontWeight: '900' },
  itemCard: { marginTop: 8, padding: 14, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  itemText: { gap: 5 },
  itemTitle: { color: theme.ink, fontSize: 14, fontWeight: '800' },
  itemDetail: { color: theme.muted, fontSize: 12 },
  itemActions: { marginTop: 10, flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  editButton: { paddingHorizontal: 12, paddingVertical: 8 },
  editText: { color: theme.navy, fontWeight: '900' },
  deleteButton: { paddingHorizontal: 12, paddingVertical: 8 },
  deleteText: { color: theme.red, fontWeight: '900' },
  backButton: { marginTop: 18, padding: 12, borderRadius: 7, backgroundColor: theme.navy },
  backButtonText: { color: theme.white, fontWeight: '900' },
})
