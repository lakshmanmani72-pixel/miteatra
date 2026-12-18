import { useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import FoodCard from '../../components/student/FoodCard'
import CategoryFilter from '../../components/student/CategoryFilter'
import SearchBar from '../../components/student/SearchBar'
import { getAvailableMenuItems, getCategories } from '../../services/menuService'
import { getFoodImage } from '../../utils/foodImages'

function Menu() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [menuItems, setMenuItems] = useState([])
  const [categoryList, setCategoryList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMenu() {
      const [catsResult, itemsResult] = await Promise.allSettled([
        getCategories(),
        getAvailableMenuItems(),
      ])

      if (!active) return

      if (catsResult.status === 'fulfilled') {
        setCategoryList(catsResult.value || [])
      }

      if (itemsResult.status === 'fulfilled') {
        setMenuItems(itemsResult.value || [])
        setError('')
      } else {
        setError(
          itemsResult.reason?.message || 'Unable to load menu items.'
        )
      }

      setLoading(false)
    }

    loadMenu()

    return () => {
      active = false
    }
  }, [])

  const categoryNameById = useMemo(() => {
    const map = new Map()
    categoryList.forEach((cat) => {
      map.set(cat.id, cat.name)
    })
    return map
  }, [categoryList])

  const categories = useMemo(() => {
    const namesFromTable = categoryList.map((cat) => cat.name).filter(Boolean)
    if (namesFromTable.length > 0) {
      return ['All', ...namesFromTable]
    }
    const namesFromItems = Array.from(
      new Set(
        menuItems
          .map((item) => item.category || item.category_name)
          .filter(Boolean)
      )
    )
    return ['All', ...namesFromItems]
  }, [categoryList, menuItems])

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()

    return menuItems.filter((item) => {
      const itemName = item.name || item.item_name || ''
      const itemCategoryName =
        categoryNameById.get(item.category_id) ||
        item.category ||
        item.category_name ||
        ''

      const matchesSearch =
        !query ||
        itemName.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)

      const matchesCategory =
        selectedCategory === 'All' || itemCategoryName === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [menuItems, categoryNameById, search, selectedCategory])

  return (
    <div className="min-h-screen bg-[#F7F0EA]">
      <StudentNavbar />

      <main className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#8F3043]">
            Fresh from our canteen
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-[#3A111B] md:text-5xl">
            Explore the Menu<span className="text-[#8F3043]">.</span>
          </h1>

          <p className="mt-3 max-w-xl text-[#8A7472]">
            Your campus favourites, freshly served. Pick your food and enjoy
            your break.
          </p>
        </div>

        <div className="mb-8 max-w-xl">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="mb-10">
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#3A111B]">
            {selectedCategory === 'All' ? 'Our Menu' : selectedCategory}
          </h2>

          <p className="text-sm text-[#8A7472]">
            {filteredItems.length} items
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E8D8D0] bg-white p-12 text-center">
            <RefreshCw className="mx-auto animate-spin text-[#8F3043]" />
            <p className="mt-4 text-[#8A7472]">Loading canteen menu...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[#E8D8D0] bg-white p-12 text-center">
            <p className="text-red-600 font-semibold">{error}</p>
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => {
              const categoryLabel =
                categoryNameById.get(item.category_id) ||
                item.category ||
                item.category_name

              return (
                <FoodCard
                  key={item.id}
                  id={item.id}
                  name={item.name || item.item_name}
                  description={item.description}
                  price={item.price}
                  image={getFoodImage(item, categoryLabel)}
                  tag={item.tag || categoryLabel}
                  isAvailable={
                    item.is_available !== false && item.available !== false
                  }
                />
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E8D8D0] bg-white p-12 text-center">
            <h3 className="text-xl font-semibold text-[#3A111B]">
              {menuItems.length === 0
                ? 'No menu items in Supabase yet'
                : 'No items found'}
            </h3>
            <p className="mt-2 text-[#8A7472]">
              {menuItems.length === 0
                ? 'Add items from the Admin Menu Management / Add Food page or seed your Supabase menu_items table.'
                : 'Try searching for something else.'}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default Menu
