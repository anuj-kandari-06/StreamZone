import { useState } from "react";
import { Link, NavLink } from "react-router-dom"
import { Search, Menu, Bookmark, UserRound } from "lucide-react";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);

    const links = [
        { name: "Home", path: "/" },
        { name: "Movies", path: "movies" },
        { name: "Series", path: "/series" },
        { name: "Explore", path: "/explore" },
    ];

    return (
        <header className=" sticky  top-0 z-50 border-b border-white/10 bg-[#080710]/95 backdrop-blur-xl">
            <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-16">
                <Link to="/" className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-2xl italic">
                        S
                    </span>
                    STREAM<span className="-ml-2 text-violet-400">ZONE</span>
                </Link>

                <nav className="hidden items-center gap-8 md:flex">
                    {links.map((link) => (
                        <NavLink key={link.name}
                            to={link.path}
                            end={link.path === "/"}
                            className={({ isActive }) => `text-sm font-semibold transition-colors ${isActive ? "text-white" : "text-gray-400 hover:text-white"
                                }`
                            }
                        >
                            {link.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-5">
                    <button aria-label="Search" className="text-gray-300 transition hover:text-white">
                        <Search size={20} />
                    </button>

                    <Link to="/watchlist" aria-label="Watchlist" className="text-gray-300 transition hover:text-white">
                        <Bookmark size={20} />
                    </Link>

                    <Link to="/login" className="hidden items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500/20 sm:flex">
                        <UserRound size={17} />
                        Sign In
                    </Link>
                </div>

                <button onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu" className="text-white md:hidden">
                    {menuOpen ? <x size={24} /> : <menu size={24} />}
                </button>
            </div>

            {menuOpen && (
                <nav className="border-t border-white/10 bg-[#0d0a18] px-6 py-5 md:hidden">
                    <div className="flex flex-col gap-5">
                        {link.map((link) => (
                            <NavLink key={link.name}
                                to={link.path}
                                end={link.path === "/"}
                                onClick={() => setMenuOpen(false)}
                                className={({ isActive }) => `text-sm font-semibold ${isActive ? "text-violet-400" : "text-gray-300"

                                    }`
                                }>
                                {link.name}
                            </NavLink>
                        ))}
                        <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white">
                            Sign In
                        </Link>
                    </div>
                </nav>
            )}
        </header>
    );
}

export default Header;