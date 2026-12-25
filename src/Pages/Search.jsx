import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

function Search() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query")?.trim() || "";

    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!query) {
            setResults([]);
            setError("");
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const searchMovies = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `http://localhost:5000/api/movies/search?query=${encodeURIComponent(query)}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Unable to search movies.");
                }

                const data = await response.json();
                setResults(Array.isArray(data) ? data : []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError("Something went wrong. Please try again.");
                    setResults([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        searchMovies();

        return () => controller.abort();
    }, [query]);

    return (
        <>
            <SEO
                title={query ? `Search Results for ${query}` : "Search Movies & TV Shows"}
                description={
                    query
                        ? `Explore search results for ${query} on StreamZone. Discover movies and TV shows matching your search.`
                        : "Search for your favourite movies and TV shows on StreamZone. Discover trending movies and popular series."
                }
            />
            <main className="min-h-screen bg-[#070412] px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
                <div className="mx-auto max-w-[1440px]">
                    <div className="mb-7 sm:mb-10">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-400 sm:text-sm">
                            Discover
                        </p>

                        <h1 className="text-2xl font-extrabold text-white sm:text-4xl">
                            Search Results
                        </h1>

                        {query && (
                            <p className="mt-3 break-words text-sm text-gray-400 sm:text-base">
                                Showing results for{" "}
                                <span className="font-semibold text-white">
                                    "{query}"
                                </span>
                            </p>
                        )}
                    </div>

                    {!query && (
                        <div className="py-16 text-center sm:py-20">
                            <i className="fa-solid fa-magnifying-glass mb-5 text-4xl text-violet-400" />

                            <h2 className="text-lg font-bold text-white sm:text-xl">
                                What are you looking for?
                            </h2>

                            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">
                                Search for your favourite movies and TV shows.
                            </p>
                        </div>
                    )}

                    {loading && (
                        <div className="py-16 text-center sm:py-20">
                            <i className="fa-solid fa-spinner fa-spin text-3xl text-violet-400" />
                            <p className="mt-4 text-sm text-gray-400">
                                Searching movies and TV shows...
                            </p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="py-16 text-center sm:py-20">
                            <i className="fa-solid fa-triangle-exclamation mb-4 text-3xl text-red-400" />
                            <p className="text-sm text-gray-300 sm:text-base">
                                {error}
                            </p>
                        </div>
                    )}

                    {!loading && !error && query && results.length === 0 && (
                        <div className="py-16 text-center sm:py-20">
                            <i className="fa-regular fa-face-frown mb-5 text-4xl text-gray-500" />

                            <h2 className="text-lg font-bold text-white sm:text-xl">
                                No results found
                            </h2>

                            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">
                                Try searching with another movie or series name.
                            </p>
                        </div>
                    )}

                    {!loading && !error && results.length > 0 && (
                        <>
                            <p className="mb-4 text-xs text-gray-400 sm:mb-6 sm:text-sm">
                                {results.length} results found
                            </p>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                                {results.map(movie => (
                                    <MovieCard
                                        key={`${movie.media_type}-${movie.id}`}
                                        movie={{
                                            ...movie,
                                            title: movie.title || movie.name
                                        }}
                                        mediaType={movie.media_type === "tv" ? "tv" : "movie"}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </>
    );
}

export default Search;
