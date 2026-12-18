import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, ShoppingBag } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import { useCart } from '../../context/CartContext'
import { initiatePayment } from '../../services/paymentService'
import '../../components/student/StudentTheme.css'

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()

  const [specialInstructions, setSpecialInstructions] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePayment = async () => {
    if (!cartItems.length || loading) return

    setLoading(true)
    setError('')

    try {
      const result = await initiatePayment(
        cartItems,
        specialInstructions
      )

      const order = result?.order

      if (!order || order.token_number == null) {
        setError(
          'Payment verification returned no order or token number. Please contact the canteen before attempting another payment.'
        )
        return
      }

      clearCart()

      navigate('/student/order-confirmation', {
        replace: true,
        state: { order }
      })
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5EEE4]">
      <StudentNavbar />

      <main className="mx-auto max-w-5xl px-5 py-12 md:px-8">
        <Link
          to="/student/cart"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-[#762B32]"
        >
          <ArrowLeft size={18} /> Back to Cart
        </Link>

        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#762B32]">
          Almost there
        </p>

        <h1 className="text-4xl font-extrabold text-[#35191B]">
          Checkout<span className="text-[#762B32]">.</span>
        </h1>

        {cartItems.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
            <ShoppingBag size={42} className="mx-auto text-[#762B32]" />
            <h2 className="mt-4 text-xl font-bold text-[#35191B]">
              Your cart is empty
            </h2>
            <Link
              to="/student/menu"
              className="mt-5 inline-block rounded-full bg-[#762B32] px-6 py-3 font-bold text-white"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
            <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-bold text-[#35191B]">
                Order Details
              </h2>

              <div className="mt-6 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 border-b border-[#E8D8D0] pb-4"
                  >
                    <div>
                      <p className="font-bold text-[#35191B]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm text-[#806D65]">
                        ₹{item.price} × {item.quantity}
                      </p>
                    </div>

                    <p className="font-bold text-[#35191B]">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <label
                htmlFor="specialInstructions"
                className="mt-8 block font-bold text-[#35191B]"
              >
                Special Instructions
              </label>

              <textarea
                id="specialInstructions"
                value={specialInstructions}
                onChange={(event) =>
                  setSpecialInstructions(event.target.value)
                }
                placeholder="Any special requests for your order?"
                rows={4}
                maxLength={500}
                className="mt-3 w-full rounded-2xl border border-[#E8D8D0] bg-[#FFFCF8] p-4 text-[#35191B] outline-none focus:border-[#762B32]"
              />
              <p className="mt-2 text-right text-xs text-[#806D65]">
                {specialInstructions.length}/500
              </p>
            </section>

            <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#35191B]">
                Payment Summary
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#806D65]">
                <span>Total items</span>
                <span>
                  {cartItems.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}
                </span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-[#806D65]">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>

              <div className="my-5 border-t border-[#E8D8D0]" />

              <div className="flex justify-between text-lg font-extrabold text-[#35191B]">
                <span>Total</span>
                <span>₹{cartTotal}</span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={loading || cartItems.length === 0}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#762B32] px-6 py-4 font-bold text-white transition hover:bg-[#5B2028] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard size={19} />
                {loading ? 'Processing...' : 'Pay with Razorpay'}
              </button>

              <p className="mt-4 text-center text-xs text-[#806D65]">
                Secure payment powered by Razorpay.
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
