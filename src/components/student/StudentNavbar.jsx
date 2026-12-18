import { ShoppingBag, UserRound, Utensils } from 'lucide-react'
import { useCart } from '../../context/CartContext'

export default function StudentNavbar() {
  const { cartCount } = useCart()

  return (
    <nav className="w-full bg-[#F7F0EA] border-b border-[#E8D8D0]">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#8F3043] rounded-xl flex items-center justify-center">
            <Utensils className="text-white" size={22} />
          </div>
          <span className="text-2xl font-black tracking-tight text-[#3A111B]">
            MITEATRA<span className="text-[#8F3043]">.</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-9 text-sm font-semibold text-[#6E5558]">
          <a href="/" className="hover:text-[#8F3043]">Home</a>
          <a href="/student/menu" className="hover:text-[#8F3043]">Explore Menu</a>
          <a href="/student/orders" className="hover:text-[#8F3043]">My Orders</a>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="/student/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative rounded-full p-2 transition hover:bg-[#E8D8D0]"
          >
            <ShoppingBag size={21} className="text-[#3A111B]" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8F3043] px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </a>

          <button
            aria-label="Student profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8D8D0]"
          >
            <UserRound size={20} className="text-[#3A111B]" />
          </button>
        </div>
      </div>
    </nav>
  )
}