import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";

const API = "http://localhost:5000/api";

function Movies() {
    const [movies, setMovies] = useState([]);
    const [genres, setGenres] = useState([]);
    const [selectedGenre, setSelectedGenre] = useState("All");
    const [sortBy, setSortBy] = useState("popularity.desc");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchGenres = async () => {
            try {
                const response = await fetch(`${API}/movies/genres`);
                const data = await response.json();
                setGenres(data);
            } catch (error) {
                console.error("Genre fetch error:", error);
            }
        };

        fetchGenres();
    }, []);

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                setLoading(true);
                setError("");
                setPage(1);

                const genreParam = selectedGenre === "All"
                    ? ""
                    : `&genre=${selectedGenre}`;

                const response = await fetch(
                    `${API}/movies/discover?page=1&sort_by=${sortBy}${genreParam}`
                );

                if (!response.ok) throw new Error("Failed to fetch movies");

                const data = await response.json();

                setMovies(data.results || []);
                setTotalPages(data.total_pages || 1);
            } catch (error) {
                setError("Unable to load movies. Please try again.");
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, [selectedGenre, sortBy]);

    const loadMore = async () => {
        if (page >= totalPages || loadingMore) return;

        try {
            setLoadingMore(true);

            const nextPage = page + 1;
            const genreParam = selectedGenre === "All"
                ? ""
                : `&genre=${selectedGenre}`;

            const response = await fetch(
                `${API}/movies/discover?page=${nextPage}&sort_by=${sortBy}${genreParam}`
            );

            if (!response.ok) throw new Error("Failed to load more movies");

            const data = await response.json();

            setMovies(prev => [...prev, ...(data.results || [])]);
            setPage(nextPage);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingMore(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#070412] px-4 pb-20 pt-28 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-[1440px]">

                <div className="mb-10">
                    <p className="mb-3 text-sm font-semibold uppercase tracking-[4px] text-violet-400">
                        Your Cinema Destination
                    </p>

                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                        Explore <span className="bg-gradient-to-r from-violet-500 to-cyan-400 bg-clip-text text-transparent">Movies</span>
                    </h1>

                    <p className="mt-4 max-w-xl text-sm leading-7 text-[#A5A3C9] sm:text-base">
                        Discover trending hits, timeless classics and hidden gems.
                        Find your next favourite movie.
                    </p>
                </div>

                <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setSelectedGenre("All")}
                            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                                selectedGenre === "All"
                                    ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white"
                                    : "border border-white/10 bg-white/[0.04] text-gray-400 hover:border-violet-500 hover:text-white"
                            }`}
                        >
                            All Movies
                        </button>

                        {genres.map(genre => (
                            <button
                                key={genre.id}
                                onClick={() => setSelectedGenre(genre.id)}
                                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                                    selectedGenre === genre.id
                                        ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white"
                                        : "border border-white/10 bg-white/[0.04] text-gray-400 hover:border-violet-500 hover:text-white"
                                }`}
                            >
                                {genre.name}
                            </button>
                        ))}
                    </div>

                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                        className="rounded-xl border border-white/10 bg-[#151024] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                    >
                        <option value="popularity.desc">Most Popular</option>
                        <option value="vote_average.desc">Top Rated</option>
                        <option value="primary_release_date.desc">Latest Releases</option>
                    </select>
                </div>

                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold sm:text-2xl">
                        {selectedGenre === "All"
                            ? "All Movies"
                            : `${genres.find(g => g.id === selectedGenre)?.name || "Movies"}`}
                    </h2>

                    <span className="text-xs text-gray-500 sm:text-sm">
                        {movies.length} movies loaded
                    </span>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[repeat(auto-fill,230px)]">
                        {Array.from({ length: 12 }).map((_, index) => (
                            <div
                                key={index}
                                className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.06]"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="py-20 text-center text-red-400">
                        {error}
                    </div>
                ) : movies.length === 0 ? (
                    <div className="py-20 text-center text-gray-400">
                        No movies found.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                        {movies.map(movie => (
                            <MovieCard key={movie.id} movie={movie} />
                        ))}
                    </div>
                )}

                {!loading && movies.length > 0 && page < totalPages && (
                    <div className="mt-12 flex justify-center">
                        <button
                            onClick={loadMore}
                            disabled={loadingMore}
                            className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-9 py-3.5 font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:scale-105 disabled:opacity-50"
                        >
                            {loadingMore ? "Loading..." : "Load More Movies"}
                        </button>
                    </div>
                )}

            </div>
        </main>
    );
}

export default Movies;
