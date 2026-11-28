
import { Link } from "react-router-dom";
import {
  Leaf,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#183526] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link to="/" className="flex items-center gap-2">
            <Leaf size={27} />
            <h2 className="text-xl font-bold">Virar Organics</h2>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-7 text-green-100">
            Bringing nature closer to your kitchen with carefully selected
            organic essentials and wholesome goodness.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-5 font-semibold">Explore</h3>

          <div className="flex flex-col gap-3 text-sm text-green-100">
            <Link to="/" className="hover:text-white">Home</Link>
            <Link to="/shop" className="hover:text-white">Shop Products</Link>
            <Link to="/about" className="hover:text-white">About Us</Link>
            <Link to="/contact" className="hover:text-white">Contact Us</Link>
            <Link to="/bulk-enquiry" className="hover:text-white">
              Bulk Order Enquiry
            </Link>
          </div>
        </div>

        {/* Customer Care */}
        <div>
          <h3 className="mb-5 font-semibold">Customer Care</h3>

          <div className="flex flex-col gap-3 text-sm text-green-100">
            <Link to="/wishlist" className="hover:text-white">My Wishlist</Link>
            <Link to="/cart" className="hover:text-white">Shopping Cart</Link>
            <Link to="/login" className="hover:text-white">My Account</Link>
            <Link to="/my-orders" className="hover:text-white">My Orders</Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 font-semibold">Get in Touch</h3>

          <div className="flex flex-col gap-4 text-sm text-green-100">
            <Link
              to="/contact"
              className="flex items-center gap-3 hover:text-white"
            >
              <Mail size={17} />
              Contact us through our enquiry form
            </Link>

            <Link
              to="/contact"
              className="flex items-center gap-3 hover:text-white"
            >
              <Phone size={17} />
              Customer support
            </Link>

            <Link
              to="/bulk-enquiry"
              className="flex items-center gap-3 hover:text-white"
            >
              <MapPin size={17} />
              Business and bulk enquiries
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-green-800 px-6 py-5 text-center text-xs text-green-200">
        © 2026 Virar Organics. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
