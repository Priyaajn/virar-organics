
import { Link } from "react-router-dom";
import {
  Leaf,
  Heart,
  Sprout,
  ShieldCheck,
  ArrowRight,
  Users,
  Globe,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "Naturally Better",
    description:
      "We focus on natural products that make everyday living healthier and simpler.",
  },
  {
    icon: ShieldCheck,
    title: "Quality First",
    description:
      "We believe customers deserve carefully selected products and a reliable shopping experience.",
  },
  {
    icon: Heart,
    title: "Customer Care",
    description:
      "Your satisfaction matters. We aim to make every interaction simple and welcoming.",
  },
  {
    icon: Sprout,
    title: "Conscious Living",
    description:
      "We encourage thoughtful choices and a closer connection with nature.",
  },
];

function About() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fafaf5]">

      {/* HERO SECTION */}
      <section className="relative isolate flex min-h-[540px] items-center overflow-hidden bg-[#183d2b] px-5 py-24 text-white">

        <div className="absolute inset-0 -z-10 opacity-20">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border-[55px] border-[#d9c68d]" />
          <div className="absolute -bottom-48 -left-20 h-[450px] w-[450px] rounded-full border-[65px] border-green-300" />
        </div>

        <div className="absolute right-[12%] top-24 hidden text-[#d9c68d]/20 lg:block">
          <Sprout size={190} strokeWidth={0.7} />
        </div>

        <div className="relative mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d9c68d]/40 bg-white/5 px-5 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#e8d7a5]">
              <Leaf size={15} />
              Our Story
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Bringing Nature
              <span className="mt-2 block text-[#d9c68d]">
                Closer to Home.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-green-100 sm:text-lg">
              Discover a thoughtful collection of natural and organic
              essentials designed to bring simplicity, freshness and
              goodness into everyday living.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 rounded-full bg-[#d9c68d] px-8 py-4 font-bold text-[#183d2b] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                Explore Our Collection
                <ArrowRight size={19} />
              </Link>

              <a
                href="#our-story"
                className="inline-flex items-center rounded-full border border-white/30 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Discover Our Story
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-green-100">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#d9c68d]" />
                Thoughtful Choices
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#d9c68d]" />
                Everyday Essentials
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section
        id="our-story"
        className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-28"
      >
        <div className="relative">

          <div className="absolute -left-5 -top-5 h-28 w-28 rounded-full bg-[#e7eddf]" />

          <div className="relative overflow-hidden rounded-[30px] bg-[#e9eddf] p-3 shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=85"
              alt="Fresh natural produce and organic groceries"
              className="h-[340px] w-full rounded-[24px] object-cover sm:h-[450px]"
              loading="lazy"
            />

            <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/40 bg-white/90 p-5 shadow-lg backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e9eddf] text-[#244d35]">
                  <Sprout size={26} />
                </div>
                <div>
                  <p className="font-bold text-[#183d2b]">
                    Choose Natural
                  </p>
                  <p className="text-sm text-gray-500">
                    Live thoughtfully. Shop consciously.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-6 -right-4 -z-10 h-32 w-32 rounded-full bg-[#d9c68d]/50 blur-2xl" />
        </div>

        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="h-[2px] w-10 bg-[#b89b51]" />
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-green-800">
              Who We Are
            </p>
          </div>

          <h2 className="text-4xl font-extrabold leading-tight text-[#183d2b] sm:text-5xl">
            A little closer to a
            <span className="text-[#9c884f]"> natural </span>
            way of living.
          </h2>

          <p className="mt-7 text-base leading-8 text-gray-600">
            We created Virar Organics to bring a thoughtful collection
            of everyday essentials together in one convenient place.
            From pantry favourites to natural household choices, our
            goal is to make discovering products easy.
          </p>

          <p className="mt-5 text-base leading-8 text-gray-600">
            We believe good shopping should feel simple, transparent
            and dependable. That belief guides the experience we are
            building for every customer.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "A convenient shopping experience",
              "Thoughtfully presented product collections",
              "Customer-focused service and support",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2
                  size={20}
                  className="shrink-0 text-green-700"
                />
                <span className="text-sm font-medium text-gray-700">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/shop"
            className="mt-9 inline-flex items-center gap-2 font-bold text-[#244d35] transition hover:gap-4"
          >
            Explore our products
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* VALUES */}
      <section className="relative bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[#e9eddf]/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e9eddf] px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-green-800">
              <Sparkles size={15} />
              What Matters to Us
            </span>

            <h2 className="mt-6 text-4xl font-extrabold text-[#183d2b] sm:text-5xl">
              Our Values
            </h2>

            <p className="mt-5 leading-8 text-gray-500">
              The principles behind the Virar Organics shopping
              experience and the way we want to serve our customers.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="group rounded-[26px] border border-[#e9eddf] bg-[#fafaf5] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#c7d4bd] hover:shadow-xl"
                >
                  <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9eddf] text-[#244d35] transition duration-300 group-hover:bg-[#244d35] group-hover:text-white">
                    <Icon size={30} strokeWidth={1.7} />
                  </div>

                  <span className="text-xs font-bold tracking-widest text-[#b29a5d]">
                    0{index + 1}
                  </span>

                  <h3 className="mt-3 text-xl font-bold text-[#183d2b]">
                    {value.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-gray-600">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BRAND PHILOSOPHY */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-6 md:grid-cols-3">

          <div className="rounded-[26px] bg-[#e9eddf] p-8 transition hover:shadow-lg">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-green-800">
              <Sprout size={29} />
            </div>
            <h3 className="mt-7 text-xl font-bold text-[#183d2b]">
              Natural Choices
            </h3>
            <p className="mt-3 text-sm leading-7 text-gray-600">
              Explore a collection of products for more thoughtful
              everyday living.
            </p>
          </div>

          <div className="rounded-[26px] bg-[#f1ead8] p-8 transition hover:shadow-lg">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#806b37]">
              <Users size={29} />
            </div>
            <h3 className="mt-7 text-xl font-bold text-[#183d2b]">
              Customer Focus
            </h3>
            <p className="mt-3 text-sm leading-7 text-gray-600">
              A simple and welcoming shopping experience designed
              around customer needs.
            </p>
          </div>

          <div className="rounded-[26px] bg-[#e9eddf] p-8 transition hover:shadow-lg">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-green-800">
              <Globe size={29} />
            </div>
            <h3 className="mt-7 text-xl font-bold text-[#183d2b]">
              Thoughtful Living
            </h3>
            <p className="mt-3 text-sm leading-7 text-gray-600">
              We believe small, conscious choices can make everyday
              life more meaningful.
            </p>
          </div>

        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-5 pb-20 sm:px-8 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#183d2b] px-7 py-16 text-center text-white shadow-xl sm:px-14 sm:py-20">

          <div className="absolute -left-20 -top-28 h-72 w-72 rounded-full border-[45px] border-white/5" />
          <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full border-[55px] border-[#d9c68d]/10" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-[#e8d7a5]">
              <Leaf size={32} />
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#e8d7a5]">
              Your Natural Journey Starts Here
            </p>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">
              Make room for
              <span className="block text-[#d9c68d]">
                better everyday choices.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-green-100 sm:text-base">
              Discover the Virar Organics collection and find
              thoughtful essentials for your home.
            </p>

            <Link
              to="/shop"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#d9c68d] px-9 py-4 font-bold text-[#183d2b] transition duration-300 hover:-translate-y-1 hover:bg-white"
            >
              Shop Now
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}

export default About;
