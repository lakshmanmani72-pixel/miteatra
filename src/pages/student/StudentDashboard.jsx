import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Coffee, Utensils, Clock3 } from 'lucide-react'
import StudentNavbar from '../../components/student/StudentNavbar'
import FoodCard from '../../components/student/FoodCard'
import LiveQueueStrip from '../../components/student/LiveQueueStrip'
import { getAvailableMenuItems } from '../../services/menuService'
import { useLiveQueue } from '../../hooks/useLiveQueue'
import { getFoodImage } from '../../utils/foodImages'
import '../../components/student/StudentTheme.css'

export default function StudentDashboard() {
  const [popularFoods, setPopularFoods] = useState([])
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [menuError, setMenuError] = useState('')
  const { ready, preparing, waiting, nextToken, loading: queueLoading } = useLiveQueue()

  useEffect(() => {
    let active = true

    async function loadPopularFoods() {
      try {
        const items = await getAvailableMenuItems()
        if (active) {
          setPopularFoods((items || []).slice(0, 4))
          setMenuError('')
        }
      } catch (err) {
        if (active) {
          setMenuError(err.message || 'Unable to load menu items.')
        }
      } finally {
        if (active) setLoadingMenu(false)
      }
    }

    loadPopularFoods()

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="student-theme min-h-screen overflow-x-hidden">
      <StudentNavbar />

      <main className="mx-auto w-full max-w-[1280px] px-4 pb-14 pt-6 sm:px-7 sm:pt-9 lg:px-10">

        {/* Welcome section */}
        <section className="grid items-center gap-8 overflow-hidden border-b border-[#D9BFA8] pb-9 sm:pb-12 lg:grid-cols-2 lg:gap-12">

          <div className="order-2 lg:order-1">
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-[#762B32]">
              MIT · CAMPUS CANTEEN
            </p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="editorial-heading max-w-xl text-4xl leading-tight text-[#35191B] sm:text-5xl lg:text-6xl"
            >
              Hungry between classes?
              <span className="mt-1 block italic text-[#A85D57]">
                We&apos;ve got you.
              </span>
            </motion.h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#806D65] sm:text-base">
              Long lecture? Short break? Whatever your day looks like,
              find something good to eat at the MIT canteen.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/student/menu"
                className="inline-flex min-h-12 items-center gap-3 bg-[#762B32] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#35191B]"
              >
                Explore the menu
                <ArrowRight size={17} />
              </Link>

              <span className="text-xs text-[#806D65]">
                Snacks, drinks &amp; more
              </span>
            </div>

            <p className="mt-8 text-xs text-[#806D65]">
              Good food makes college days better. :)
            </p>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1100"
                alt="A cup of freshly prepared coffee"
                className="h-[230px] w-full object-cover sm:h-[330px] lg:h-[390px]"
              />
              <div className="absolute bottom-0 left-0 bg-[#35191B] px-4 py-3 text-white sm:px-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D9BFA8]">
                  Your campus food stop
                </p>
                <p className="mt-1 text-sm font-semibold">
                  Welcome to MITEATRA
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick information */}
        <section className="grid grid-cols-1 border-b border-[#D9BFA8] py-5 sm:grid-cols-3">

          <div className="flex items-center gap-3 border-b border-[#D9BFA8] py-4 sm:border-b-0 sm:border-r sm:px-4 sm:first:pl-0">
            <Coffee size={21} className="shrink-0 text-[#762B32]" />
            <div>
              <p className="text-sm font-bold text-[#35191B]">Your canteen favourites</p>
              <p className="mt-1 text-xs text-[#806D65]">All in one menu</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-b border-[#D9BFA8] py-4 sm:border-b-0 sm:border-r sm:px-5">
            <Utensils size={21} className="shrink-0 text-[#762B32]" />
            <div>
              <p className="text-sm font-bold text-[#35191B]">Easy food ordering</p>
              <p className="mt-1 text-xs text-[#806D65]">Choose what you like</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-4 sm:px-5">
            <Clock3 size={21} className="shrink-0 text-[#762B32]" />
            <div>
              <p className="text-sm font-bold text-[#35191B]">Order at your pace</p>
              <p className="mt-1 text-xs text-[#806D65]">Check your order status</p>
            </div>
          </div>
        </section>

        <LiveQueueStrip
          ready={ready}
          preparing={preparing}
          waiting={waiting}
          nextToken={nextToken}
          loading={queueLoading}
        />

        {/* Popular food */}
        <section className="pt-10 sm:pt-14">

          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#762B32]">
                FROM OUR CANTEEN
              </p>

              <h2 className="editorial-heading text-3xl text-[#35191B] sm:text-4xl">
                What are you craving?
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#806D65]">
                A few favourites to get your break started.
              </p>
            </div>

            <Link
              to="/student/menu"
              className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-[#762B32] hover:text-[#35191B] sm:self-auto"
            >
              See all items
              <ArrowRight size={16} />
            </Link>
          </div>

          {loadingMenu ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-80 animate-pulse rounded-3xl border border-[#E8D8D0] bg-white/70"
                />
              ))}
            </div>
          ) : menuError ? (
            <div className="rounded-3xl border border-[#E8D8D0] bg-white p-10 text-center">
              <p className="text-base font-semibold text-red-600">{menuError}</p>
            </div>
          ) : popularFoods.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {popularFoods.map((food, index) => (
                <motion.div
                  key={food.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                >
                  <FoodCard
                    id={food.id}
                    name={food.name || food.item_name}
                    description={food.description}
                    price={food.price}
                    image={getFoodImage(food)}
                    tag={food.tag || 'Fresh'}
                    isAvailable={
                      food.is_available !== false && food.available !== false
                    }
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#E8D8D0] bg-white p-10 text-center">
              <p className="text-base font-semibold text-[#35191B]">
                No menu items in Supabase yet.
              </p>
              <Link
                to="/student/menu"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#762B32]"
              >
                Check full menu <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-14 border-t border-[#D9BFA8] pt-6">
          <div className="flex flex-col gap-2 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p className="text-sm font-extrabold tracking-wide text-[#35191B]">
              MITEATRA
            </p>
            <p className="text-xs text-[#806D65]">
              A student-built idea for better campus breaks.
            </p>
            <p className="text-xs text-[#806D65]">
              Made at MIT, Chromepet.
            </p>
          </div>
        </footer>

      </main>
    </div>
  )
}
