
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const navigate = useNavigate();

    const links = [
        { name: "Home", path: "/" },
        { name: "Movies", path: "/movies" },
        { name: "Series", path: "/series" },
        { name: "Explore", path: "/explore" },
    ];

    const navLinkClass = ({ isActive }) =>
        `relative py-2 text-sm font-semibold transition-colors duration-200 ${isActive
            ? "text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-violet-500"
            : "text-gray-400 hover:text-white"
        }`;

    const handleSearch = (e) => {
        e.preventDefault();

        const query = searchQuery.trim();

        if (!query) return;

        navigate(`/search?query=${encodeURIComponent(query)}`);

        setSearchOpen(false);
        setSearchQuery("");
        setMenuOpen(false);
    };

    return (
        <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080710]/95 backdrop-blur-xl">

            <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

                <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight text-white"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 shadow-lg shadow-violet-500/20">
                        <i className="fa-solid fa-play text-sm text-white"></i>
                    </span>

                    <span>
                        STREAM<span className="text-violet-400">ZONE</span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-9 md:flex">
                    {links.map((link) => (
                        <NavLink
                            key={link.name}
                            to={link.path}
                            end={link.path === "/"}
                            className={navLinkClass}
                        >
                            {link.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-3 md:ml-0">

                    <button
                        type="button"
                        onClick={() => setSearchOpen(!searchOpen)}
                        aria-label="Search"
                        aria-expanded={searchOpen}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-gray-400 transition hover:bg-white/10 hover:text-white"
                    >
                        <i className={`fa-solid ${searchOpen ? "fa-xmark" : "fa-magnifying-glass"} text-lg`}></i>
                    </button>

                    <Link
                        to="/watchlist"
                        aria-label="My Watchlist"
                        className="flex h-10 w-10 items-center justify-center rounded-full text-gray-400 transition hover:bg-white/10 hover:text-white"
                    >
                        <i className="fa-regular fa-bookmark text-lg"></i>
                    </Link>

                    <Link
                        to="/login"
                        className="hidden items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-5 py-2 text-sm font-semibold text-white transition hover:border-violet-400/60 hover:bg-violet-500/20 sm:flex"
                    >
                        <i className="fa-regular fa-user"></i>
                        Sign In
                    </Link>

                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    className="ml-3 flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-white/10 md:hidden"
                >
                    <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"} text-xl`}></i>
                </button>

            </div>

            {searchOpen && (
                <div className="border-t border-white/[0.08] bg-[#0d0a18] px-5 py-4 sm:px-8 lg:px-12">
                    <form
                        onSubmit={handleSearch}
                        className="mx-auto flex max-w-[900px] items-center gap-3 rounded-xl border border-violet-500/30 bg-white/[0.04] px-4 py-3 focus-within:border-violet-500"
                    >
                        <i className="fa-solid fa-magnifying-glass text-violet-400"></i>

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search movies and TV shows..."
                            autoFocus
                            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
                        />

                        <button
                            type="submit"
                            disabled={!searchQuery.trim()}
                            className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Search
                        </button>
                    </form>
                </div>
            )}

            <div
                id="mobile-navigation"
                className={`overflow-hidden border-t border-white/[0.08] bg-[#0d0a18] transition-all duration-300 md:hidden ${menuOpen ? "max-h-96 opacity-100" : "max-h-0 border-transparent opacity-0"
                    }`}
            >
                <nav className="flex flex-col px-5 py-4">
                    {links.map((link) => (
                        <NavLink
                            key={link.name}
                            to={link.path}
                            end={link.path === "/"}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) =>
                                `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                                    ? "bg-violet-500/10 text-violet-400"
                                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            {link.name}
                        </NavLink>
                    ))}

                    <Link
                        to="/login"
                        onClick={() => setMenuOpen(false)}
                        className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 p-3 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                        <i className="fa-regular fa-user"></i>
                        Sign In
                    </Link>
                </nav>
            </div>

        </header>
    );
}

export default Header;
