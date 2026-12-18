import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, RefreshCw, ShoppingBag } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import { getOrderStatus } from '../../services/orderService'
import { subscribeToOrder } from '../../services/realtimeService'
import '../../components/student/StudentTheme.css'

const statuses = ['pending', 'preparing', 'ready', 'completed']

const statusLabels = {
  pending: 'Order Received',
  preparing: 'Preparing Your Food',
  ready: 'Ready for Collection',
  completed: 'Order Completed',
}

export default function OrderTracking() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOrder() {
      try {
        const data = await getOrderStatus(orderId)
        if (active) {
          setOrder(data)
          setError('')
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load order.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrder()

    const unsubscribe = subscribeToOrder(orderId, (updatedOrder) => {
      if (active) setOrder((current) => ({ ...current, ...updatedOrder }))
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [orderId])

  const currentStatus = String(order?.status || '').toLowerCase()
  const currentIndex = statuses.indexOf(currentStatus)

  return (
    <div className="min-h-screen bg-[#F5EEE4]">
      <StudentNavbar />

      <main className="mx-auto max-w-3xl px-5 py-12 md:px-8">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#762B32]">
          Live order updates
        </p>

        <h1 className="text-4xl font-extrabold text-[#35191B]">
          Track Order<span className="text-[#762B32]">.</span>
        </h1>

        {loading ? (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center">
            <RefreshCw className="mx-auto animate-spin text-[#762B32]" />
            <p className="mt-4 text-[#806D65]">Loading your order...</p>
          </div>
        ) : error ? (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-[#762B32] px-6 py-3 font-bold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="mt-10 rounded-3xl bg-white p-7 shadow-sm md:p-10">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-[#806D65]">
                Your Token Number
              </p>
              <p className="mt-3 text-6xl font-extrabold text-[#762B32]">
                {order?.token_number ?? '—'}
              </p>
              <p className="mt-5 text-xl font-bold text-[#35191B]">
                {statusLabels[currentStatus] || order?.status || 'Status unavailable'}
              </p>
            </div>

            <div className="my-9 border-t border-[#E8D8D0]" />

            <h2 className="text-lg font-bold text-[#35191B]">
              Order Progress
            </h2>

            <div className="mt-7 space-y-6">
              {statuses.map((status, index) => {
                const completed = currentIndex >= index && currentIndex !== -1
                const current = currentIndex === index

                return (
                  <div key={status} className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? 'bg-[#762B32] text-white'
                        : 'bg-[#F5EEE4] text-[#806D65]'
                    }`}>
                      {completed
                        ? <CheckCircle2 size={22} />
                        : <Clock size={21} />}
                    </div>

                    <div>
                      <p className={`font-bold ${
                        current ? 'text-[#762B32]' : 'text-[#35191B]'
                      }`}>
                        {statusLabels[status]}
                      </p>
                      {current && (
                        <p className="text-sm text-[#806D65]">
                          Current status
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {order?.estimated_wait != null && (
              <div className="mt-8 rounded-2xl bg-[#F5EEE4] p-5">
                <p className="text-sm text-[#806D65]">
                  Estimated waiting time
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#762B32]">
                  {order.estimated_wait} minutes
                </p>
              </div>
            )}

            <Link
              to="/student"
              className="mt-8 flex items-center justify-center gap-2 rounded-full bg-[#762B32] px-6 py-4 font-bold text-white"
            >
              <ShoppingBag size={18} /> Back to Home
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
