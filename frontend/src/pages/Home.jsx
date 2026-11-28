
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useShop } from "../context/ShopContext";

function ProductImage({ product, className = "" }) {
  const image = product?.images?.[0];

  return (
    <div className={`relative overflow-hidden bg-[#f1f3e9] ${className}`}>
      {image ? (
        <img
          src={image}
          alt={product?.name || "Organic product"}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-5xl text-[#829078]">
          <img
  src="/favicon.png"
  alt="Virar Organics"
  className="h-10 w-10 object-contain"
/>
        </div>
      )}
    </div>
  );
}

function Home() {
  const { products = [], loading } = useShop();

  const featured = products
    .filter((product) => product.isFeatured)
    .slice(0, 4);

  // Use actual uploaded product images in the homepage hero.
  const heroProducts = products
    .filter(
      (product) =>
        product.isActive !== false &&
        Array.isArray(product.images) &&
        product.images.length > 0
    )
    .slice(0, 3);

  const heroMain = heroProducts[0];
  const heroSecond = heroProducts[1];
  const heroThird = heroProducts[2];

  return (
    <div className="overflow-hidden bg-[#fbfaf6]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f7f6ed] via-[#f2f5e9] to-[#e8efdf]">
        {/* Soft decorative background */}
        <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-[#dce8d1]/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#e6dfc7]/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:gap-10 md:py-24 lg:py-28">
          {/* LEFT CONTENT */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#dce5d3] bg-white/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.19em] text-[#55764d] shadow-sm">
              <Leaf size={14} />
              Pure. Natural. Wholesome.
            </div>

            <h1 className="mt-7 max-w-xl font-serif text-[46px] font-medium leading-[1.08] tracking-tight text-[#244c35] sm:text-6xl lg:text-[68px]">
              Bring Home
              <span className="mt-1 block italic text-[#9a9f78]">
                Nature's Best.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#687368] sm:text-base sm:leading-8">
              Discover naturally wholesome essentials selected
              with care for your everyday kitchen. Good food,
              honest ingredients and a little more goodness in
              every day.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-3 rounded-full bg-[#244c35] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#244c35]/15 transition duration-300 hover:-translate-y-1 hover:bg-[#183b29]"
              >
                Explore Collection
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <span className="flex items-center gap-2 text-xs font-medium text-[#66805f]">
                <Sparkles size={15} />
                Goodness from nature
              </span>
            </div>

            {/* Trust highlights */}
            <div className="mt-12 grid max-w-md grid-cols-3 border-t border-[#d9dfd1] pt-6">
              <div>
                <p className="font-serif text-2xl text-[#244c35]">100%</p>
                <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-[#839080]">
                  Natural goodness
                </p>
              </div>

              <div className="border-l border-[#d9dfd1] pl-5">
                <p className="font-serif text-2xl text-[#244c35]">Fresh</p>
                <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-[#839080]">
                  Carefully selected
                </p>
              </div>

              <div className="border-l border-[#d9dfd1] pl-5">
                <p className="font-serif text-2xl text-[#244c35]">Pure</p>
                <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-[#839080]">
                  Everyday essentials
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT PRODUCT SHOWCASE */}
          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="relative rounded-[32px] border border-white/80 bg-white/45 p-3 shadow-[0_25px_70px_rgba(49,75,43,0.12)] backdrop-blur-sm sm:p-4">
              <div className="relative h-[370px] overflow-hidden rounded-[25px] bg-[#e7eddd] sm:h-[450px]">
                {heroMain ? (
                  <ProductImage
                    product={heroMain}
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-4 text-[#66805f]">
                    <Leaf size={65} strokeWidth={1} />
                    <p className="font-serif text-xl">
                      Goodness from Nature
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#172c1d]/65 via-[#172c1d]/15 to-transparent p-6 pt-20">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/80">
                    Carefully selected
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-white sm:text-3xl">
                    A little closer to nature.
                  </h2>
                </div>
              </div>

              {/* Floating product card */}
              {heroSecond && (
                <Link
                  to={`/product/${heroSecond._id}`}
                  className="absolute -bottom-5 -left-4 flex w-[190px] items-center gap-3 rounded-2xl border border-[#eeeee5] bg-white p-3 shadow-xl transition hover:-translate-y-1 sm:-left-8 sm:w-[220px]"
                >
                  <ProductImage
                    product={heroSecond}
                    className="h-16 w-16 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-[#8a9a7c]">
                      Our collection
                    </p>
                    <p className="mt-1 truncate text-xs font-semibold text-[#294a34]">
                      {heroSecond.name}
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#54744d]">
                      {`₹${heroSecond.price}`}
                    </p>
                  </div>
                </Link>
              )}

              {heroThird && (
                <Link
                  to={`/product/${heroThird._id}`}
                  className="absolute -right-3 top-8 hidden w-[155px] items-center gap-2 rounded-2xl border border-white bg-white p-2.5 shadow-lg transition hover:-translate-y-1 sm:flex"
                >
                  <ProductImage
                    product={heroThird}
                    className="h-12 w-12 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-[#294a34]">
                      {heroThird.name}
                    </p>
                    <p className="mt-1 text-[10px] text-[#829078]">
                      Explore product
                    </p>
                  </div>
                </Link>
              )}
            </div>

            <div className="pointer-events-none absolute -bottom-12 -right-5 -z-0 h-32 w-32 rounded-full border border-[#cdd9bf]/60" />
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col items-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.23em] text-[#829078]">
            Handpicked for you
          </span>

          <h2 className="mt-3 font-serif text-3xl font-medium text-[#244c35] sm:text-4xl">
            Featured Products
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
            Thoughtfully selected everyday essentials, bringing
            natural goodness to your home.
          </p>

          <div className="mt-4 h-px w-14 bg-[#b5c4a5]" />
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-gray-500">
            Loading products...
          </p>
        ) : featured.length === 0 ? (
          <div className="py-16 text-center">
            <Leaf className="mx-auto mb-3 text-[#8b9c7d]" size={32} />
            <p className="text-sm text-gray-500">
              Featured products will appear here soon.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <Link
                key={product._id}
                to={`/product/${product._id}`}
                className="group overflow-hidden rounded-2xl border border-[#eceee7] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(35,65,43,0.09)]"
              >
                <div className="relative h-56 overflow-hidden bg-[#f2f4ec]">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#8b9c7d]">
                      <Leaf size={45} strokeWidth={1.2} />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#55764d] backdrop-blur">
                    {product.category}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="truncate text-sm font-semibold text-[#304b35] transition group-hover:text-[#668354]">
                    {product.name}
                  </h3>

                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-lg font-semibold text-[#244c35]">
                      ₹{product.price}
                    </p>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf3e8] text-[#55764d] transition group-hover:bg-[#244c35] group-hover:text-white">
                      <ArrowRight size={16} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-[#cbd8c2] px-6 py-3 text-xs font-semibold text-[#365b3d] transition hover:bg-[#244c35] hover:text-white"
          >
            View All Products
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* BRAND PROMISE */}
      <section className="relative overflow-hidden bg-[#244c35] px-5 py-16 text-center text-white sm:py-20">
        <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-[#d8e5c8]">
            <ShieldCheck size={29} />
          </div>

          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c5d5b8]">
            The Virar Organics promise
          </p>

          <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
            Goodness You Can Feel
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-green-100/80">
            Explore our collection of carefully selected essentials
            and bring a little more nature into your everyday life.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f4f3e9] px-7 py-3.5 text-sm font-semibold text-[#244c35] transition hover:bg-white"
          >
            Discover Our Products
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
