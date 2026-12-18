import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StudentNavbar from '../../components/student/StudentNavbar'
import { useCart } from '../../context/CartContext'
import { DEFAULT_FOOD_IMAGE, getFoodImage } from '../../utils/foodImages'
import '../../components/student/StudentTheme.css'

export default function Cart() {
  const {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    cartTotal,
  } = useCart()

  const cartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  return (
    <div className="min-h-screen bg-[#F5EEE4]">
      <StudentNavbar />

      <main className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#762B32]">
          Your food selection
        </p>

        <h1 className="text-4xl font-extrabold text-[#35191B]">
          My Cart<span className="text-[#762B32]">.</span>
        </h1>

        {cartItems.length === 0 ? (
          <div className="mt-12 rounded-3xl bg-white p-12 text-center shadow-sm">
            <ShoppingBag size={48} className="mx-auto text-[#762B32]" />
            <h2 className="mt-5 text-2xl font-bold text-[#35191B]">
              Your cart is empty
            </h2>
            <p className="mt-2 text-[#806D65]">
              Add your favourite canteen food to get started!
            </p>
            <Link
              to="/student/menu"
              className="mt-6 inline-block rounded-full bg-[#762B32] px-6 py-3 font-semibold text-white"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <img
                    src={getFoodImage(item)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_FOOD_IMAGE
                    }}
                    className="h-28 w-full rounded-2xl object-cover sm:w-28"
                  />

                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[#35191B]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#806D65]">
                      ₹{item.price} each
                    </p>

                    <div className="mt-4 flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="rounded-full border border-[#E8D8D0] p-2"
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={15} />
                      </button>

                      <span className="font-bold text-[#35191B]">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => addToCart(item)}
                        className="rounded-full border border-[#E8D8D0] p-2"
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:flex-col sm:items-end">
                    <p className="text-lg font-extrabold text-[#35191B]">
                      ₹{item.price * item.quantity}
                    </p>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="mt-3 flex items-center gap-1 text-sm font-semibold text-[#A64B5B]"
                    >
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-fit rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#35191B]">
                Order Summary
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#806D65]">
                <span>Total items</span>
                <span>{cartCount}</span>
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

              <Link
                to="/student/checkout"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#762B32] px-6 py-4 font-bold text-white transition hover:bg-[#5B2028]"
              >
                Proceed to Checkout <ArrowRight size={18} />
              </Link>

              <Link
                to="/student/menu"
                className="mt-4 block text-center text-sm font-semibold text-[#762B32]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
