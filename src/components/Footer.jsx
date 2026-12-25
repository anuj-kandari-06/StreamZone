import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="border-t border-white/10 bg-[#090714]">
            <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-12 lg:px-10">
                <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_1fr_0.9fr] lg:gap-12">
                    <div className="col-span-2 sm:col-span-2 lg:col-span-1">
                        <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500">
                                <i className="fa-solid fa-play text-sm" />
                            </span>
                            STREAM<span className="-ml-2 text-violet-400">ZONE</span>
                        </Link>
                        <p className="mt-4 max-w-[280px] text-sm leading-6 text-gray-400">
                            Your world of entertainment. Discover movies, explore stories and enjoy watching your favourites.
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-white">Explore</h3>
                        <div className="flex flex-col items-start gap-3 text-sm text-gray-400">
                            <Link to="/" className="transition-colors hover:text-violet-400">Home</Link>
                            <Link to="/movies" className="transition-colors hover:text-violet-400">Movies</Link>
                            <Link to="/series" className="transition-colors hover:text-violet-400">Series</Link>
                            <Link to="/explore" className="transition-colors hover:text-violet-400">Explore</Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-white">Your Account</h3>
                        <div className="flex flex-col items-start gap-3 text-sm text-gray-400">
                            <Link to="/login" className="transition-colors hover:text-violet-400">Sign In</Link>
                            <Link to="/signup" className="transition-colors hover:text-violet-400">Create Account</Link>
                            <Link to="/watchlist" className="transition-colors hover:text-violet-400">My Watchlist</Link>
                        </div>
                    </div>

                    <div className="col-span-2 sm:col-span-2 lg:col-span-1">
                        <h3 className="mb-4 text-sm font-bold text-white">Follow Us</h3>
                        <div className="flex items-center gap-3">
                            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:border-violet-500 hover:bg-violet-500/10 hover:text-white">
                                <i className="fa-brands fa-instagram text-lg" />
                            </a>
                            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:border-violet-500 hover:bg-violet-500/10 hover:text-white">
                                <i className="fa-brands fa-youtube text-lg" />
                            </a>
                            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:border-violet-500 hover:bg-violet-500/10 hover:text-white">
                                <i className="fa-brands fa-facebook-f text-lg" />
                            </a>
                        </div>
                        <p className="mt-4 max-w-[240px] text-sm leading-6 text-gray-400">
                            Stay connected for the latest updates.
                        </p>
                    </div>
                </div>

                <div className="mt-9 flex flex-col gap-3 border-t border-white/10 pt-6 text-center text-xs text-gray-500 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:text-left">
                    <p>© {new Date().getFullYear()} StreamZone. All rights reserved.</p>
                    <p>Your World of Entertainment.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
