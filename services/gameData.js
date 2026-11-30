import { supabase } from './supabase'

async function fetchRows(table, columns) {
  const { data, error } = await supabase
    .from(table)
    .select(columns)
    .order('category', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(`Não foi possível carregar os dados de ${table} no Supabase: ${error.message}`)
  }

  return data || []
}

function groupByCategory(rows, collectionKey, mapItem) {
  const categories = new Map()

  rows.forEach((row) => {
    if (!categories.has(row.category)) {
      categories.set(row.category, { category: row.category, [collectionKey]: [] })
    }

    categories.get(row.category)[collectionKey].push(mapItem(row))
  })

  return Array.from(categories.values())
}

async function getQuestions() {
  const rows = await fetchRows(
    'quiz_questions',
    'category, sort_order, created_at, question, options, answer, tip',
  )

  return groupByCategory(rows, 'questions', (row) => ({
    question: row.question,
    options: row.options,
    answer: row.answer,
    tip: row.tip,
  }))
}

async function getDragQuestions() {
  const rows = await fetchRows(
    'drag_questions',
    'category, sort_order, created_at, sentence, tip',
  )

  return groupByCategory(rows, 'questions', (row) => ({
    sentence: row.sentence,
    tip: row.tip,
  }))
}

async function getHangmanWords() {
  const rows = await fetchRows(
    'hangman_words',
    'category, sort_order, created_at, word, hint',
  )

  return groupByCategory(rows, 'words', (row) => ({
    word: row.word,
    hint: row.hint,
  }))
}

export const gameDataService = {
  getQuestions,
  getDragQuestions,
  getHangmanWords,
}

export async function testAllGameData() {
  const [quiz, drag, hangman] = await Promise.all([
    getQuestions(),
    getDragQuestions(),
    getHangmanWords(),
  ])

  return { quiz, drag, hangman }
}
