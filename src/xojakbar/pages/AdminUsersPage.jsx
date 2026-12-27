import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowUp,
  FiArrowDown,
  FiSearch,
  FiShield,
  FiSlash,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiShoppingBag,
  FiUser,
} from 'react-icons/fi'
import { getOrders, getUsers, updateUser } from '../api/xojakbarApi.js'
import { RequireAdmin } from '../context/AuthContext.jsx'
import { useAuth } from '../context/useAuth.js'
import { XoConfirmModal, XoErrorState, XoLoader } from '../components/SharedUI.jsx'

const PAGE_SIZE = 6

const ORDER_STATUS = {
  paid: { label: 'Оплачен', cls: 'bg-[#e7f5ff] text-[#1971c2]' },
  sent: { label: 'Отправлен', cls: 'bg-[#fff3bf] text-[#7c5800]' },
  done: { label: 'Доставлен', cls: 'bg-[#ebfbee] text-[#2b8a3e]' },
  cancelled: { label: 'Отменён', cls: 'bg-[#ffe3e3] text-[#c92a2a]' },
}

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function formatRub(amount) {
  return `${Number(amount || 0).toLocaleString('ru-RU')} ₽`
}

function SortIcon({ active, dir }) {
  if (!active) return <FiArrowUp size={12} className="opacity-25" />
  return dir === 'asc' ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />
}

