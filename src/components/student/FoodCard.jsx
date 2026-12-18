import { Plus, Check } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../../context/CartContext'

export default function FoodCard({ id, name, description, price, image, tag }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addToCart({ id, name, description, price, image, tag })
    setAdded(true)

    setTimeout(() => setAdded(false), 1000)
  }

  return (
    <div className="group overflow-hidden rounded-3xl border border-[#E8D8D0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {tag && (
          <span className="absolute left-4 top-4 rounded-full bg-[#F7F0EA] px-3 py-1 text-xs font-bold text-[#8F3043]">
            {tag}
          </span>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-[#3A111B]">{name}</h3>

        <p className="mt-1 min-h-10 text-sm text-[#8A7472]">
          {description}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-xl font-extrabold text-[#3A111B]">
            ₹{price}
          </span>

          <button
            onClick={handleAdd}
            className={`flex h-10 w-10 items-center justify-center rounded-full text-white transition-all ${
              added
                ? 'bg-green-600'
                : 'bg-[#6B1F2B] hover:bg-[#3A111B]'
            }`}
            aria-label={`Add ${name} to cart`}
          >
            {added ? <Check size={18} /> : <Plus size={18} />}
          </button>
        </div>
      </div>
    </div>
  )
}
