import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Package, RefreshCw } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import { getMyOrders } from '../../services/orderService'
import { subscribeToStudentOrders } from '../../services/realtimeService'
import { useAuth } from '../../context/AuthContext'
import '../../components/student/StudentTheme.css'

function formatDate(date) {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}

function statusStyle(status) {
  const value = String(status || '').toUpperCase()

  if (value === 'READY' || value === 'COMPLETED') {
    return 'bg-green-100 text-green-700'
  }

  if (value === 'PREPARING' || value === 'CONFIRMED') {
    return 'bg-blue-100 text-blue-700'
  }

  if (value === 'CANCELLED') {
    return 'bg-red-100 text-red-700'
  }

  return 'bg-amber-100 text-amber-700'
}

export default function OrderHistory() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    try {
      const data = await getMyOrders()
      setOrders(data || [])
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load your orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function initOrders() {
      if (active) await loadOrders()
    }

    initOrders()

    if (!user?.id) return () => { active = false }

    const unsubscribe = subscribeToStudentOrders(user.id, () => {
      loadOrders()
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadOrders, user?.id])

  return (
    <div className="min-h-screen bg-[#F5EEE4]">
      <StudentNavbar />

      <main className="mx-auto max-w-5xl px-5 py-12 md:px-8">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#762B32]">
          Your purchases
        </p>

        <h1 className="text-4xl font-extrabold text-[#35191B]">
          My Orders<span className="text-[#762B32]">.</span>
        </h1>

        {loading ? (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center">
            <RefreshCw className="mx-auto animate-spin text-[#762B32]" />
            <p className="mt-4 text-[#806D65]">Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="mt-10 rounded-3xl bg-white p-8 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
            <Package size={48} className="mx-auto text-[#762B32]" />
            <h2 className="mt-4 text-xl font-bold text-[#35191B]">
              No orders yet
            </h2>
            <p className="mt-2 text-[#806D65]">
              Your placed orders will appear here.
            </p>
            <Link
              to="/student/menu"
              className="mt-6 inline-block rounded-full bg-[#762B32] px-6 py-3 font-bold text-white"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-3xl bg-white p-6 shadow-sm md:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-[#806D65]">
                      Order placed
                    </p>
                    <p className="mt-1 font-bold text-[#35191B]">
                      {order.created_at
                        ? formatDate(order.created_at)
                        : 'Date unavailable'}
                    </p>
                  </div>

                  <span className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${statusStyle(order.status)}`}>
                    {String(order.status || 'PLACED').toLowerCase()}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 rounded-2xl bg-[#F5EEE4] p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#806D65]">
                      Token Number
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#762B32]">
                      {order.token_number ?? '—'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#806D65]">
                      Order Total
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#35191B]">
                      {order.total_amount != null
                        ? `₹${order.total_amount}`
                        : order.total != null
                          ? `₹${order.total}`
                          : '—'}
                    </p>
                  </div>
                </div>

                {order.order_items?.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 font-bold text-[#35191B]">
                      Items
                    </p>
                    <ul className="space-y-1 text-sm text-[#806D65]">
                      {order.order_items.map((item, idx) => (
                        <li key={item.id || idx}>
                          {item.quantity ? `${item.quantity}× ` : ''}
                          {item.item_name || item.name || `Item #${idx + 1}`}
                          {item.price != null ? ` (₹${item.price})` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={`/student/track-order/${order.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#762B32] px-6 py-3 text-sm font-bold text-white"
                  >
                    <Clock size={16} /> Track Order
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
