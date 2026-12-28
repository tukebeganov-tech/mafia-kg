import { useState } from 'react'
import {
  Users,
  Trophy,
  Crown,
  User,
  Mic,
  Search,
  Shield,
  Moon,
  Star
} from 'lucide-react'

export default function App() {
  const [language, setLanguage] = useState<'KY' | 'RU'>('KY')
  const [tab, setTab] = useState('home')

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
        free: 'Акысыз оюн'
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
        free: 'Бесплатная игра'
      }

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

            <button
              className="play-button"
              onClick={() => setTab('matchmaking')}
            >
              <Search size={20} />
              {t.play}
            </button>

            <p className="free-label">✦ {t.free} ✦</p>
          </div>
        </section>

        {tab === 'matchmaking' && (
          <section className="match-card">
            <div className="match-icon"><Users /></div>
            <h3>{t.find}</h3>
            <p>
              {language === 'KY'
                ? 'Система сага автоматтык түрдө оюнчуларды табат.'
                : 'Система автоматически подберёт игроков.'}
            </p>
            <div className="player-slots">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <button
              className="cancel-button"
              onClick={() => setTab('home')}
            >
              {language === 'KY' ? 'Артка' : 'Назад'}
            </button>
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

        <button onClick={() => setTab('matchmaking')}>
          <Users />
          <small>{t.games}</small>
        </button>

        <button onClick={() => setTab('rating')}>
          <Trophy />
          <small>{t.rating}</small>
        </button>

        <button onClick={() => setTab('profile')}>
          <User />
          <small>{t.profile}</small>
        </button>
      </nav>
    </div>
  )
}
