// src/sections/Header.jsx
import { useEffect, useState } from "react";
import logo from "../assets/logo.png";
import Button from "../components/Button";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogoClick = () => navigate(isAuthenticated ? "/home" : "/");
  const handleSignOut = async () => {
    await signOut();
    navigate("/signin");
  };

  // Rota değiştiğinde menüyü kapat
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Menü açıkken body scroll kilitle + ilk scroll’da kapat
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onScrollClose = () => setOpen(false);
      window.addEventListener("scroll", onScrollClose, { once: true, passive: true });
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener("scroll", onScrollClose);
      };
    }
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-gray-900 border-b border-gray-800 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <button
            onClick={handleLogoClick}
            className="flex items-center gap-2 focus:outline-none"
            aria-label="Go home"
          >
            <img className="w-8 h-8" src={logo} alt="ChartFlow Logo" />
            <span className="font-semibold text-base md:text-lg">ChartFlow</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {!isAuthenticated ? (
              <>
                <NavLink
                  to="/signin"
                  className={({ isActive }) =>
                    `text-sm ${isActive ? "text-white" : "text-gray-300 hover:text-gray-200"}`
                  }
                >
                  Sign In
                </NavLink>
                <Button to="/signup">Get Started</Button>
              </>
            ) : (
              <>
                <button onClick={handleSignOut} className="text-sm hover:text-gray-200">
                  Sign out
                </button>
                <NavLink
                  to="/sheets"
                  className={({ isActive }) =>
                    `text-sm ${isActive ? "text-white" : "text-gray-300 hover:text-gray-200"}`
                  }
                >
                  Archive
                </NavLink>
                <Button to="/excelprocess/new">Create</Button>
              </>
            )}
          </nav>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((p) => !p)}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              {open ? (
                <path strokeWidth="2" strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeWidth="2" strokeLinecap="round" d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu: fixed overlay, animasyonsuz */}
      {open && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 z-40 md:hidden bg-gray-900 border-t border-gray-800"
          role="dialog"
          aria-modal="true"
        >
          <div className="mx-auto max-w-7xl h-full overflow-y-auto px-4 sm:px-6 py-3">
            <ul className="space-y-1 text-white/90">
              {!isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/signin"
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800"
                    >
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Button to="/signup" onClick={() => setOpen(false)}>
                      Get Started
                    </Button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <button
                      onClick={async () => {
                        setOpen(false);
                        await handleSignOut();
                      }}
                      className="w-full text-left rounded-lg px-3 py-2 text-sm hover:bg-gray-800"
                    >
                      Sign out
                    </button>
                  </li>
                  <li>
                    <Link
                      to="/sheets"
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800"
                    >
                      Archive
                    </Link>
                  </li>
                  <li>
                    <Button to="/excelprocess/new" onClick={() => setOpen(false)}>
                      Create
                    </Button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
