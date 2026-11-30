import { useEffect, useState } from 'react'
import { SafeAreaView, StatusBar, StyleSheet, View } from 'react-native'
import { AppHeader } from './visual/AppHeader'
import { HomePage } from './pages/HomePage'
import { GameSelectionPage } from './pages/GameSelectionPage'
import { QuizGamePage } from './pages/QuizGamePage'
import { DragGamePage } from './pages/DragGamePage'
import { HangmanGamePage } from './pages/HangmanGamePage'
import { ConteudoPage } from './pages/ConteudoPage'
import { MidiasPage } from './pages/MidiasPage'
import { LivrosPage } from './pages/LivrosPage'
import { SobrePage } from './pages/SobrePage'
import { LoginPage } from './pages/LoginPage'
import { AdminReauthPage } from './pages/AdminReauthPage'
import { AdminConteudosPage } from './pages/AdminConteudosPage'
import { AdminGamesPage } from './pages/AdminGamesPage'
import { AdminGameEditorPage } from './pages/AdminGameEditorPage'
import { AdminContentEditorPage } from './pages/AdminContentEditorPage'
import { supabase } from './services/supabase'
import { theme } from './visual/theme'

export default function App() {
  const [activePage, setActivePage] = useState('home')
  const [gameSelection, setGameSelection] = useState(null)
  const [session, setSession] = useState(null)
  const [adminAccessGranted, setAdminAccessGranted] = useState(false)
  const [selectedAdminGame, setSelectedAdminGame] = useState(null)
  const [selectedAdminContentType, setSelectedAdminContentType] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setAdminAccessGranted(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  const isAdmin = session?.user?.app_metadata?.role === 'admin'

  const navigate = (page) => {
    setGameSelection(null)
    const adminPages = ['admin', 'admin-auth', 'admin-games', 'admin-game-editor', 'admin-content-editor']
    if (page === 'admin-auth' || !adminPages.includes(page)) {
      setAdminAccessGranted(false)
    }
    if (!adminPages.includes(page)) {
      setSelectedAdminGame(null)
      setSelectedAdminContentType(null)
    }
    setActivePage(page)
  }

  const startGame = (modeId, category) => {
    setGameSelection({ modeId, category })
  }

  const renderPage = () => {
    if (gameSelection?.modeId === 'quiz') {
      return <QuizGamePage category={gameSelection.category} onBack={() => setGameSelection(null)} />
    }
    if (gameSelection?.modeId === 'drag') {
      return <DragGamePage category={gameSelection.category} onBack={() => setGameSelection(null)} />
    }
    if (gameSelection?.modeId === 'hangman') {
      return <HangmanGamePage category={gameSelection.category} onBack={() => setGameSelection(null)} />
    }
    if (activePage === 'jogos') {
      return <GameSelectionPage onStartGame={startGame} />
    }
    if (activePage === 'conteudo') return <ConteudoPage onNavigate={navigate} session={session} />
    if (activePage === 'midias') return <MidiasPage />
    if (activePage === 'livros') return <LivrosPage />
    if (activePage === 'sobre') return <SobrePage />
    if (activePage === 'login') return <LoginPage onNavigate={navigate} session={session} />
    if (activePage === 'admin-auth' && session && isAdmin) {
      return (
        <AdminReauthPage
          session={session}
          onCancel={() => navigate('login')}
          onVerified={() => {
            setAdminAccessGranted(true)
            navigate('admin')
          }}
        />
      )
    }
    if (activePage === 'admin' && isAdmin && adminAccessGranted) {
      return (
        <AdminConteudosPage
          onBack={() => navigate('home')}
          onEditGames={() => navigate('admin-games')}
          onEditContent={(contentType) => {
            setSelectedAdminContentType(contentType)
            navigate('admin-content-editor')
          }}
        />
      )
    }
    if (activePage === 'admin-content-editor' && isAdmin && adminAccessGranted && selectedAdminContentType) {
      return (
        <AdminContentEditorPage
          contentType={selectedAdminContentType}
          onBack={() => navigate('admin')}
        />
      )
    }
    if (activePage === 'admin-games' && isAdmin && adminAccessGranted) {
      return (
        <AdminGamesPage
          onBack={() => navigate('admin')}
          onSelectGame={(gameType) => {
            setSelectedAdminGame(gameType)
            navigate('admin-game-editor')
          }}
        />
      )
    }
    if (activePage === 'admin-game-editor' && isAdmin && adminAccessGranted && selectedAdminGame) {
      return (
        <AdminGameEditorPage
          gameType={selectedAdminGame}
          onBack={() => navigate('admin-games')}
        />
      )
    }
    if (activePage === 'admin' && isAdmin) {
      return (
        <AdminReauthPage
          session={session}
          onCancel={() => navigate('login')}
          onVerified={() => {
            setAdminAccessGranted(true)
            navigate('admin')
          }}
        />
      )
    }
    return <HomePage />
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <AppHeader activePage={activePage} onNavigate={navigate} session={session} isAdmin={isAdmin} />
      <View style={styles.page}>{renderPage()}</View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.cream },
  page: { flex: 1 },
})
