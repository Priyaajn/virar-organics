
import { Link } from "react-router-dom";
import {
  Leaf,
  Heart,
  Sprout,
  ShieldCheck,
  ArrowRight,
  Users,
  Globe,
} from "lucide-react";

function About() {
  const values = [
    {
      icon: <Leaf size={28} />,
      title: "Naturally Better",
      description:
        "We focus on natural products that make everyday living healthier and simpler.",
    },
    {
      icon: <ShieldCheck size={28} />,
      title: "Quality First",
      description:
        "We believe customers deserve carefully selected products and a reliable shopping experience.",
    },
    {
      icon: <Heart size={28} />,
      title: "Customer Care",
      description:
        "Your satisfaction matters. We aim to make every interaction simple and welcoming.",
    },
    {
      icon: <Sprout size={28} />,
      title: "Conscious Living",
      description:
        "We encourage thoughtful choices and a closer connection with nature.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="relative overflow-hidden bg-[#183d2b] px-5 py-24 text-center text-white">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-green-400/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-yellow-200/10 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <span className="inline-block rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#e4d5a2]">
            Our Story
          </span>
          <h1 className="mt-7 text-4xl font-bold leading-tight md:text-6xl">
            Bringing Nature
            <br />
            Closer to Your Home
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-green-100 md:text-lg">
            Virar Organics is built around a simple idea: make natural and
            organic essentials easier to discover and shop for.
          </p>
          <Link
            to="/shop"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[#d9c68d] px-7 py-3.5 font-semibold text-[#183d2b] transition hover:bg-white"
          >
            Discover Our Products <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            Who We Are
          </p>
          <h2 className="mt-4 text-3xl font-bold leading-tight text-[#183d2b] md:text-4xl">
            A little closer to a natural way of living.
          </h2>
          <p className="mt-6 leading-8 text-gray-600">
            We created Virar Organics to bring a thoughtful collection of
            everyday essentials together in one convenient place. From pantry
            favourites to natural household choices, our goal is to make
            discovering products easy.
          </p>
          <p className="mt-4 leading-8 text-gray-600">
            We believe good shopping should feel simple, transparent and
            dependable. That belief guides the experience we are building for
            every customer.
          </p>
        </div>

        <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-3xl bg-[#e9eddf] p-10">
          <div className="absolute left-8 top-8 h-24 w-24 rounded-full bg-[#d9c68d]/50 blur-2xl" />
          <div className="relative text-center">
            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-white shadow-lg">
              <Sprout size={76} strokeWidth={1.3} className="text-[#244d35]" />
            </div>
            <p className="mt-6 text-2xl font-bold text-[#183d2b]">
              Choose Natural
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Live thoughtfully. Shop consciously.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
              What Matters to Us
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#183d2b] md:text-4xl">
              Our Values
            </h2>
            <p className="mt-4 leading-7 text-gray-500">
              The principles behind the Virar Organics shopping experience.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-gray-100 bg-[#fafaf5] p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#e7eddf] text-[#244d35]">
                  {value.icon}
                </div>
                <h3 className="text-lg font-bold text-[#183d2b]">
                  {value.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#e9eddf] p-7 text-center">
          <Sprout size={30} className="mx-auto text-green-800" />
          <h3 className="mt-4 font-bold text-[#183d2b]">Natural Choices</h3>
          <p className="mt-2 text-sm text-gray-600">
            Explore products for everyday living.
          </p>
        </div>
        <div className="rounded-2xl bg-[#f1ead8] p-7 text-center">
          <Users size={30} className="mx-auto text-[#806b37]" />
          <h3 className="mt-4 font-bold text-[#183d2b]">Customer Focus</h3>
          <p className="mt-2 text-sm text-gray-600">
            A shopping experience designed around you.
          </p>
        </div>
        <div className="rounded-2xl bg-[#e9eddf] p-7 text-center">
          <Globe size={30} className="mx-auto text-green-800" />
          <h3 className="mt-4 font-bold text-[#183d2b]">Thoughtful Living</h3>
          <p className="mt-2 text-sm text-gray-600">
            Small choices can make everyday life better.
          </p>
        </div>
      </section>
    </div>
  );
}

export default About;
