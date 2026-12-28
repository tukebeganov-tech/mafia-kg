import { useCallback, useEffect, useState } from 'react'
import {
  Users, Trophy, Crown, User, Mic, Search, Shield, Moon, Star,
  LoaderCircle, LogIn, AlertCircle, CheckCircle2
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

type LobbyPlayer = { telegram_id: number; seat_number: number; status: string; display_name: string; username: string | null; is_me: boolean }

type MyGame = {
  started: boolean
  session_id?: string
  phase?: string
  round_number?: number
  role?: 'don' | 'mafia' | 'commissioner' | 'doctor' | 'citizen'
  is_alive?: boolean
}

type GameState = {
  session_id: string; status: string; phase: 'night' | 'day'; round_number: number; winner: string | null;
  phase_deadline: string | null; last_result: string | null; role: 'don' | 'mafia' | 'commissioner' | 'doctor' | 'citizen'; is_alive: boolean;
  players: { telegram_id: number; display_name: string; is_alive: boolean; is_me: boolean }[];
  my_actions: { action_type: string; target_telegram_id: number }[];
  stats: { games_played: number; wins: number; losses: number; experience: number; level: number } | null;
}

type Room = {
  id: string
  status: string
  room_code: string | null
  current_players: number
  max_players: number
}

export default function App() {
  const [language, setLanguage] = useState<'KY' | 'RU'>('KY')
  const [tab, setTab] = useState('home')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [searching, setSearching] = useState(false)
  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState('')
  const [waiting, setWaiting] = useState(0)
  const [room, setRoom] = useState<Room | null>(null)
  const [seatNumber, setSeatNumber] = useState<number | null>(null)
  const [selectedMode, setSelectedMode] = useState<8 | 12>(12)
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>([])
  const [lobbyError, setLobbyError] = useState('')
  const [myGame, setMyGame] = useState<MyGame | null>(null)
  const [roleError, setRoleError] = useState('')
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [gameError, setGameError] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const [leaderboard, setLeaderboard] = useState<{telegram_id:number;display_name:string;wins:number;games_played:number;level:number;experience:number}[]>([])

  const t = language === 'KY'
    ? {
        play: 'Оюнга кирүү', online: 'Сиз Telegram аркылуу кирдиңиз', players: 'оюнчу', games: 'Оюндар',
        rating: 'Рейтинг', profile: 'Профиль', vip: 'VIP мүмкүнчүлүктөр',
        find: 'Оюн режимин тандаңыз', description: 'Кыргызстандын онлайн мафия дүйнөсүнө кошул!',
        rules: 'Оюндун эрежелери', voice: 'Үн чаты (кийин)', free: 'Акысыз оюн',
        login: 'Telegram аркылуу кириңиз', loading: 'Текшерилүүдө...',
        authFail: 'Telegram авторизациясы ишке ашкан жок.', retry: 'Кайра текшерүү',
        waitTitle: 'Оюнчулар изделүүдө', waitText: 'Тандалган сандагы оюнчу чогулганда бөлмө автоматтык түзүлөт.',
        back: 'Башкы бетке', signed: 'Telegram аркылуу кирдиңиз',
        waitingCount: 'Кезекте', start: 'Издөөнү баштоо', searching: 'Оюн изделүүдө...',
        found: 'Оюн бөлмөсү табылды!', seat: 'Сиздин ордуңуз', roomCode: 'Бөлмө коду',
        matchError: 'Оюн издөөдө ката кетти. Кайра аракет кылыңыз.',
        retrySearch: 'Кайра издөө', connected: 'Сиз оюн бөлмөсүнө кошулдуңуз',
        ratingSoon: 'Оюнчулардын рейтинги кийинки этапта кошулат.', lobby: 'Оюн бөлмөсү', lobbyPlayers: 'Оюнчулар', lobbyFull: 'Бөлмө толду', lobbyLoading: 'Оюнчулар жүктөлүүдө...', lobbyErrorText: 'Бөлмөнү жүктөө мүмкүн болгон жок.'
      }
    : {
        play: 'Начать игру', online: 'Вы вошли через Telegram', players: 'игроков', games: 'Игры',
        rating: 'Рейтинг', profile: 'Профиль', vip: 'VIP возможности',
        find: 'Выберите режим игры', description: 'Присоединяйся к онлайн-мафии Кыргызстана!',
        rules: 'Правила игры', voice: 'Голосовой чат (позже)', free: 'Бесплатная игра',
        login: 'Войдите через Telegram', loading: 'Проверка...',
        authFail: 'Не удалось выполнить авторизацию Telegram.', retry: 'Повторить проверку',
        waitTitle: 'Ищем игроков', waitText: 'Когда соберётся выбранное количество игроков, комната создастся автоматически.',
        back: 'На главную', signed: 'Вы вошли через Telegram',
        waitingCount: 'В очереди', start: 'Начать поиск', searching: 'Ищем игру...',
        found: 'Игровая комната найдена!', seat: 'Ваше место', roomCode: 'Код комнаты',
        matchError: 'Ошибка поиска игры. Попробуйте ещё раз.',
        retrySearch: 'Искать снова', connected: 'Вы добавлены в игровую комнату',
        ratingSoon: 'Рейтинг игроков появится на следующем этапе.', lobby: 'Игровая комната', lobbyPlayers: 'Игроки', lobbyFull: 'Комната заполнена', lobbyLoading: 'Загружаем игроков...', lobbyErrorText: 'Не удалось загрузить комнату.'
      }

  const getInitData = () => window.Telegram?.WebApp?.initData || ''

  const telegramLogin = useCallback(async () => {
    setAuthLoading(true)
    setAuthError('')
    try {
      const webApp = window.Telegram?.WebApp
      if (!webApp?.initData) {
        throw new Error(language === 'KY'
          ? 'Telegram ичинен @MafiaKG_PlayBot ботун ачып, «Играть» баскычын басыңыз.'
          : 'Откройте @MafiaKG_PlayBot внутри Telegram и нажмите «Играть».')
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
      setAuthError(error instanceof Error ? error.message : t.authFail)
    } finally {
      setAuthLoading(false)
    }
  }, [language, t.authFail])

  useEffect(() => {
    void telegramLogin()
  }, [telegramLogin])

  const checkMatchStatus = useCallback(async () => {
    const initData = getInitData()
    if (!initData) return
    const response = await fetch(`${API_URL}/api/matchmaking/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData, maxPlayers: selectedMode })
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.ok) throw new Error(data.error || 'Status check failed')
    if (data.matched && data.room) {
      setRoom(data.room as Room)
      setSeatNumber(typeof data.seat_number === 'number' ? data.seat_number : null)
      setSearching(false)
      setWaiting(selectedMode)
    } else {
      setWaiting(Number(data.waiting) || 0)
      setSearching(Boolean(data.searching))
    }
  }, [selectedMode])

  const loadLobby = useCallback(async (roomId: string) => {
    const initData = getInitData()
    if (!initData) return
    const response = await fetch(`${API_URL}/api/room/lobby`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData, roomId })
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.ok) throw new Error(data.error || t.lobbyErrorText)
    setLobbyPlayers(Array.isArray(data.players) ? data.players as LobbyPlayer[] : [])
    setRoom(data.room as Room)
    setLobbyError('')
  }, [t.lobbyErrorText])

  useEffect(() => {
    if (!room?.id) return
    let active = true
    const pollLobby = async () => {
      try { if (active) await loadLobby(room.id) }
      catch (error) { if (active) setLobbyError(error instanceof Error ? error.message : t.lobbyErrorText) }
    }
    void pollLobby()
    const timer = window.setInterval(() => { void pollLobby() }, 3000)
    return () => { active = false; window.clearInterval(timer) }
  }, [room?.id, loadLobby, t.lobbyErrorText])

  const loadMyRole = useCallback(async (roomId: string) => {
    const initData = getInitData()
    if (!initData) return
    const response = await fetch(`${API_URL}/api/game/my-role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData, roomId })
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.ok) throw new Error(data.error || 'Role request failed')
    if (data.started) setMyGame(data as MyGame)
    else setMyGame({ started: false })
    setRoleError('')
  }, [])

  useEffect(() => {
    if (!room?.id || room.status !== 'playing') return
    let active = true
    const pollRole = async () => {
      try { if (active) await loadMyRole(room.id) }
      catch (error) { if (active) setRoleError(error instanceof Error ? error.message : 'Role loading failed') }
    }
    void pollRole()
    const timer = window.setInterval(() => { void pollRole() }, 3000)
    return () => { active = false; window.clearInterval(timer) }
  }, [room?.id, room?.status, loadMyRole])

  const loadGameState = useCallback(async (roomId: string) => {
    const initData = getInitData()
    if (!initData) return
    const response = await fetch(`${API_URL}/api/game/state`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData, roomId }) })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.ok) throw new Error(data.error || 'Game state unavailable')
    setGameState(data.game as GameState)
    setGameError('')
  }, [])

  const sendGameAction = async (action: 'kill' | 'heal' | 'inspect' | 'vote', targetTelegramId: number) => {
    if (!room?.id || actionBusy) return
    setActionBusy(true); setActionMessage('')
    try {
      const initData = getInitData()
      const response = await fetch(`${API_URL}/api/game/action`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData, roomId: room.id, action, targetTelegramId }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.ok) throw new Error(data.error || 'Action failed')
      const inspection = data.result?.inspection
      if (inspection) setActionMessage(inspection.is_mafia ? (language === 'KY' ? 'Текшерүүнүн жыйынтыгы: мафия!' : 'Проверка: мафия!') : (language === 'KY' ? 'Текшерүүнүн жыйынтыгы: мафия эмес.' : 'Проверка: не мафия.'))
      else setActionMessage(language === 'KY' ? 'Аракет кабыл алынды.' : 'Действие принято.')
      await loadGameState(room.id)
    } catch (error) { setActionMessage(error instanceof Error ? error.message : 'Error') }
    finally { setActionBusy(false) }
  }

  useEffect(() => {
    if (!room?.id || room.status !== 'playing') return
    let active = true
    const poll = async () => { try { if (active) await loadGameState(room.id) } catch (e) { if (active) setGameError(e instanceof Error ? e.message : 'Game error') } }
    void poll()
    const timer = window.setInterval(() => { void poll() }, 2500)
    return () => { active = false; window.clearInterval(timer) }
  }, [room?.id, room?.status, loadGameState])

  useEffect(() => {
    if (tab !== 'rating' || !profile) return
    let active = true
    const load = async () => {
      try {
        const response = await fetch(`${API_URL}/api/rating/top`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData: getInitData() }) })
        const data = await response.json().catch(() => ({}))
        if (response.ok && data.ok && active) setLeaderboard(data.players || [])
      } catch (e) { console.error('Rating load failed', e) }
    }
    void load()
    return () => { active = false }
  }, [tab, profile])

  const startSearch = async (mode: 8 | 12 = selectedMode) => {
    if (!profile || matchLoading) return
    setSelectedMode(mode)
    setTab('matchmaking')
    setMatchLoading(true)
    setMatchError('')
    setRoom(null)
    setLobbyPlayers([])
    setLobbyError('')
    setSeatNumber(null)
    try {
      const initData = getInitData()
      if (!initData) throw new Error(t.authFail)
      const response = await fetch(`${API_URL}/api/matchmaking/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData, maxPlayers: mode })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.ok) throw new Error(data.error || 'Matchmaking failed')
      if (data.matched && data.room) {
        setRoom(data.room as Room)
        setSeatNumber(typeof data.seat_number === 'number' ? data.seat_number : null)
        setSearching(false)
        setWaiting(mode)
      } else {
        setSearching(true)
        setWaiting(Number(data.waiting) || 1)
      }
    } catch (error) {
      console.error('Matchmaking join error:', error)
      setMatchError(error instanceof Error ? error.message : t.matchError)
      setSearching(false)
    } finally {
      setMatchLoading(false)
    }
  }

  useEffect(() => {
    if (!searching) return
    let active = true
    const poll = async () => {
      try {
        await checkMatchStatus()
      } catch (error) {
        console.error('Matchmaking status error:', error)
        if (active) setMatchError(t.matchError)
      }
    }
    void poll()
    const timer = window.setInterval(() => { void poll() }, 3000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [searching, checkMatchStatus, t.matchError])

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
            <div className="live"><span /> {profile ? t.online : t.login}</div>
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
              <div><Mic /><strong>SOON</strong><small>{t.voice}</small></div>
            </div>

            <div className="mode-picker">
              <p className="mode-title">{language === 'KY' ? 'Оюнчулардын санын тандаңыз' : 'Выберите количество игроков'}</p>
              <div className="mode-grid">
                <button className={`mode-option ${selectedMode === 8 ? 'selected' : ''}`} onClick={() => setSelectedMode(8)} disabled={matchLoading}>
                  <strong>8</strong><span>{language === 'KY' ? 'Тез оюн' : 'Быстрая игра'}</span><small>{language === 'KY' ? '8 оюнчу' : '8 игроков'}</small>
                </button>
                <button className={`mode-option ${selectedMode === 12 ? 'selected' : ''}`} onClick={() => setSelectedMode(12)} disabled={matchLoading}>
                  <strong>12</strong><span>{language === 'KY' ? 'Классикалык' : 'Классическая'}</span><small>{language === 'KY' ? '12 оюнчу' : '12 игроков'}</small>
                </button>
              </div>
            </div>
            <button className="play-button" onClick={() => void startSearch(selectedMode)} disabled={!profile || matchLoading}>
              {matchLoading ? <LoaderCircle className="spin" size={20} /> : <Search size={20} />}
              {matchLoading ? t.searching : t.play}
            </button>
            <p className="free-label">✦ {t.free} · {language === 'KY' ? 'Эки режим тең акысыз' : 'Оба режима бесплатные'} ✦</p>
          </div>
        </section>

        {tab === 'matchmaking' && (
          <section className="match-card">
            <div className="match-icon">{room ? <CheckCircle2 /> : <Users />}</div>
            {room ? (
              <>
                <h3>{t.found}</h3>
                <p>{t.connected}</p>
                <p>{t.seat}: <strong>{seatNumber ?? '—'}</strong></p>
                {room.room_code && <p>{t.roomCode}: <strong>{room.room_code}</strong></p>}
                <div className="match-count">{t.lobbyPlayers}: <strong>{lobbyPlayers.length} / {room.max_players}</strong></div>
                <div className="player-slots">{Array.from({ length: room.max_players }).map((_, i) => { const player = lobbyPlayers.find(item => Number(item.seat_number) === i + 1); return <div key={i} className={player ? 'filled' : ''} title={player?.display_name || ''}>{player ? (player.is_me ? 'Сиз' : player.display_name.slice(0, 10)) : i + 1}</div> })}</div>
                {lobbyError && <p className="error-text">{lobbyError}</p>}
                {room.status === 'playing' && (
                  <div className="role-card">
                    {myGame?.started ? (
                      <>
                        <p className="role-kicker">{language === 'KY' ? 'СИЗДИН РОЛУҢУЗ' : 'ВАША РОЛЬ'}</p>
                        <h2>{({
                          don: 'ДОН',
                          mafia: 'МАФИЯ',
                          commissioner: 'КОМИССАР',
                          doctor: language === 'KY' ? 'ДАРЫГЕР' : 'ДОКТОР',
                          citizen: language === 'KY' ? 'ЖАРАН' : 'МИРНЫЙ ЖИТЕЛЬ'
                        } as const)[myGame.role || 'citizen']}</h2>
                        <p>{(language === 'KY' ? 'Түнкү фаза' : 'Ночная фаза')} · {myGame.round_number || 1}</p>
                        <p>{myGame.is_alive ? (language === 'KY' ? 'Сиз оюндасыз' : 'Вы в игре') : (language === 'KY' ? 'Оюндан чыктыңыз' : 'Вы выбыли')}</p>
                      </>
                    ) : (
                      <p>{language === 'KY' ? 'Ролдор бөлүштүрүлүүдө...' : 'Распределяем роли...'}</p>
                    )}
                    {roleError && <p className="error-text">{roleError}</p>}
                  </div>
                )}
                {room.status === 'playing' && gameState && (
                  <div className="game-panel">
                    <div className="game-phase"><b>{gameState.phase === 'night' ? (language === 'KY' ? '🌙 ТҮН' : '🌙 НОЧЬ') : (language === 'KY' ? '☀️ КҮН' : '☀️ ДЕНЬ')}</b><span>{language === 'KY' ? 'Раунд' : 'Раунд'} {gameState.round_number}</span></div>
                    {gameState.last_result && <p className="game-result">{gameState.last_result}</p>}
                    {gameState.status === 'finished' || gameState.winner ? <h3 className="winner-text">{language === 'KY' ? 'Жеңүүчү: ' : 'Победитель: '}{gameState.winner === 'mafia' ? 'MAFIA' : (language === 'KY' ? 'ЖАРАНДАР' : 'МИРНЫЕ')}</h3> : (
                      <>
                        <p className="game-instruction">{!gameState.is_alive ? (language === 'KY' ? 'Сиз оюндан чыктыңыз. Көрүү режиминдесиз.' : 'Вы выбыли. Доступен режим наблюдателя.') : gameState.phase === 'night' ? (language === 'KY' ? 'Ролуңузга жараша түнкү аракетти тандаңыз.' : 'Выберите ночное действие согласно роли.') : (language === 'KY' ? 'Күндүз шектүү оюнчуга добуш бериңиз.' : 'Днём проголосуйте за подозреваемого.')}</p>
                        {gameState.is_alive && gameState.players.filter(p => p.is_alive && !p.is_me).map(player => {
                          const action = gameState.phase === 'day' ? 'vote' : gameState.role === 'doctor' ? 'heal' : gameState.role === 'commissioner' ? 'inspect' : (gameState.role === 'mafia' ? 'kill' : null)
                          if (!action) return null
                          const submitted = gameState.my_actions.some(a => a.action_type === action)
                          return <button key={player.telegram_id} className="target-button" disabled={actionBusy || submitted} onClick={() => void sendGameAction(action, player.telegram_id)}>
                            <span>{player.display_name}</span><small>{submitted ? (language === 'KY' ? 'Добуш/аракет берилди' : 'Уже выбрано') : action === 'kill' ? (language === 'KY' ? 'Тандоо' : 'Выбрать') : action === 'heal' ? (language === 'KY' ? 'Сактоо' : 'Лечить') : action === 'inspect' ? (language === 'KY' ? 'Текшерүү' : 'Проверить') : (language === 'KY' ? 'Добуш берүү' : 'Голосовать')}</small>
                          </button>
                        })}
                      </>
                    )}
                    {actionMessage && <p className="game-result">{actionMessage}</p>}
                    {gameError && <p className="error-text">{gameError}</p>}
                    {gameState.stats && <p className="game-stats">{language === 'KY' ? 'Жеңиштер' : 'Победы'}: {gameState.stats.wins} · {language === 'KY' ? 'Деңгээл' : 'Уровень'}: {gameState.stats.level}</p>}
                  </div>
                )}
                <p>{lobbyPlayers.length >= room.max_players ? t.lobbyFull : t.lobbyLoading}</p>
              </>
            ) : (
              <>
                <h3>{t.waitTitle}</h3>
                <p>{searching ? t.waitText : t.find}</p>
                <div className="match-count">{t.waitingCount}: <strong>{waiting} / {selectedMode}</strong></div>
                <div className="player-slots">{Array.from({ length: selectedMode }).map((_, i) => <div key={i} className={i < waiting ? 'filled' : ''}>{i + 1}</div>)}</div>
                {searching && <div className="auth-status"><LoaderCircle className="spin" size={18} /> {t.searching}</div>}
                {matchError && <p className="error-text"><AlertCircle size={16} /> {matchError}</p>}
                {!searching && (
                  <button className="play-button" onClick={() => void startSearch()} disabled={!profile || matchLoading}>
                    <Search size={18} /> {matchError ? t.retrySearch : t.start}
                  </button>
                )}
              </>
            )}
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
          <section className="match-card"><div className="match-icon"><Trophy /></div><h3>{t.rating}</h3>{leaderboard.length ? leaderboard.map((p,i) => <div className="rating-row" key={p.telegram_id}><b>#{i+1} {p.display_name}</b><span>🏆 {p.wins} · LVL {p.level}</span></div>) : <p>{t.ratingSoon}</p>}</section>
        )}

        <section className="features">
          <h3>{language === 'KY' ? 'Оюн дүйнөсү' : 'Игровой мир'}</h3>
          <div className="feature-grid">
            <div className="feature-card"><div className="feature-icon"><Shield /></div><b>{t.rules}</b><small>8 / 12 {t.players}</small></div>
            <div className="feature-card"><div className="feature-icon"><Mic /></div><b>{t.voice}</b><small>{language === "KY" ? "Кийинки жаңыртууда" : "В следующем обновлении"}</small></div>
            <div className="feature-card"><div className="feature-icon"><Trophy /></div><b>{t.rating}</b><small>Top players</small></div><div className="feature-card bot-feature"><div className="feature-icon"><Users /></div><b>{language === "KY" ? "AI боттор менен машыгуу" : "Тренировка с AI-ботами"}</b><small>{language === "KY" ? "Сервердик боттор кийинки этапта кошулат" : "Серверные боты подключаются следующим этапом"}</small></div>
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
