import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useInRouterContext, useLocation, useNavigate } from 'react-router-dom'
import { FiLock, FiShieldOff } from 'react-icons/fi'
import {
  addWishlistItem,
  createUser,
  getUserById,
  getUsers,
  getWishlistByUser,
  removeWishlistItem,
  setApiBase,
  updateUser,
} from '../api/xojakbarApi.js'
import { XoLoader } from '../components/SharedUI.jsx'
import { AuthContext, useAuth } from './useAuth.js'

const SESSION_KEY = 'lala_store_xo_session_v1'

function readStoredSession() {
  try {
    const localRaw = localStorage.getItem(SESSION_KEY)
    if (localRaw) return { ...JSON.parse(localRaw), remember: true }
    const sessionRaw = sessionStorage.getItem(SESSION_KEY)
    if (sessionRaw) return { ...JSON.parse(sessionRaw), remember: false }
  } catch {
    // ignore corrupt storage
  }
  return null
}

function writeStoredSession(user, remember) {
  const payload = JSON.stringify({ userId: String(user.id) })
  if (remember) {
    localStorage.setItem(SESSION_KEY, payload)
    sessionStorage.removeItem(SESSION_KEY)
  } else {
    sessionStorage.setItem(SESSION_KEY, payload)
    localStorage.removeItem(SESSION_KEY)
  }
}

function clearStoredSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\D+/g, '')
}

function sanitizeUser(u) {
  if (!u) return null
  const { password: _password, ...safe } = u
  return { ...safe, id: String(safe.id) }
}

function RouterNavigatorSync({ onReady }) {
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => {
    onReady({ navigate, currentPath: `${location.pathname}${location.search}` })
  }, [navigate, location.pathname, location.search, onReady])
  return null
}

