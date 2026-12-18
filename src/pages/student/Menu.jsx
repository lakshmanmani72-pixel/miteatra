import { useMemo, useState } from 'react'
import StudentNavbar from '../../components/student/StudentNavbar'
import FoodCard from '../../components/student/FoodCard'
import CategoryFilter from '../../components/student/CategoryFilter'
import SearchBar from '../../components/student/SearchBar'

const menuItems = [
  {
    id: 1,
    name: 'Lemon Tea',
    description: 'Refreshing lemon-flavoured hot tea',
    price: 15,
    category: 'Beverages',
    tag: 'Refreshing',
    image: 'https://images.pexels.com/photos/9303149/pexels-photo-9303149.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 2,
    name: 'Tea',
    description: 'Classic freshly brewed tea',
    price: 15,
    category: 'Beverages',
    tag: 'Classic',
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600',
  },
  {
    id: 3,
    name: 'Coffee',
    description: 'Fresh hot coffee',
    price: 15,
    category: 'Beverages',
    tag: 'Popular',
    image: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 4,
    name: 'Hot Chocolate',
    description: 'Warm and creamy chocolate drink',
    price: 20,
    category: 'Beverages',
    tag: 'Special',
    image: 'https://d1w7312wesee68.cloudfront.net/9l-LBt9_hCFm_Qjqx8y6s3G2mPGboxlN9J452k0sc60/resize%3Afit%3A720%3A720/plain/s3%3A/toasttab/menu_service/restaurants/89bf67b3-328f-456b-8ef3-cb3e0599f2c3/MenuItem/f7388701-a3e5-4250-80bc-c16e4b331fc1.png',
  },
  {
    id: 5,
    name: 'Veg Puff',
    description: 'Crispy pastry filled with vegetables',
    price: 12,
    category: 'Snacks',
    tag: 'Crispy',
    image: 'https://spicecravings.com/wp-content/uploads/2019/01/Vegetable-Curry-Puff-1-500x500.jpg',
  },
  {
    id: 6,
    name: 'Egg Puff',
    description: 'Flaky puff pastry with egg filling',
    price: 18,
    category: 'Snacks',
    tag: 'Popular',
    image: 'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/egg_puff.jpg',
  },
  {
    id: 7,
    name: 'Jam Bun',
    description: 'Soft bun with sweet jam filling',
    price: 15,
    category: 'Snacks',
    tag: 'Sweet',
    image: 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2026/3/23/35e7a8d8-0111-4020-a996-43f5029f3056_46c8652d-76df-4dc6-9ed5-40053b928684.jpg',
  },
  {
    id: 8,
    name: 'Honey Bun',
    description: 'Soft and delicious honey bun',
    price: 20,
    category: 'Snacks',
    tag: 'Sweet',
    image: 'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/honey_bun.jpg',
  },
  {
    id: 9,
    name: 'Samosa',
    description: 'Golden crispy triangular snack',
    price: 10,
    category: 'Snacks',
    tag: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=800',
  },
  {
    id: 10,
    name: 'Veg Cutlet',
    description: 'Crispy vegetable cutlet',
    price: 12,
    category: 'Snacks',
    tag: 'Crispy',
    image: 'https://cf-img-a-in.tosshub.com/lingo/itml/images/story/202603/69aabe1bb129f-easy-veg-cutlet-recipe-064422713-16x9.jpg?size=690%3A388',
  },
  {
    id: 11,
    name: 'Chicken Cutlet',
    description: 'Delicious crispy chicken cutlet',
    price: 18,
    category: 'Snacks',
    tag: 'Special',
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600',
  },
  {
    id: 12,
    name: 'Vanilla Ice Cream',
    description: 'Smooth and creamy vanilla flavour',
    price: 10,
    category: 'Ice Cream',
    tag: 'Classic',
    image: 'https://arunicecreams.in/images/tubs/latest/CUPS-125ML-WITH-SCOOP-VANILLA.jpg',
  },
  {
    id: 13,
    name: 'Chocolate Ice Cream',
    description: 'Rich chocolate ice cream',
    price: 20,
    category: 'Ice Cream',
    tag: 'Chocolate',
    image: 'https://arunicecreams.in/images/tubs/latest/TUBS-500ML-WITH-SCOOP-CHOCOLATE.jpg',
  },
  {
    id: 14,
    name: 'Blueberry Ice Cream',
    description: 'Fruity blueberry ice cream',
    price: 30,
    category: 'Ice Cream',
    tag: 'Fruity',
    image: 'https://arunicecreams.in/images/tubs/latest/TUBS-1000ML-WITH-SCOOP-BLUEBERRY-CHEESE-DUET.jpg',
  },
  {
    id: 15,
    name: 'Butterscotch Ice Cream',
    description: 'Creamy butterscotch flavour',
    price: 40,
    category: 'Ice Cream',
    tag: 'Special',
    image: 'https://arunicecreams.in/images/tubs/latest/CUPS-125ML-WITH-SCOOP-BUTTERSCOTCH.jpg',
  },
  {
    id: 16,
    name: 'Black Forest Pastry',
    description: 'Chocolate pastry with creamy layers',
    price: 20,
    category: 'Desserts',
    tag: 'Sweet',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600',
  },
]

const categories = [
  'All',
  'Beverages',
  'Snacks',
  'Ice Cream',
  'Desserts',
]

function Menu() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [search, selectedCategory])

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

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
		id={item.id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                tag={item.tag}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E8D8D0] bg-white p-12 text-center">
            <h3 className="text-xl font-semibold text-[#3A111B]">
              No items found
            </h3>
            <p className="mt-2 text-[#8A7472]">
              Try searching for something else.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default Menu