function AdminUsersInner({ basePath = '/admin/users', useUrlParams = false }) {
  const { user: currentUser, refreshCurrentUser, showToast } = useAuth()
  const params = useParams()
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all') // 'all' | 'admin' | 'blocked'
  const [sortBy, setSortBy] = useState('createdAt') // 'name' | 'createdAt' | 'ordersCount' | 'totalSpent'
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const [selectedUserId, setSelectedUserId] = useState(null)

  const [confirmState, setConfirmState] = useState(null) // { type: 'role'|'block', target, nextValue }
  const [actionLoading, setActionLoading] = useState(false)

  const activeUserId = useUrlParams ? params.id || null : selectedUserId

  const handleRetry = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [uList, oList] = await Promise.all([getUsers(), getOrders()])
      setUsers(uList)
      setOrders(oList)
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить пользователей')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const [uList, oList] = await Promise.all([getUsers(), getOrders()])
        if (!cancelled) {
          setUsers(uList)
          setOrders(oList)
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Не удалось загрузить пользователей')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  const enrichedUsers = useMemo(() => {
    const ordersByUser = new Map()
    for (const o of orders) {
      if (!o.userId) continue
      const key = String(o.userId)
      if (!ordersByUser.has(key)) ordersByUser.set(key, [])
      ordersByUser.get(key).push(o)
    }

    return users.map((u) => {
      const userOrders = ordersByUser.get(String(u.id)) || []
      const totalSpent = userOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total || 0), 0)
      return {
        ...u,
        orders: userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        ordersCount: userOrders.length,
        totalSpent,
      }
    })
  }, [users, orders])

  const counts = useMemo(
    () => ({
      all: enrichedUsers.length,
      admin: enrichedUsers.filter((u) => u.role === 'admin').length,
      blocked: enrichedUsers.filter((u) => u.blocked).length,
    }),
    [enrichedUsers],
  )

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = enrichedUsers.filter((u) => {
      if (roleFilter === 'admin' && u.role !== 'admin') return false
      if (roleFilter === 'blocked' && !u.blocked) return false
      if (!q) return true
      return (
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.phone || '').toLowerCase().includes(q)
      )
    })

    return list.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'name') {
        cmp = String(a.name || '').localeCompare(String(b.name || ''), 'ru')
      } else if (sortBy === 'createdAt') {
        cmp = new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      } else {
        cmp = Number(a[sortBy] || 0) - Number(b[sortBy] || 0)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [enrichedUsers, search, roleFilter, sortBy, sortDir])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(field)
      setSortDir(field === 'name' ? 'asc' : 'desc')
    }
    setPage(1)
  }

  const openUserDetail = (userId) => {
    if (useUrlParams) {
      navigate(`${basePath}/${userId}`)
    } else {
      setSelectedUserId(String(userId))
    }
  }

  const closeUserDetail = () => {
    if (useUrlParams) {
      navigate(basePath)
    } else {
      setSelectedUserId(null)
    }
  }

  const requestRoleChange = (target) => {
    const isSelf = String(target.id) === String(currentUser?.id)
    if (isSelf && target.role === 'admin') {
      showToast('Нельзя снять права администратора с самого себя', 'error')
      return
    }
    const nextRole = target.role === 'admin' ? 'user' : 'admin'
    setConfirmState({ type: 'role', target, nextValue: nextRole })
  }

  const requestBlockChange = (target) => {
    const isSelf = String(target.id) === String(currentUser?.id)
    if (isSelf) {
      showToast('Нельзя заблокировать самого себя', 'error')
      return
    }
    setConfirmState({ type: 'block', target, nextValue: !target.blocked })
  }

  const handleConfirmAction = async () => {
    if (!confirmState || actionLoading) return
    const { type, target, nextValue } = confirmState

    if (type === 'block' && String(target.id) === String(currentUser?.id)) {
      showToast('Нельзя заблокировать самого себя', 'error')
      setConfirmState(null)
      return
    }

    setActionLoading(true)
    try {
      const patch = type === 'role' ? { role: nextValue } : { blocked: nextValue }
      const updated = await updateUser(target.id, patch)
      setUsers((prev) =>
        prev.map((u) => (String(u.id) === String(target.id) ? { ...u, ...updated } : u)),
      )
      if (String(target.id) === String(currentUser?.id)) {
        await refreshCurrentUser()
      }
      if (type === 'role') {
        showToast(
          nextValue === 'admin' ? 'Пользователь назначен админом' : 'Права администратора сняты',
          'success',
        )
      } else {
        showToast(
          nextValue ? 'Пользователь заблокирован' : 'Пользователь разблокирован',
          nextValue ? 'info' : 'success',
        )
      }
      setConfirmState(null)
    } catch (err) {
      showToast(err?.message || 'Не удалось обновить пользователя', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <XoLoader label="Загружаем список пользователей…" />
  if (error) return <XoErrorState message={error} onRetry={handleRetry} />

  const detailUser = activeUserId
    ? enrichedUsers.find((u) => String(u.id) === String(activeUserId))
    : null

  const confirmDialog = confirmState && (
    <XoConfirmModal
      open
      title={
        confirmState.type === 'role'
          ? confirmState.nextValue === 'admin'
            ? 'Назначить администратором?'
            : 'Снять права администратора?'
          : confirmState.nextValue
            ? 'Заблокировать пользователя?'
            : 'Разблокировать пользователя?'
      }
      message={
        confirmState.type === 'role'
          ? confirmState.nextValue === 'admin'
            ? `Пользователь «${confirmState.target.name}» получит доступ к админ-панели.`
            : `Пользователь «${confirmState.target.name}» потеряет доступ к админ-панели.`
          : confirmState.nextValue
            ? `Пользователь «${confirmState.target.name}» не сможет войти в аккаунт.`
            : `Пользователь «${confirmState.target.name}» снова сможет входить в аккаунт.`
      }
      confirmText={
        confirmState.type === 'role'
          ? confirmState.nextValue === 'admin'
            ? 'Сделать админом'
            : 'Снять права'
          : confirmState.nextValue
            ? 'Заблокировать'
            : 'Разблокировать'
      }
      variant={confirmState.type === 'block' && confirmState.nextValue ? 'danger' : 'primary'}
      loading={actionLoading}
      onConfirm={handleConfirmAction}
      onCancel={() => setConfirmState(null)}
    />
  )

  // ---------- DETAIL VIEW ----------
  if (activeUserId) {
    if (!detailUser) {
      return (
        <div className="xo-scope">
          <button type="button" onClick={closeUserDetail} className="xo-btn-secondary mb-4 h-10">
            <FiArrowLeft size={15} /> Назад к списку
          </button>
          <XoErrorState
            title="Пользователь не найден"
            message="Возможно, запись была удалена."
            onRetry={closeUserDetail}
          />
        </div>
      )
    }

    const isSelf = String(detailUser.id) === String(currentUser?.id)

    return (
      <div className="xo-scope space-y-6">
        <button type="button" onClick={closeUserDetail} className="xo-btn-secondary h-10 px-4">
          <FiArrowLeft size={15} /> Назад к списку
        </button>

        <div className="rounded-2xl border border-[#eef0f3] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#fff8dc] text-[#33394F]">
                <FiUser size={26} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="xo-heading text-xl sm:text-2xl">{detailUser.name}</h2>
                  {detailUser.role === 'admin' && (
                    <span className="xo-badge xo-badge-admin">Admin</span>
                  )}
                  <span
                    className={`xo-badge ${
                      detailUser.blocked ? 'xo-badge-blocked' : 'xo-badge-active'
                    }`}
                  >
                    {detailUser.blocked ? 'Заблокирован' : 'Активен'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#33394F]/70">{detailUser.email}</p>
                <p className="text-sm text-[#33394F]/70">{detailUser.phone || 'Телефон не указан'}</p>
                {detailUser.address && (
                  <p className="mt-1 text-xs text-[#33394F]/55">Адрес: {detailUser.address}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
              <button
                type="button"
                onClick={() => requestRoleChange(detailUser)}
                disabled={isSelf && detailUser.role === 'admin'}
                title={
                  isSelf && detailUser.role === 'admin'
                    ? 'Нельзя снять права с самого себя'
                    : undefined
                }
                className="xo-btn-secondary h-10 px-4 text-xs"
              >
                <FiShield size={14} />
                {detailUser.role === 'admin' ? 'Снять права админа' : 'Сделать админом'}
              </button>

              <button
                type="button"
                onClick={() => requestBlockChange(detailUser)}
                disabled={isSelf}
                title={isSelf ? 'Нельзя заблокировать самого себя' : undefined}
                className={
                  detailUser.blocked
                    ? 'xo-btn-primary h-10 px-5 text-xs'
                    : 'xo-btn-danger h-10 px-5 text-xs'
                }
              >
                {detailUser.blocked ? <FiCheckCircle size={14} /> : <FiSlash size={14} />}
                {detailUser.blocked ? 'Разблокировать' : 'Заблокировать'}
              </button>
            </div>
          </div>

          {isSelf && (
            <p className="mt-3 text-xs text-[#33394F]/55">
              Это ваша учётная запись — нельзя заблокировать самого себя.
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#eef0f3] pt-5 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f8f9fa] p-4">
              <p className="text-xs text-[#33394F]/60">Дата регистрации</p>
              <p className="mt-1 text-lg font-bold text-[#33394F]">
                {formatDate(detailUser.createdAt)}
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f9fa] p-4">
              <p className="text-xs text-[#33394F]/60">Всего заказов</p>
              <p className="mt-1 text-lg font-bold text-[#33394F]">{detailUser.ordersCount}</p>
            </div>
            <div className="rounded-xl bg-[#fffdf5] p-4">
              <p className="text-xs text-[#33394F]/60">Сумма покупок (без отмен)</p>
              <p className="mt-1 text-lg font-bold text-[#33394F]">
                {formatRub(detailUser.totalSpent)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#eef0f3] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <FiShoppingBag size={18} className="text-[#33394F]" />
            <h3 className="xo-heading text-lg">Все заказы клиента ({detailUser.orders.length})</h3>
          </div>

          {detailUser.orders.length === 0 ? (
            <p className="rounded-xl bg-[#f8f9fa] py-8 text-center text-sm text-[#33394F]/60">
              У пользователя пока нет заказов
            </p>
          ) : (
            <div className="space-y-3">
              {detailUser.orders.map((order) => {
                const st = ORDER_STATUS[order.status] || {
                  label: order.status,
                  cls: 'bg-[#f3f4f6] text-[#33394F]',
                }
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#eef0f3] p-4 transition hover:bg-[#fafafa]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-[#33394F]">Заказ №{order.id}</span>
                        <span className={`xo-badge ${st.cls}`}>{st.label}</span>
                      </div>
                      <span className="text-xs text-[#33394F]/55">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1 text-xs text-[#33394F]/75">
                      {(order.items || []).map((item, idx) => (
                        <div key={`${order.id}-${idx}`} className="flex justify-between gap-2">
                          <span>
                            {item.name} ({item.size}) × {item.qty}
                          </span>
                          <span className="font-semibold">
                            {formatRub(item.price * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef0f3] pt-2.5 text-xs text-[#33394F]/65">
                      <span>
                        {order.delivery} · {order.payment}
                      </span>
                      <span className="text-sm font-bold text-[#33394F]">
                        Итого: {formatRub(order.total)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {confirmDialog}
      </div>
    )
  }

  // ---------- LIST VIEW ----------
  return (
    <div className="xo-scope space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="xo-heading text-2xl">Пользователи</h1>
          <p className="mt-1 text-xs text-[#33394F]/60">
            Управление клиентами, правами администратора и блокировками
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <FiSearch
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#33394F]/45"
          />
          <input
            id="xo-admin-users-search"
            name="search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Поиск: имя, телефон, email"
            className="xo-input h-10 pl-10 text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `Все (${counts.all})` },
          { key: 'admin', label: `Админы (${counts.admin})` },
          { key: 'blocked', label: `Заблокированные (${counts.blocked})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setRoleFilter(tab.key)
              setPage(1)
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              roleFilter === tab.key
                ? 'bg-[#33394F] text-white'
                : 'bg-[#f3f4f6] text-[#33394F]/75 hover:bg-[#e7e9ee]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-[#eef0f3] bg-white p-10 text-center">
          <p className="text-sm font-medium text-[#33394F]/70">Пользователи не найдены</p>
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setRoleFilter('all')
              setPage(1)
            }}
            className="xo-btn-secondary mt-4 h-9 px-4 text-xs"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#eef0f3] bg-white shadow-sm md:block">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#eef0f3] bg-[#fafafa] text-xs font-semibold text-[#33394F]/65">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-[#33394F]"
                    >
                      Имя <SortIcon active={sortBy === 'name'} dir={sortDir} />
                    </button>
                  </th>
                  <th className="px-4 py-3">Телефон</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-[#33394F]"
                    >
                      Регистрация <SortIcon active={sortBy === 'createdAt'} dir={sortDir} />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('ordersCount')}
                      className="inline-flex items-center gap-1 hover:text-[#33394F]"
                    >
                      Заказов <SortIcon active={sortBy === 'ordersCount'} dir={sortDir} />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('totalSpent')}
                      className="inline-flex items-center gap-1 hover:text-[#33394F]"
                    >
                      Сумма <SortIcon active={sortBy === 'totalSpent'} dir={sortDir} />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef0f3]">
                {pageItems.map((u) => {
                  const isSelf = String(u.id) === String(currentUser?.id)
                  return (
                    <tr
                      key={u.id}
                      onClick={() => openUserDetail(u.id)}
                      className={`cursor-pointer transition hover:bg-[#fffdf5] ${
                        u.blocked ? 'bg-[#fff5f5]/50' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#33394F]">{u.name}</span>
                          {u.role === 'admin' && (
                            <span className="xo-badge xo-badge-admin">Admin</span>
                          )}
                          {u.blocked && (
                            <span className="xo-badge xo-badge-blocked">Блок</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#33394F]/75">
                        {u.phone || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#33394F]/75">{u.email}</td>
                      <td className="px-4 py-3.5 text-xs text-[#33394F]/75">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#33394F]">
                        {u.ordersCount}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#33394F]">
                        {formatRub(u.totalSpent)}
                      </td>
                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => requestRoleChange(u)}
                            disabled={isSelf && u.role === 'admin'}
                            title={
                              isSelf && u.role === 'admin'
                                ? 'Нельзя снять права с самого себя'
                                : u.role === 'admin'
                                  ? 'Снять права админа'
                                  : 'Сделать админом'
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#eef0f3] text-[#33394F] transition hover:bg-[#fff3bf] disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={
                              u.role === 'admin' ? 'Снять права админа' : 'Сделать админом'
                            }
                          >
                            <FiShield size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => requestBlockChange(u)}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'Нельзя заблокировать самого себя'
                                : u.blocked
                                  ? 'Разблокировать'
                                  : 'Заблокировать'
                            }
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border border-[#eef0f3] transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              u.blocked
                                ? 'text-[#2b8a3e] hover:bg-[#ebfbee]'
                                : 'text-[#c92a2a] hover:bg-[#ffe3e3]'
                            }`}
                            aria-label={u.blocked ? 'Разблокировать' : 'Заблокировать'}
                          >
                            {u.blocked ? <FiCheckCircle size={14} /> : <FiSlash size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {pageItems.map((u) => {
              const isSelf = String(u.id) === String(currentUser?.id)
              return (
                <div
                  key={u.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openUserDetail(u.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      openUserDetail(u.id)
                    }
                  }}
                  aria-label={`Открыть карточку пользователя ${u.name}`}
                  className={`cursor-pointer rounded-2xl border border-[#eef0f3] bg-white p-4 shadow-sm focus-visible:outline-2 focus-visible:outline-[#f7d05e] ${
                    u.blocked ? 'border-[#ffc9c9] bg-[#fff5f5]/50' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#33394F]">{u.name}</span>
                    <div className="flex gap-1.5">
                      {u.role === 'admin' && <span className="xo-badge xo-badge-admin">Admin</span>}
                      {u.blocked && <span className="xo-badge xo-badge-blocked">Блок</span>}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#33394F]/70">{u.email}</p>
                  <p className="text-xs text-[#33394F]/70">{u.phone || 'Телефон не указан'}</p>
                  <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[#eef0f3] pt-2.5 text-xs">
                    <span className="text-[#33394F]/60">{formatDate(u.createdAt)}</span>
                    <span className="font-bold text-[#33394F]">
                      {u.ordersCount} зак. · {formatRub(u.totalSpent)}
                    </span>
                  </div>
                  <div
                    className="mt-3 flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => requestRoleChange(u)}
                      disabled={isSelf && u.role === 'admin'}
                      className="xo-btn-secondary h-9 flex-1 px-2 text-[11px]"
                    >
                      {u.role === 'admin' ? 'Снять админа' : 'В админы'}
                    </button>
                    <button
                      type="button"
                      onClick={() => requestBlockChange(u)}
                      disabled={isSelf}
                      className={`h-9 flex-1 rounded-full px-2 text-[11px] font-bold transition disabled:opacity-45 ${
                        u.blocked
                          ? 'bg-[#f7d05e] text-[#483710]'
                          : 'bg-[#e5484d] text-white'
                      }`}
                    >
                      {u.blocked ? 'Разблокировать' : 'Блокировать'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 text-xs text-[#33394F]/70">
              <span>
                Страница {safePage} из {totalPages} (всего {filteredUsers.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="xo-btn-secondary h-9 w-9 p-0"
                  aria-label="Предыдущая страница"
                >
                  <FiChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="xo-btn-secondary h-9 w-9 p-0"
                  aria-label="Следующая страница"
                >
                  <FiChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {confirmDialog}
    </div>
  )
}

export function AdminUsersPage(props) {
  return (
    <RequireAdmin>
      <AdminUsersInner {...props} />
    </RequireAdmin>
  )
}