export function AuthProvider({ children, apiBase }) {
  const inRouter = useInRouterContext()
  const navRef = useRef({ navigate: null, currentPath: '/' })

  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [wishlist, setWishlist] = useState([])
  const [wishlistBusyIds, setWishlistBusyIds] = useState(() => new Set())
  const [activeModal, setActiveModal] = useState(null) // null | 'login' | 'register' | 'profile' | 'password' | 'subscriptions'
  const [toasts, setToasts] = useState([])

  const pendingActionRef = useRef(null) // { type: 'wishlist', productId, returnPath }
  const toastSeqRef = useRef(1)
  const sessionRememberRef = useRef(true)

  const handleRouterReady = useCallback((info) => {
    navRef.current = info
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'info') => {
    const id = toastSeqRef.current++
    setToasts((prev) => [...prev.slice(-3), { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const loadUserWishlist = useCallback(async (userId) => {
    if (!userId) {
      setWishlist([])
      return []
    }
    try {
      const items = await getWishlistByUser(userId)
      setWishlist(items)
      return items
    } catch {
      setWishlist([])
      return []
    }
  }, [])

  // Hydrate persisted session on startup
  useEffect(() => {
    let cancelled = false
    if (apiBase) setApiBase(apiBase)

    async function hydrate() {
      const stored = readStoredSession()
      if (!stored?.userId) {
        if (!cancelled) setAuthLoading(false)
        return
      }
      sessionRememberRef.current = Boolean(stored.remember)
      try {
        const dbUser = await getUserById(stored.userId)
        if (!dbUser || dbUser.blocked) {
          clearStoredSession()
          if (!cancelled) {
            setUser(null)
            setWishlist([])
            if (dbUser?.blocked) {
              showToast('Ваш аккаунт заблокирован. Выполнен выход.', 'error')
            }
          }
        } else {
          if (!cancelled) setUser(sanitizeUser(dbUser))
          await loadUserWishlist(dbUser.id)
        }
      } catch {
        // Leave user logged out if hydration fails cleanly
        if (!cancelled) {
          setUser(null)
          setWishlist([])
        }
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    }

    hydrate()
    return () => {
      cancelled = true
    }
  }, [apiBase, loadUserWishlist, showToast])

  const completePendingAction = useCallback(
    async (signedInUser) => {
      const pending = pendingActionRef.current
      if (!pending) return
      pendingActionRef.current = null

      if (pending.type === 'wishlist' && pending.productId) {
        try {
          const item = await addWishlistItem(signedInUser.id, pending.productId)
          setWishlist((prev) => {
            if (prev.some((w) => String(w.productId) === String(item.productId))) return prev
            return [...prev, item]
          })
          showToast('Товар добавлен в избранное', 'success')
        } catch {
          showToast('Не удалось добавить товар в избранное', 'error')
        }
      }

      if (pending.returnPath && navRef.current.navigate) {
        navRef.current.navigate(pending.returnPath)
      }
    },
    [showToast],
  )

  const openModal = useCallback((modalName) => {
    setActiveModal(modalName)
  }, [])

  const closeModal = useCallback(() => {
    setActiveModal(null)
  }, [])

  const login = useCallback(
    async ({ identifier, password, remember = true }) => {
      const rawId = String(identifier || '').trim()
      const lowerId = rawId.toLowerCase()
      const phoneDigits = normalizePhone(rawId)

      const users = await getUsers()
      const matched = users.find((u) => {
        const emailMatch = String(u.email || '').trim().toLowerCase() === lowerId
        const userDigits = normalizePhone(u.phone)
        const phoneMatch = phoneDigits.length >= 7 && userDigits === phoneDigits
        return emailMatch || phoneMatch
      })

      if (!matched || matched.password !== password) {
        throw new Error('Неверный логин или пароль')
      }

      if (matched.blocked) {
        throw new Error('Ваш аккаунт заблокирован. Обратитесь к администратору.')
      }

      const safe = sanitizeUser(matched)
      sessionRememberRef.current = Boolean(remember)
      writeStoredSession(safe, remember)
      setUser(safe)
      await loadUserWishlist(safe.id)
      setActiveModal(null)
      showToast(`Добро пожаловать, ${safe.name.split(' ')[0]}!`, 'success')
      await completePendingAction(safe)
      return safe
    },
    [completePendingAction, loadUserWishlist, showToast],
  )

  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      const users = await getUsers()
      const duplicate = users.find(
        (u) => String(u.email || '').trim().toLowerCase() === normalizedEmail,
      )
      if (duplicate) {
        const err = new Error('Пользователь с таким E-mail уже существует')
        err.field = 'email'
        throw err
      }

      const created = await createUser({
        name,
        email: normalizedEmail,
        phone,
        password,
        role: 'user',
        blocked: false,
      })

      const safe = sanitizeUser(created)
      sessionRememberRef.current = true
      writeStoredSession(safe, true)
      setUser(safe)
      setWishlist([])
      setActiveModal(null)
      showToast('Регистрация прошла успешно!', 'success')
      await completePendingAction(safe)
      return safe
    },
    [completePendingAction, showToast],
  )

  const logout = useCallback(
    ({ reopenLogin = false } = {}) => {
      clearStoredSession()
      pendingActionRef.current = null
      setUser(null)
      setWishlist([])
      setActiveModal(reopenLogin ? 'login' : null)
      showToast('Вы вышли из аккаунта', 'info')
    },
    [showToast],
  )

  const updateProfile = useCallback(
    async ({ name, email, phone, address, currentPassword, newPassword }) => {
      if (!user) throw new Error('Необходимо войти в аккаунт')

      const users = await getUsers()
      const currentRecord = users.find((u) => String(u.id) === String(user.id))
      if (!currentRecord) {
        logout()
        throw new Error('Пользователь не найден')
      }

      const patch = {}
      if (typeof name === 'string') patch.name = name.trim()
      if (typeof phone === 'string') patch.phone = phone.trim()
      if (typeof address === 'string') patch.address = address.trim()

      if (typeof email === 'string') {
        const normalizedEmail = email.trim().toLowerCase()
        const emailTaken = users.some(
          (u) =>
            String(u.id) !== String(user.id) &&
            String(u.email || '').trim().toLowerCase() === normalizedEmail,
        )
        if (emailTaken) {
          const err = new Error('Этот E-mail уже занят другим пользователем')
          err.field = 'email'
          throw err
        }
        patch.email = normalizedEmail
      }

      if (newPassword) {
        if (currentRecord.password !== currentPassword) {
          const err = new Error('Неверный текущий пароль')
          err.field = 'currentPassword'
          throw err
        }
        if (newPassword.length < 6) {
          const err = new Error('Длина пароля не менее 6 символов')
          err.field = 'newPassword'
          throw err
        }
        patch.password = newPassword
      }

      const updated = await updateUser(user.id, patch)
      const safe = sanitizeUser(updated)
      setUser(safe)
      showToast(newPassword ? 'Пароль успешно изменён' : 'Изменения сохранены', 'success')
      return safe
    },
    [logout, showToast, user],
  )

  // Called by AdminUsersPage after editing self role/info
  const refreshCurrentUser = useCallback(async () => {
    if (!user) return null
    const fresh = await getUserById(user.id)
    if (!fresh || fresh.blocked) {
      logout()
      return null
    }
    const safe = sanitizeUser(fresh)
    setUser(safe)
    return safe
  }, [logout, user])

  const wishlistIds = useMemo(
    () => new Set(wishlist.map((w) => String(w.productId))),
    [wishlist],
  )

  const toggleWishlist = useCallback(
    async (productId, options = {}) => {
      const pid = String(productId)
      if (!user) {
        pendingActionRef.current = {
          type: 'wishlist',
          productId: pid,
          returnPath: options.returnPath || navRef.current.currentPath || '/',
        }
        setActiveModal('login')
        showToast('Войдите, чтобы добавить товар в избранное', 'info')
        return false
      }

      if (wishlistBusyIds.has(pid)) return wishlistIds.has(pid)

      setWishlistBusyIds((prev) => {
        const next = new Set(prev)
        next.add(pid)
        return next
      })

      try {
        const existing = wishlist.find((w) => String(w.productId) === pid)
        if (existing) {
          await removeWishlistItem(existing.id)
          setWishlist((prev) => prev.filter((w) => String(w.id) !== String(existing.id)))
          showToast('Удалено из избранного', 'info')
          return false
        }
        const added = await addWishlistItem(user.id, pid)
        setWishlist((prev) => {
          if (prev.some((w) => String(w.productId) === pid)) return prev
          return [...prev, added]
        })
        showToast('Добавлено в избранное', 'success')
        return true
      } catch {
        showToast('Не удалось обновить избранное', 'error')
        return wishlistIds.has(pid)
      } finally {
        setWishlistBusyIds((prev) => {
          const next = new Set(prev)
          next.delete(pid)
          return next
        })
      }
    },
    [showToast, user, wishlist, wishlistBusyIds, wishlistIds],
  )

  const clearWishlist = useCallback(async () => {
    if (!user || !wishlist.length) return
    await Promise.all(wishlist.map((item) => removeWishlistItem(item.id)))
    setWishlist([])
    showToast('Список избранного очищен', 'info')
  }, [showToast, user, wishlist])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      authLoading,
      wishlist,
      wishlistIds,
      wishlistCount: wishlist.length,
      wishlistBusyIds,
      activeModal,
      toasts,
      openModal,
      closeModal,
      openLogin: () => setActiveModal('login'),
      openRegister: () => setActiveModal('register'),
      openProfile: () => setActiveModal('profile'),
      openPassword: () => setActiveModal('password'),
      openSubscriptions: () => setActiveModal('subscriptions'),
      login,
      register,
      logout,
      updateProfile,
      refreshCurrentUser,
      toggleWishlist,
      clearWishlist,
      isInWishlist: (productId) => wishlistIds.has(String(productId)),
      isWishlistBusy: (productId) => wishlistBusyIds.has(String(productId)),
      showToast,
      dismissToast,
    }),
    [
      user,
      authLoading,
      wishlist,
      wishlistIds,
      wishlistBusyIds,
      activeModal,
      toasts,
      openModal,
      closeModal,
      login,
      register,
      logout,
      updateProfile,
      refreshCurrentUser,
      toggleWishlist,
      clearWishlist,
      showToast,
      dismissToast,
    ],
  )

  return (
    <AuthContext.Provider value={value}>
      {inRouter && <RouterNavigatorSync onReady={handleRouterReady} />}
      {children}
    </AuthContext.Provider>
  )
}

export function RequireAuth({ children }) {
  const { user, authLoading, openLogin } = useAuth()

  if (authLoading) return <XoLoader label="Проверяем вход…" />

  if (!user) {
    return (
      <div className="xo-scope mx-auto my-12 max-w-md rounded-2xl border border-[#eef0f3] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#fff8dc] text-[#33394F]">
          <FiLock size={26} />
        </div>
        <h2 className="xo-heading text-2xl">Нужно войти в аккаунт</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#33394F]/70">
          Этот раздел доступен только авторизованным пользователям. Войдите или зарегистрируйтесь, чтобы продолжить.
        </p>
        <button type="button" onClick={openLogin} className="xo-btn-primary mt-6 w-full sm:w-auto">
          Войти
        </button>
      </div>
    )
  }

  return children
}

export function RequireAdmin({ children }) {
  const { user, authLoading, openLogin } = useAuth()

  if (authLoading) return <XoLoader label="Проверяем права доступа…" />

  if (!user) {
    return (
      <div className="xo-scope mx-auto my-12 max-w-md rounded-2xl border border-[#eef0f3] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#fff8dc] text-[#33394F]">
          <FiLock size={26} />
        </div>
        <h2 className="xo-heading text-2xl">Вход в админ-панель</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#33394F]/70">
          Для доступа к разделу управления необходимо войти под учётной записью администратора.
        </p>
        <button type="button" onClick={openLogin} className="xo-btn-primary mt-6 w-full sm:w-auto">
          Войти
        </button>
      </div>
    )
  }

  if (user.role !== 'admin') {
    return (
      <div className="xo-scope mx-auto my-12 max-w-md rounded-2xl border border-[#ffe3e3] bg-[#fff5f5] p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#ffe3e3] text-[#c92a2a]">
          <FiShieldOff size={26} />
        </div>
        <h2 className="xo-heading text-2xl text-[#c92a2a]">Доступ запрещён</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#33394F]/75">
          У вашей учётной записи ({user.email}) нет прав администратора.
        </p>
      </div>
    )
  }

  return children
}
