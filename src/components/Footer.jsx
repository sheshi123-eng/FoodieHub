import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaUtensils,
} from "react-icons/fa";

function Footer() {
  return (
    <footer className="bg-[#252525] text-white">
      <div className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* BRAND */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-xl">
                <FaUtensils />
              </span>
              <span className="text-2xl font-black tracking-tight">
                Foodie<span className="text-orange-500">Hub</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Discover great food, explore local restaurants and enjoy your
              favourite meals with FoodieHub.
            </p>
          </div>

          {/* EXPLORE */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-gray-400">
              <li><Link to="/" className="transition hover:text-orange-400">Home</Link></li>
              <li><Link to="/" className="transition hover:text-orange-400">Restaurants</Link></li>
              <li><Link to="/" className="transition hover:text-orange-400">Food Categories</Link></li>
            </ul>
          </div>

          {/* ACCOUNT */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              Your Account
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-gray-400">
              <li><Link to="/cart" className="transition hover:text-orange-400">My Cart</Link></li>
              <li><Link to="/orders" className="transition hover:text-orange-400">My Orders</Link></li>
              <li><Link to="/login" className="transition hover:text-orange-400">Login / Register</Link></li>
            </ul>
          </div>

          {/* AVAILABLE IN */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              Available in
            </h3>

            <div className="mt-5 flex items-center gap-3 text-sm text-gray-400">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/10 text-orange-400">
                📍
              </span>
              <span className="font-semibold text-white">Hyderabad</span>
            </div>

            <p className="mt-4 text-xs leading-6 text-gray-500">
              Bringing delicious experiences closer to you.
            </p>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-7 sm:flex-row">
          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} FoodieHub. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Follow us</span>

            <a href="#" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gray-300 transition hover:bg-orange-500 hover:text-white">
              <FaInstagram />
            </a>
            <a href="#" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gray-300 transition hover:bg-orange-500 hover:text-white">
              <FaFacebookF />
            </a>
            <a href="#" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gray-300 transition hover:bg-orange-500 hover:text-white">
              <FaLinkedinIn />
            </a>
          </div>

          <p className="text-xs font-medium text-gray-500">
            Made with <span className="text-red-500">♥</span> for food lovers
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;