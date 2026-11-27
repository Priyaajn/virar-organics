
import { Link } from "react-router-dom";
import { Leaf, ArrowLeft } from "lucide-react";

function NotFound() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#fafaf5] px-5">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#e9eddf]">
          <Leaf size={48} className="text-[#244d35]" />
        </div>

        <p className="mt-8 text-sm font-bold uppercase tracking-[0.25em] text-green-700">
          Page Not Found
        </p>

        <h1 className="mt-3 text-7xl font-bold text-[#183d2b]">404</h1>

        <h2 className="mt-4 text-2xl font-bold text-gray-800">
          Looks like you've wandered off the path.
        </h2>

        <p className="mt-4 leading-7 text-gray-500">
          The page you're looking for may have moved or doesn't exist.
          Let's take you back to Virar Organics.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#244d35] px-7 py-3.5 font-semibold text-white transition hover:bg-[#183d2b]"
        >
          <ArrowLeft size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
