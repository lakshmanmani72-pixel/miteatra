import { Search, X } from 'lucide-react'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="flex items-center gap-3 bg-white border border-[#E8D8D0] rounded-2xl px-5 py-4 focus-within:border-[#8F3043] transition-colors">
      <Search size={20} className="text-[#8A7472] shrink-0" />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search dosa, biryani, coffee..."
        className="w-full bg-transparent outline-none text-[#3A111B] placeholder:text-[#B69FA0]"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="text-[#8A7472] hover:text-[#8F3043]"
        >
          <X size={18} />
        </button>
      )}
    </div>
  )
}
