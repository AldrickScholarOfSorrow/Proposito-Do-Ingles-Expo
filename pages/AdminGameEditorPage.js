import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../services/supabase'
import { theme } from '../visual/theme'

const categories = ['English A1', 'English B1', 'English C1']
const optionCount = 4

const gameConfig = {
  quiz: { table: 'quiz_questions', title: 'Múltipla escolha', primaryField: 'question' },
  drag: { table: 'drag_questions', title: 'Monte a frase', primaryField: 'sentence' },
  hangman: { table: 'hangman_words', title: 'Forca', primaryField: 'word' },
}

export function AdminGameEditorPage({ gameType, onBack }) {
  const game = gameConfig[gameType]
  const [category, setCategory] = useState(categories[0])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(Array(optionCount).fill(''))
  const [correctOptionIndex, setCorrectOptionIndex] = useState(null)
  const [sentence, setSentence] = useState('')
  const [word, setWord] = useState('')
  const [hint, setHint] = useState('')
  const [tip, setTip] = useState('')

  const loadItems = async () => {
    setLoading(true)
    setLoadError('')
    const { data, error } = await supabase
      .from(game.table)
      .select('*')
      .eq('category', category)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) {
      setItems([])
      setLoadError(error.message)
    } else {
      setItems(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadItems()
  }, [gameType, category])

  const resetForm = () => {
    setEditingId(null)
    setQuestion('')
    setOptions(Array(optionCount).fill(''))
    setCorrectOptionIndex(null)
    setSentence('')
    setWord('')
    setHint('')
    setTip('')
  }

  const editItem = (item) => {
    const answerIndex = item.options?.indexOf(item.answer) ?? -1
    setEditingId(item.id)
    setCategory(item.category)
    setQuestion(item.question || '')
    setOptions(item.options || Array(optionCount).fill(''))
    setCorrectOptionIndex(answerIndex >= 0 ? answerIndex : null)
    setSentence(item.sentence || '')
    setWord(item.word || '')
    setHint(item.hint || '')
    setTip(item.tip || '')
  }

  const saveItem = async () => {
    let fields = {}

    if (gameType === 'quiz') {
      const cleanOptions = options.map((value) => value.trim())
      if (!question.trim() || cleanOptions.some((value) => !value)) {
        Alert.alert('Campos faltando', 'Preencha a pergunta e as quatro alternativas.')
        return
      }
      if (correctOptionIndex === null || !cleanOptions[correctOptionIndex]) {
        Alert.alert('Resposta correta', 'Selecione qual alternativa é a resposta correta.')
        return
      }
      fields = {
        question: question.trim(),
        options: cleanOptions,
        answer: cleanOptions[correctOptionIndex],
        tip: tip.trim() || null,
      }
    } else if (gameType === 'drag') {
      if (!sentence.trim()) {
        Alert.alert('Frase obrigatória', 'Escreva a frase correta.')
        return
      }
      fields = { sentence: sentence.trim(), tip: tip.trim() || null }
    } else {
      if (!word.trim() || !hint.trim()) {
        Alert.alert('Campos faltando', 'Preencha a palavra e a pista.')
        return
      }
      fields = { word: word.trim().toUpperCase(), hint: hint.trim() }
    }

    const sortOrder = editingId
      ? items.find((item) => item.id === editingId)?.sort_order || 0
      : items.reduce((largest, item) => Math.max(largest, item.sort_order || 0), 0) + 1
    const record = { ...fields, category, sort_order: sortOrder }

    setSaving(true)
    const result = editingId
      ? await supabase.from(game.table).update(record).eq('id', editingId)
      : await supabase.from(game.table).insert(record)
    setSaving(false)

    if (result.error) {
      Alert.alert('Não foi possível salvar', result.error.message)
      return
    }

    resetForm()
    await loadItems()
  }

  const deleteItem = (item) => {
    const title = item[game.primaryField]
    Alert.alert('Remover este item?', title, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from(game.table).delete().eq('id', item.id)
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

  if (!game) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Jogo não encontrado</Text>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.backButtonText}>Voltar à lista de jogos</Text></Pressable>
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onBack}><Text style={styles.back}>‹ Voltar aos jogos</Text></Pressable>
      <Text style={styles.eyebrow}>EDIÇÃO DE JOGOS</Text>
      <Text style={styles.title}>{game.title}</Text>

      <Text style={styles.sectionLabel}>Nível</Text>
      <View style={styles.categories}>
        {categories.map((value) => (
          <Pressable
            key={value}
            onPress={() => {
              setCategory(value)
              setItems([])
              setLoading(true)
              setLoadError('')
              resetForm()
            }}
            style={[styles.categoryButton, category === value && styles.categorySelected]}
          >
            <Text style={[styles.categoryText, category === value && styles.categoryTextSelected]}>{value}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.form}>
        <Text style={styles.formTitle}>{editingId ? 'Editar item' : 'Adicionar novo item'}</Text>

        {gameType === 'quiz' ? (
          <>
            <Text style={styles.label}>Pergunta</Text>
            <TextInput value={question} onChangeText={setQuestion} placeholder="Digite a pergunta" style={styles.input} multiline />
            <Text style={styles.label}>Alternativas</Text>
            {options.map((value, index) => (
              <TextInput
                key={index}
                value={value}
                onChangeText={(text) => setOptions((current) => current.map((option, optionIndex) => optionIndex === index ? text : option))}
                placeholder={`Alternativa ${index + 1}`}
                style={styles.input}
              />
            ))}
            <Text style={styles.label}>Toque na alternativa correta</Text>
            <View style={styles.answerOptions}>
              {options.map((value, index) => (
                <Pressable
                  key={index}
                  disabled={!value.trim()}
                  onPress={() => setCorrectOptionIndex(index)}
                  style={[styles.answerOption, correctOptionIndex === index && styles.answerOptionSelected, !value.trim() && styles.answerOptionDisabled]}
                >
                  <Text style={[styles.answerOptionText, correctOptionIndex === index && styles.answerOptionTextSelected]}>
                    {value.trim() || `Alternativa ${index + 1}`}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Dica (opcional)</Text>
            <TextInput value={tip} onChangeText={setTip} placeholder="Escreva uma dica para o aluno" style={styles.input} multiline />
          </>
        ) : null}

        {gameType === 'drag' ? (
          <>
            <Text style={styles.label}>Frase correta</Text>
            <TextInput value={sentence} onChangeText={setSentence} placeholder="Digite a frase em inglês" style={styles.input} multiline />
            <Text style={styles.label}>Dica (opcional)</Text>
            <TextInput value={tip} onChangeText={setTip} placeholder="Escreva uma dica para o aluno" style={styles.input} multiline />
          </>
        ) : null}

        {gameType === 'hangman' ? (
          <>
            <Text style={styles.label}>Palavra</Text>
            <TextInput value={word} onChangeText={setWord} placeholder="Digite a palavra em inglês" autoCapitalize="characters" style={styles.input} />
            <Text style={styles.label}>Pista</Text>
            <TextInput value={hint} onChangeText={setHint} placeholder="Escreva uma pista em português" style={styles.input} multiline />
          </>
        ) : null}

        <View style={styles.formActions}>
          <Pressable disabled={saving} onPress={saveItem} style={[styles.saveButton, saving && styles.disabled]}>
            {saving ? <ActivityIndicator color={theme.white} /> : <Text style={styles.saveButtonText}>{editingId ? 'Salvar alterações' : 'Adicionar ao jogo'}</Text>}
          </Pressable>
          {editingId ? <Pressable disabled={saving} onPress={resetForm} style={styles.cancelButton}><Text style={styles.cancelButtonText}>Cancelar edição</Text></Pressable> : null}
        </View>
      </View>

      <Text style={styles.sectionLabel}>Itens em {category}</Text>
      {loading ? <ActivityIndicator color={theme.navy} style={styles.loader} /> : null}
      {!loading && loadError ? (
        <View style={styles.messageCard}>
          <Text style={styles.errorTitle}>Não foi possível carregar os itens</Text>
          <Text style={styles.messageText}>{loadError}</Text>
          <Pressable onPress={loadItems} style={styles.retryButton}><Text style={styles.retryText}>Tentar novamente</Text></Pressable>
        </View>
      ) : null}
      {!loading && !loadError && items.length === 0 ? (
        <View style={styles.messageCard}><Text style={styles.messageText}>Ainda não há itens neste nível. Use o formulário acima para adicionar o primeiro.</Text></View>
      ) : null}
      {!loadError ? items.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <View style={styles.itemCopy}>
            <Text style={styles.itemTitle}>{item[game.primaryField]}</Text>
            {gameType === 'quiz' ? <Text style={styles.itemDetail}>Resposta: {item.answer}</Text> : null}
            {gameType === 'drag' && item.tip ? <Text style={styles.itemDetail}>{item.tip}</Text> : null}
            {gameType === 'hangman' ? <Text style={styles.itemDetail}>{item.hint}</Text> : null}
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
  sectionLabel: { marginTop: 10, marginBottom: 9, color: theme.navy, fontSize: 14, fontWeight: '900' },
  categories: { flexDirection: 'row', gap: 7 },
  categoryButton: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.line, borderRadius: 7, backgroundColor: theme.white },
  categorySelected: { borderColor: theme.navy, backgroundColor: '#EAF0F8' },
  categoryText: { color: theme.muted, fontSize: 12, fontWeight: '800' },
  categoryTextSelected: { color: theme.navy },
  form: { marginTop: 16, marginBottom: 14, padding: 16, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  formTitle: { color: theme.ink, fontSize: 17, fontWeight: '900' },
  label: { marginTop: 12, marginBottom: 7, color: theme.navy, fontSize: 13, fontWeight: '800' },
  input: { minHeight: 46, marginBottom: 7, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#CAD7E9', borderRadius: 7, color: theme.ink, backgroundColor: '#F5F8FF' },
  answerOptions: { gap: 7 },
  answerOption: { minHeight: 42, paddingHorizontal: 12, justifyContent: 'center', borderWidth: 1, borderColor: theme.line, borderRadius: 7, backgroundColor: theme.white },
  answerOptionSelected: { borderColor: theme.navy, backgroundColor: '#EAF0F8' },
  answerOptionDisabled: { opacity: 0.55 },
  answerOptionText: { color: theme.ink, fontSize: 13 },
  answerOptionTextSelected: { color: theme.navy, fontWeight: '900' },
  formActions: { gap: 8 },
  saveButton: { minHeight: 48, marginTop: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  saveButtonText: { color: theme.white, fontWeight: '900' },
  cancelButton: { minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  cancelButtonText: { color: theme.muted, fontWeight: '800' },
  disabled: { opacity: 0.65 },
  loader: { marginVertical: 18 },
  messageCard: { marginTop: 8, padding: 16, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  messageText: { color: theme.muted, fontSize: 13, lineHeight: 19 },
  errorTitle: { color: theme.ink, fontSize: 16, fontWeight: '900' },
  retryButton: { minHeight: 42, marginTop: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: theme.navy },
  retryText: { color: theme.white, fontWeight: '900' },
  itemCard: { marginTop: 8, padding: 14, borderWidth: 1, borderColor: theme.line, borderRadius: 8, backgroundColor: theme.white },
  itemCopy: { gap: 5 },
  itemTitle: { color: theme.ink, fontSize: 14, fontWeight: '800' },
  itemDetail: { color: theme.muted, fontSize: 12, lineHeight: 17 },
  itemActions: { marginTop: 10, flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  editButton: { paddingHorizontal: 12, paddingVertical: 8 },
  editText: { color: theme.navy, fontWeight: '900' },
  deleteButton: { paddingHorizontal: 12, paddingVertical: 8 },
  deleteText: { color: theme.red, fontWeight: '900' },
  backButton: { marginTop: 18, padding: 12, borderRadius: 7, backgroundColor: theme.navy },
  backButtonText: { color: theme.white, fontWeight: '900' },
})
