import { useEffect, useState } from 'react'
import {
  Users, Trophy, Crown, User, Mic, Search, Shield, Moon, Star,
  LoaderCircle, LogIn, AlertCircle
} from 'lucide-react'

const API_URL = 'https://mafia-kg-api.timon19991404.workers.dev'

type TelegramUser = {
  id: number
  username?: string
  first_name?: string
  last_name?: string
  language_code?: string
  photo_url?: string
}

type TelegramWebApp = {
  initData: string
  ready: () => void
  expand: () => void
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  initDataUnsafe?: { user?: TelegramUser }
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp }
  }
}

type Profile = {
  telegram_id: number
  username: string | null
  display_name: string
  language: string | null
}

export default function App() {
  const [language, setLanguage] = useState<'KY' | 'RU'>('KY')
  const [tab, setTab] = useState('home')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [searching, setSearching] = useState(false)

  const t = language === 'KY'
    ? {
        play: 'Оюнга кирүү', online: 'Азыр онлайн', players: 'оюнчу', games: 'Оюндар',
        rating: 'Рейтинг', profile: 'Профиль', vip: 'VIP мүмкүнчүлүктөр',
        find: '12 оюнчуну издөө', description: 'Кыргызстандын онлайн мафия дүйнөсүнө кошул!',
        rules: 'Оюндун эрежелери', voice: 'Үн менен оюн', free: 'Акысыз оюн',
        login: 'Telegram аркылуу кириңиз', loading: 'Текшерилүүдө...',
        authFail: 'Telegram авторизациясы ишке ашкан жок.', retry: 'Кайра текшерүү',
        waiting: 'Матчмейкинг кийинки этапта кошулат.', back: 'Артка',
        signed: 'Telegram аркылуу кирдиңиз'
      }
    : {
        play: 'Начать игру', online: 'Сейчас онлайн', players: 'игроков', games: 'Игры',
        rating: 'Рейтинг', profile: 'Профиль', vip: 'VIP возможности',
        find: 'Найти 12 игроков', description: 'Присоединяйся к онлайн-мафии Кыргызстана!',
        rules: 'Правила игры', voice: 'Голосовая игра', free: 'Бесплатная игра',
        login: 'Войдите через Telegram', loading: 'Проверка...',
        authFail: 'Не удалось выполнить авторизацию Telegram.', retry: 'Повторить проверку',
        waiting: 'Матчмейкинг будет добавлен на следующем этапе.', back: 'Назад',
        signed: 'Вы вошли через Telegram'
      }

  const telegramLogin = async () => {
    setAuthLoading(true)
    setAuthError('')
    try {
      const webApp = window.Telegram?.WebApp
      if (!webApp?.initData) {
        setAuthError(language === 'KY'
          ? 'Telegram ичинен @MafiaKG_PlayBot ботун ачып, «Играть» баскычын басыңыз.'
          : 'Откройте @MafiaKG_PlayBot внутри Telegram и нажмите «Играть».')
        return
      }
      webApp.ready()
      webApp.expand()
      webApp.setHeaderColor?.('#090909')
      webApp.setBackgroundColor?.('#090909')

      const response = await fetch(`${API_URL}/api/auth/telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: webApp.initData })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.profile) {
        throw new Error(data.error || `HTTP ${response.status}`)
      }
      setProfile(data.profile as Profile)
      if (data.profile.language === 'ru') setLanguage('RU')
      else if (data.profile.language === 'ky') setLanguage('KY')
    } catch (error) {
      console.error('Telegram login error:', error)
      setAuthError(language === 'KY' ? 'Авторизация болбой калды. Worker жана Supabase жөндөөлөрүн текшериңиз.' : 'Авторизация не прошла. Проверьте настройки Worker и Supabase.')
    } finally {
      setAuthLoading(false)
    }
  }

  useEffect(() => {
    void telegramLogin()
    // Login once when the Mini App opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startSearch = () => {
    setTab('matchmaking')
    setSearching(true)
    window.setTimeout(() => setSearching(false), 700)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">♠</span>
          <div><h1>MAFIA<span>.KG</span></h1><small>THE GAME OF TRUST</small></div>
        </div>
        <button className="language" onClick={() => setLanguage(language === 'KY' ? 'RU' : 'KY')}>{language}</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-glow" />
          <div className="hero-content">
            <div className="live"><span /> {profile ? t.signed : t.online}: <b>{profile ? '✓' : '—'}</b></div>
            <div className="main-symbol">♠</div>
            <p className="eyebrow">WELCOME TO THE CITY</p>
            <h2>MAFIA<span>.KG</span></h2>
            <p className="description">{t.description}</p>

            {authLoading ? (
              <div className="auth-status"><LoaderCircle className="spin" size={18} /> {t.loading}</div>
            ) : profile ? (
              <div className="auth-status success"><Shield size={18} /> {profile.display_name}</div>
            ) : (
              <div className="auth-status error"><AlertCircle size={18} /> {authError || t.authFail}</div>
            )}

            {!authLoading && !profile && (
              <button className="play-button" onClick={() => void telegramLogin()}><LogIn size={19} /> {t.retry}</button>
            )}

            <div className="stats">
              <div><Users /><strong>12</strong><small>{t.players}</small></div>
              <div><Trophy /><strong>12</strong><small>{t.games}</small></div>
              <div><Mic /><strong>LIVE</strong><small>{t.voice}</small></div>
            </div>

            <button className="play-button" onClick={startSearch} disabled={!profile}>
              <Search size={20} />{t.play}
            </button>
            <p className="free-label">✦ {t.free} ✦</p>
          </div>
        </section>

        {tab === 'matchmaking' && (
          <section className="match-card">
            <div className="match-icon"><Users /></div>
            <h3>{t.find}</h3>
            <p>{searching ? (language === 'KY' ? 'Даярдалып жатат...' : 'Подготовка...') : t.waiting}</p>
            <div className="player-slots">{Array.from({ length: 12 }).map((_, i) => <div key={i}>{i + 1}</div>)}</div>
            <button className="cancel-button" onClick={() => setTab('home')}>{t.back}</button>
          </section>
        )}

        {tab === 'profile' && (
          <section className="match-card">
            <div className="match-icon"><User /></div>
            <h3>{t.profile}</h3>
            <p>{profile ? profile.display_name : t.login}</p>
            {profile?.username && <p>@{profile.username}</p>}
            {profile && <p>ID: {profile.telegram_id}</p>}
          </section>
        )}

        {tab === 'rating' && (
          <section className="match-card"><div className="match-icon"><Trophy /></div><h3>{t.rating}</h3><p>{language === 'KY' ? 'Оюнчулардын рейтинги кийинки этапта кошулат.' : 'Рейтинг игроков появится на следующем этапе.'}</p></section>
        )}

        <section className="features">
          <h3>{language === 'KY' ? 'Оюн дүйнөсү' : 'Игровой мир'}</h3>
          <div className="feature-grid">
            <div className="feature-card"><div className="feature-icon"><Shield /></div><b>{t.rules}</b><small>12 {t.players}</small></div>
            <div className="feature-card"><div className="feature-icon"><Mic /></div><b>{t.voice}</b><small>Live voice chat</small></div>
            <div className="feature-card"><div className="feature-icon"><Trophy /></div><b>{t.rating}</b><small>Top players</small></div>
            <div className="feature-card"><div className="feature-icon gold"><Crown /></div><b>{t.vip}</b><small>Premium club</small></div>
          </div>
        </section>

        <section className="vip-banner">
          <div><span>♛ PREMIUM CLUB</span><h3>MAFIA VIP</h3><p>{language === 'KY' ? 'Өзгөчө мүмкүнчүлүктөр дүйнөсү' : 'Мир эксклюзивных возможностей'}</p></div>
          <Star className="vip-star" />
        </section>
      </main>

      <nav className="bottom-nav">
        <button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><Moon /><small>{language === 'KY' ? 'Башкы' : 'Главная'}</small></button>
        <button className={tab === 'matchmaking' ? 'active' : ''} onClick={() => setTab('matchmaking')}><Users /><small>{t.games}</small></button>
        <button className={tab === 'rating' ? 'active' : ''} onClick={() => setTab('rating')}><Trophy /><small>{t.rating}</small></button>
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><User /><small>{t.profile}</small></button>
      </nav>
    </div>
  )
}
