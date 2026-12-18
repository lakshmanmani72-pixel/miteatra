import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'

import Auth from './pages/auth/Auth'
import StudentDashboard from './pages/student/StudentDashboard'
import Menu from './pages/student/Menu'
import Cart from './pages/student/Cart'
import Checkout from './pages/student/Checkout'
import OrderConfirmation from './pages/student/OrderConfirmation'
import OrderTracking from './pages/student/OrderTracking'
import OrderHistory from './pages/student/OrderHistory'

import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import OrderManagement from './pages/admin/OrderManagement'
import MenuManagement from './pages/admin/MenuManagement'
import AddFood from './pages/admin/AddFood'
import Analytics from './pages/admin/Analytics'
import KitchenDisplay from './pages/kitchen/KitchenDisplay'

function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3E9DC] text-[#702632] font-bold">
      Loading MITEATRA...
    </div>
  )
}

function PublicStudentAuth({ initialMode = 'login' }) {
  const { user, role, loading } = useAuth()

  if (loading) return <FullPageLoader />
  if (user) {
    return <Navigate to={role === 'admin' ? '/admin' : '/student'} replace />
  }

  return <Auth key={initialMode} initialMode={initialMode} />
}

function PublicAdminAuth() {
  const { user, role, loading } = useAuth()

  if (loading) return <FullPageLoader />
  if (user && role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return <AdminLogin />
}

function ProtectedStudentRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/" replace />

  return children
}

function ProtectedAdminRoute({ children }) {
  const { user, role, loading } = useAuth()

  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/admin/login" replace />
  if (role !== 'admin') return <Navigate to="/student" replace />

  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Initial screen for unauthenticated users */}
      <Route path="/" element={<PublicStudentAuth />} />
      <Route path="/auth" element={<PublicStudentAuth />} />
      <Route path="/login" element={<PublicStudentAuth />} />
      <Route path="/register" element={<PublicStudentAuth initialMode="register" />} />

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedStudentRoute>
            <StudentDashboard />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/menu"
        element={
          <ProtectedStudentRoute>
            <Menu />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/cart"
        element={
          <ProtectedStudentRoute>
            <Cart />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/checkout"
        element={
          <ProtectedStudentRoute>
            <Checkout />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/order-confirmation"
        element={
          <ProtectedStudentRoute>
            <OrderConfirmation />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/track-order/:orderId"
        element={
          <ProtectedStudentRoute>
            <OrderTracking />
          </ProtectedStudentRoute>
        }
      />
      <Route
        path="/student/orders"
        element={
          <ProtectedStudentRoute>
            <OrderHistory />
          </ProtectedStudentRoute>
        }
      />

      {/* Admin Login */}
      <Route path="/admin/login" element={<PublicAdminAuth />} />

      {/* Protected Admin & Kitchen Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="kitchen" element={<KitchenDisplay />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="add-food" element={<AddFood />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>

      <Route
        path="/kitchen"
        element={
          <ProtectedAdminRoute>
            <KitchenDisplay />
          </ProtectedAdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
