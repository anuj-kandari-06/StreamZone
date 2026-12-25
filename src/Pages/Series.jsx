import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

const API = "http://localhost:5000/api";

function Series() {
    const [series, setSeries] = useState([]);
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
                const response = await fetch(`${API}/series/genres`);
                if (!response.ok) throw new Error("Failed to fetch genres");
                const data = await response.json();
                setGenres(data);
            } catch (error) {
                console.error("TV Genre Error:", error);
            }
        };

        fetchGenres();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const fetchSeries = async () => {
            try {
                setLoading(true);
                setError("");
                setSeries([]);
                setPage(1);

                const genreParam = selectedGenre === "All"
                    ? ""
                    : `&genre=${selectedGenre}`;

                const response = await fetch(
                    `${API}/series/discover?page=1&sort_by=${sortBy}${genreParam}`,
                    { signal: controller.signal }
                );

                if (!response.ok) throw new Error("Failed to fetch TV series");

                const data = await response.json();
                setSeries(data.results || []);
                setTotalPages(data.total_pages || 1);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("TV Series Error:", error);
                    setError("Unable to load TV series. Please try again.");
                    setSeries([]);
                    setTotalPages(1);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchSeries();
        return () => controller.abort();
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
                `${API}/series/discover?page=${nextPage}&sort_by=${sortBy}${genreParam}`
            );

            if (!response.ok) throw new Error("Failed to load more series");

            const data = await response.json();
            setSeries(prev => [...prev, ...(data.results || [])]);
            setPage(nextPage);
        } catch (error) {
            console.error("Load More Series Error:", error);
        } finally {
            setLoadingMore(false);
        }
    };

    return (
        <>
            <SEO
                title="Explore TV Series"
                description="Explore TV series on StreamZone. Discover popular TV shows, top-rated series, trending stories and the latest releases from around the world."
            />
            <main className="min-h-screen bg-[#070412] px-4 pb-16 pt-24 text-white sm:px-6 sm:pb-20 sm:pt-28 lg:px-10">
                <div className="mx-auto max-w-[1440px]">
                    <div className="mb-8 sm:mb-10">
                        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[3px] text-violet-400 sm:text-sm sm:tracking-[4px]">
                            Your Entertainment Universe
                        </p>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                            Explore{" "}
                            <span className="bg-gradient-to-r from-violet-500 to-cyan-400 bg-clip-text text-transparent">
                                Series
                            </span>
                        </h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-[#A5A3C9] sm:mt-4 sm:text-base sm:leading-7">
                            Discover addictive stories, popular TV shows and unforgettable series from around the world.
                        </p>
                    </div>

                    <div className="mb-7 flex flex-col justify-between gap-4 lg:mb-8 lg:flex-row lg:items-center lg:gap-5">
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setSelectedGenre("All")}
                                className={`rounded-full px-4 py-2 text-xs font-medium transition sm:px-5 sm:py-2.5 sm:text-sm ${
                                    selectedGenre === "All"
                                        ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white"
                                        : "border border-white/10 bg-white/[0.04] text-gray-400 hover:border-violet-500 hover:text-white"
                                }`}
                            >
                                All Series
                            </button>

                            {genres.map(genre => (
                                <button
                                    key={genre.id}
                                    onClick={() => setSelectedGenre(String(genre.id))}
                                    className={`rounded-full px-4 py-2 text-xs font-medium transition sm:px-5 sm:py-2.5 sm:text-sm ${
                                        selectedGenre === String(genre.id)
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
                            className="w-full rounded-xl border border-white/10 bg-[#151024] px-4 py-3 text-sm text-white outline-none focus:border-violet-500 lg:w-auto"
                        >
                            <option value="popularity.desc">Most Popular</option>
                            <option value="vote_average.desc">Top Rated</option>
                            <option value="first_air_date.desc">Latest Releases</option>
                        </select>
                    </div>

                    <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
                        <h2 className="text-lg font-bold sm:text-2xl">
                            {selectedGenre === "All"
                                ? "All TV Series"
                                : genres.find(g => String(g.id) === selectedGenre)?.name || "TV Series"}
                        </h2>
                        <span className="shrink-0 text-[11px] text-gray-500 sm:text-sm">
                            {series.length} series loaded
                        </span>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 md:grid-cols-4 lg:grid-cols-5">
                            {Array.from({ length: 12 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="aspect-[3/4] animate-pulse rounded-xl bg-white/[0.06]"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="py-16 text-center text-sm text-red-400 sm:py-20">
                            {error}
                        </div>
                    ) : series.length === 0 ? (
                        <div className="py-16 text-center text-sm text-gray-400 sm:py-20">
                            No TV Series found.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 md:grid-cols-4 lg:grid-cols-5">
                            {series.map(show => (
                                <MovieCard
                                    key={show.id}
                                    movie={show}
                                    mediaType="tv"
                                />
                            ))}
                        </div>
                    )}

                    {!loading && !error && series.length > 0 && page < totalPages && (
                        <div className="mt-10 flex justify-center sm:mt-12">
                            <button
                                onClick={loadMore}
                                disabled={loadingMore}
                                className="w-full max-w-xs rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:scale-105 disabled:opacity-50 sm:w-auto sm:px-9 sm:py-3.5"
                            >
                                {loadingMore ? "Loading..." : "Load More Series"}
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}

export default Series;
