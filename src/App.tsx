
import { useEffect, useState } from 'react'
import {
  Users,
  Trophy,
  Crown,
  User,
  Mic,
  Search,
  Shield,
  Moon,
  Star,
  Loader2,
  LogIn
} from 'lucide-react'

const API_URL = 'https://mafia-kg-api.timon19991404.workers.dev'

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string
        initDataUnsafe: {
          user?: {
            id: number
            first_name?: string
            last_name?: string
            username?: string
            photo_url?: string
          }
        }
        ready: () => void
        expand: () => void
      }
    }
  }
}

type Profile = {
  telegram_id: number
  username: string | null
  display_name: string
  language: string
}

export default function App() {
  const [language, setLanguage] = useState<'KY' | 'RU'>('KY')
  const [tab, setTab] = useState('home')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const t = language === 'KY'
    ? {
        play: 'Оюнга кирүү',
        online: 'Азыр онлайн',
        players: 'оюнчу',
        games: 'Оюндар',
        rating: 'Рейтинг',
        profile: 'Профиль',
        vip: 'VIP мүмкүнчүлүктөр',
        find: '12 оюнчуну издөө',
        description: 'Кыргызстандын онлайн мафия дүйнөсүнө кошул!',
        rules: 'Оюндун эрежелери',
        voice: 'Үн менен оюн',
        free: 'Акысыз оюн',
        loading: 'Катталууда...',
        login: 'Telegram аркылуу кирүү',
        noTelegram: 'Оюнга Telegram аркылуу кириңиз.',
        retry: 'Кайра аракет кылуу',
        cancel: 'Артка',
        waiting: 'Оюнчулар чогултулууда...',
        account: 'Сиздин профилиңиз'
      }
    : {
        play: 'Начать игру',
        online: 'Сейчас онлайн',
        players: 'игроков',
        games: 'Игры',
        rating: 'Рейтинг',
        profile: 'Профиль',
        vip: 'VIP возможности',
        find: 'Найти 12 игроков',
        description: 'Присоединяйся к онлайн-мафии Кыргызстана!',
        rules: 'Правила игры',
        voice: 'Голосовая игра',
        free: 'Бесплатная игра',
        loading: 'Регистрация...',
        login: 'Войти через Telegram',
        noTelegram: 'Войдите в игру через Telegram.',
        retry: 'Повторить',
        cancel: 'Назад',
        waiting: 'Ищем игроков...',
        account: 'Ваш профиль'
      }

  async function telegramLogin() {
    setError('')
    setLoading(true)

    try {
      const initData = window.Telegram?.WebApp?.initData

      if (!initData) {
        throw new Error(t.noTelegram)
      }

      const response = await fetch(`${API_URL}/api/auth/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ initData })
      })

      const result = await response.json()

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'Login failed')
      }

      setProfile(result.profile)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Authentication failed'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const telegram = window.Telegram?.WebApp

    if (telegram) {
      telegram.ready()
      telegram.expand()
    }

    telegramLogin()
  }, [])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">♠</span>
          <div>
            <h1>MAFIA<span>.KG</span></h1>
            <small>THE GAME OF TRUST</small>
          </div>
        </div>

        <button
          className="language"
          onClick={() => setLanguage(language === 'KY' ? 'RU' : 'KY')}
        >
          {language}
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-glow" />

          <div className="hero-content">
            <div className="live">
              <span /> {t.online}: <b>128</b>
            </div>

            <div className="main-symbol">♠</div>

            <p className="eyebrow">WELCOME TO THE CITY</p>
            <h2>MAFIA<span>.KG</span></h2>
            <p className="description">{t.description}</p>

            <div className="stats">
              <div>
                <Users />
                <strong>128</strong>
                <small>{t.players}</small>
              </div>
              <div>
                <Trophy />
                <strong>1,240</strong>
                <small>{t.games}</small>
              </div>
              <div>
                <Mic />
                <strong>LIVE</strong>
                <small>{t.voice}</small>
              </div>
            </div>

            {loading ? (
              <button className="play-button" disabled>
                <Loader2 className="spin" size={20} />
                {t.loading}
              </button>
            ) : profile ? (
              <button
                className="play-button"
                onClick={() => setTab('matchmaking')}
              >
                <Search size={20} />
                {t.play}
              </button>
            ) : (
              <button
                className="play-button"
                onClick={telegramLogin}
              >
                <LogIn size={20} />
                {t.retry}
              </button>
            )}

            {profile && (
              <div className="login-status">
                <span className="status-dot" />
                {profile.display_name}
              </div>
            )}

            {error && (
              <p className="auth-error">{error}</p>
            )}

            <p className="free-label">✦ {t.free} ✦</p>
          </div>
        </section>

        {tab === 'matchmaking' && (
          <section className="match-card">
            <div className="match-icon"><Users /></div>
            <h3>{t.find}</h3>
            <p>{t.waiting}</p>

            <div className="player-slots">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            <button
              className="cancel-button"
              onClick={() => setTab('home')}
            >
              {t.cancel}
            </button>
          </section>
        )}

        {tab === 'profile' && (
          <section className="match-card">
            <div className="match-icon"><User /></div>
            <h3>{t.account}</h3>

            {profile ? (
              <>
                <p>{profile.display_name}</p>
                <p>
                  {profile.username
                    ? `@${profile.username}`
                    : `ID: ${profile.telegram_id}`}
                </p>
              </>
            ) : (
              <p>{error || t.noTelegram}</p>
            )}
          </section>
        )}

        {tab === 'rating' && (
          <section className="match-card">
            <div className="match-icon"><Trophy /></div>
            <h3>{t.rating}</h3>
            <p>{language === 'KY'
              ? 'Рейтинг азырынча даярдалууда.'
              : 'Рейтинг пока готовится.'}</p>
          </section>
        )}

        <section className="features">
          <h3>{language === 'KY' ? 'Оюн дүйнөсү' : 'Игровой мир'}</h3>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon"><Shield /></div>
              <b>{t.rules}</b>
              <small>12 {t.players}</small>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Mic /></div>
              <b>{t.voice}</b>
              <small>Live voice chat</small>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Trophy /></div>
              <b>{t.rating}</b>
              <small>Top players</small>
            </div>

            <div className="feature-card">
              <div className="feature-icon gold"><Crown /></div>
              <b>{t.vip}</b>
              <small>Premium club</small>
            </div>
          </div>
        </section>

        <section className="vip-banner">
          <div>
            <span>♛ PREMIUM CLUB</span>
            <h3>MAFIA VIP</h3>
            <p>
              {language === 'KY'
                ? 'Өзгөчө мүмкүнчүлүктөр дүйнөсү'
                : 'Мир эксклюзивных возможностей'}
            </p>
          </div>
          <Star className="vip-star" />
        </section>
      </main>

      <nav className="bottom-nav">
        <button
          className={tab === 'home' ? 'active' : ''}
          onClick={() => setTab('home')}
        >
          <Moon />
          <small>{language === 'KY' ? 'Башкы' : 'Главная'}</small>
        </button>

        <button
          className={tab === 'matchmaking' ? 'active' : ''}
          onClick={() => setTab('matchmaking')}
        >
          <Users />
          <small>{t.games}</small>
        </button>

        <button
          className={tab === 'rating' ? 'active' : ''}
          onClick={() => setTab('rating')}
        >
          <Trophy />
          <small>{t.rating}</small>
        </button>

        <button
          className={tab === 'profile' ? 'active' : ''}
          onClick={() => setTab('profile')}
        >
          <User />
          <small>{t.profile}</small>
        </button>
      </nav>
    </div>
  )
}
