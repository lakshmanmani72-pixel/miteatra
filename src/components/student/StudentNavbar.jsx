import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, ShoppingBag, UserRound, Utensils, Menu, X } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { logoutStudent } from '../../services/authService'

export default function StudentNavbar() {
  const { cartCount } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || 'Student'
  const displayEmail = profile?.email || user?.email || ''

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logoutStudent()
      setProfileOpen(false)
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      setLoggingOut(false)
    }
  }

  const navLinks = [
    { label: 'Home', to: '/student' },
    { label: 'Explore Menu', to: '/student/menu' },
    { label: 'My Orders', to: '/student/orders' },
  ]

  return (
    <nav className="relative w-full bg-[#F7F0EA] border-b border-[#E8D8D0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between">
        <Link to="/student" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#8F3043] rounded-xl flex items-center justify-center">
            <Utensils className="text-white" size={22} />
          </div>
          <span className="text-2xl font-black tracking-tight text-[#3A111B]">
            MITEATRA<span className="text-[#8F3043]">.</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-9 text-sm font-semibold text-[#6E5558]">
          {navLinks.map((item) => {
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={active ? 'text-[#8F3043] font-bold' : 'hover:text-[#8F3043]'}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/student/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative rounded-full p-2 transition hover:bg-[#E8D8D0]"
          >
            <ShoppingBag size={21} className="text-[#3A111B]" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8F3043] px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-label="Student profile"
              aria-expanded={profileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8D8D0] transition hover:bg-[#D9BFA8]"
            >
              <UserRound size={20} className="text-[#3A111B]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E8D8D0] bg-white p-4 shadow-lg z-50">
                <p className="text-sm font-bold text-[#3A111B] truncate">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="text-xs text-[#806D65] truncate mt-0.5">
                    {displayEmail}
                  </p>
                )}

                <div className="my-3 border-t border-[#E8D8D0]" />

                <Link
                  to="/student/orders"
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-lg px-2 py-2 text-sm font-semibold text-[#3A111B] hover:bg-[#F7F0EA]"
                >
                  My Orders
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[#702632] hover:bg-[#FDECEC]"
                >
                  <LogOut size={16} />
                  {loggingOut ? 'Signing out...' : 'Sign out'}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-lg p-2 text-[#3A111B] hover:bg-[#E8D8D0]"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8D8D0] bg-[#FFF9F2] px-4 py-3 flex flex-col gap-2">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#3A111B] hover:bg-[#F3E9DC]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
