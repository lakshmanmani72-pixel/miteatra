import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'

import StudentDashboard from './pages/student/StudentDashboard'
import Menu from './pages/student/Menu'
import Cart from './pages/student/Cart'
import Checkout from './pages/student/Checkout'
import OrderConfirmation from './pages/student/OrderConfirmation'
import OrderTracking from './pages/student/OrderTracking'
import OrderHistory from './pages/student/OrderHistory'

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StudentDashboard />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/menu" element={<Menu />} />
          <Route path="/student/cart" element={<Cart />} />
          <Route path="/student/checkout" element={<Checkout />} />
          <Route path="/student/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/student/track-order/:orderId" element={<OrderTracking />} />
          <Route path="/student/orders" element={<OrderHistory />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
