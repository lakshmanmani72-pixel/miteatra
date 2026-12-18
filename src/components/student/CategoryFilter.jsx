export default function CategoryFilter({ categories = ['All', 'Beverages', 'Snacks', 'Ice Cream', 'Desserts'], selected, onSelect }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelect(category)}
          className={`px-5 py-3 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
            selected === category
              ? 'bg-[#3A111B] text-white'
              : 'bg-white text-[#6E5558] border border-[#E8D8D0] hover:border-[#8F3043]'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
