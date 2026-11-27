
import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Truck, ShieldCheck } from "lucide-react";
import { useShop } from "../context/ShopContext";

function Home() {
  const { products, loading } = useShop();

  const featured = products.filter((product) => product.isFeatured).slice(0, 4);

  return (
    <div>
      <section className="bg-[#edf4e8]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold tracking-wider text-green-800">
              PURE. NATURAL. WHOLESOME.
            </span>

            <h1 className="mt-7 text-5xl font-bold leading-tight text-[#244c35] md:text-6xl">
              Bring Home
              <span className="block text-[#b47737]">Nature's Best.</span>
            </h1>

            <p className="mt-6 max-w-lg leading-8 text-gray-600">
              Discover naturally wholesome essentials selected
              with care for your everyday kitchen.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#244c35] px-8 py-4 font-semibold text-white transition hover:bg-green-900"
            >
              Explore Collection <ArrowRight size={18} />
            </Link>

            <div className="mt-9 flex flex-wrap gap-6 text-sm text-green-900">
              <span className="flex items-center gap-2"><Leaf size={18}/> Natural selection</span>
              <span className="flex items-center gap-2"><Truck size={18}/> Careful delivery</span>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="flex h-80 w-80 items-center justify-center rounded-full bg-[#d8e8ce] text-9xl shadow-inner md:h-[420px] md:w-[420px]">
              🌿
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-green-700">
            Handpicked for you
          </p>
          <h2 className="mt-3 text-3xl font-bold text-green-900">
            Featured Products
          </h2>
        </div>

        {loading ? (
          <p className="py-12 text-center">Loading products...</p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <Link
                key={product._id}
                to={`/product/${product._id}`}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-48 items-center justify-center bg-green-50 text-7xl">
                  {product.category === "Honey" ? "🍯" : "🌿"}
                </div>
                <div className="p-5">
                  <p className="text-xs text-green-700">{product.category}</p>
                  <h3 className="mt-2 font-semibold">{product.name}</h3>
                  <p className="mt-3 text-lg font-bold text-green-900">₹{product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link to="/shop" className="font-semibold text-green-800 hover:underline">
            View All Products →
          </Link>
        </div>
      </section>

      <section className="bg-[#244c35] px-6 py-16 text-center text-white">
        <ShieldCheck className="mx-auto mb-4" size={38} />
        <h2 className="text-3xl font-bold">Goodness You Can Feel</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-green-100">
          Explore our collection of carefully selected essentials
          and bring a little more nature into your everyday life.
        </p>
      </section>
    </div>
  );
}

export default Home;
