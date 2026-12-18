import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, ShoppingBag, Clock } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import { useLiveQueue } from '../../hooks/useLiveQueue'
import '../../components/student/StudentTheme.css'

export default function OrderConfirmation() {
  const location = useLocation()
  const order = location.state?.order
  const { getAheadCount } = useLiveQueue()
  const ordersAhead = order?.token_number != null ? getAheadCount(order.token_number) : 0

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F5EEE4]">
        <StudentNavbar />
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <h1 className="text-2xl font-bold text-[#35191B]">
            Order details unavailable
          </h1>
          <p className="mt-3 text-[#806D65]">
            Please check your order history for your latest order.
          </p>
          <Link
            to="/student/orders"
            className="mt-6 inline-block rounded-full bg-[#762B32] px-6 py-3 font-bold text-white"
          >
            View My Orders
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5EEE4]">
      <StudentNavbar />

      <main className="mx-auto max-w-2xl px-5 py-16">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm md:p-12">
          <CheckCircle2 size={72} className="mx-auto text-green-600" />

          <p className="mt-6 text-sm font-bold uppercase tracking-widest text-[#762B32]">
            Payment successful
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#35191B]">
            Your order is confirmed!
          </h1>

          <p className="mt-3 text-[#806D65]">
            Your payment has been verified. Show your token number at the canteen.
          </p>

          <div className="mt-8 rounded-2xl bg-[#F5EEE4] p-7">
            <p className="text-sm font-bold uppercase tracking-widest text-[#806D65]">
              Your Token Number
            </p>
            <p className="mt-3 text-6xl font-extrabold text-[#762B32]">
              {order.token_number}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#35191B]">
              {ordersAhead === 0
                ? 'You are next in the queue!'
                : `${ordersAhead} ${ordersAhead === 1 ? 'order' : 'orders'} ahead of you`}
            </p>
          </div>

          {order.id && (
            <p className="mt-5 text-sm text-[#806D65]">
              Order ID: {order.id}
            </p>
          )}

          {order.id && (
            <Link
              to={`/student/track-order/${order.id}`}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#762B32] px-7 py-4 font-bold text-white hover:bg-[#5B2028]"
            >
              <Clock size={18} />
              Track My Order
            </Link>
          )}

          <Link
            to="/student/orders"
            className="mt-4 inline-flex items-center justify-center gap-2 font-bold text-[#762B32]"
          >
            <ShoppingBag size={18} />
            View Order History
          </Link>
        </div>
      </main>
    </div>
  )
}
