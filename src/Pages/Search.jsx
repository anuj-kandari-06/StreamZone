
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard";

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
        <main className="min-h-screen bg-[#070412] px-5 py-10 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-[1440px]">

                <div className="mb-10">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-violet-400">
                        Discover
                    </p>

                    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                        Search Results
                    </h1>

                    {query && (
                        <p className="mt-3 text-gray-400">
                            Showing results for{" "}
                            <span className="font-semibold text-white">
                                "{query}"
                            </span>
                        </p>
                    )}
                </div>

                {!query && (
                    <div className="py-20 text-center">
                        <i className="fa-solid fa-magnifying-glass mb-5 text-4xl text-violet-400"></i>

                        <h2 className="text-xl font-bold text-white">
                            What are you looking for?
                        </h2>

                        <p className="mt-2 text-sm text-gray-400">
                            Search for your favourite movies and TV shows.
                        </p>
                    </div>
                )}

                {loading && (
                    <div className="py-20 text-center">
                        <i className="fa-solid fa-spinner fa-spin text-3xl text-violet-400"></i>
                        <p className="mt-4 text-gray-400">
                            Searching movies and TV shows...
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <div className="py-20 text-center">
                        <i className="fa-solid fa-triangle-exclamation mb-4 text-3xl text-red-400"></i>
                        <p className="text-gray-300">{error}</p>
                    </div>
                )}

                {!loading && !error && query && results.length === 0 && (
                    <div className="py-20 text-center">
                        <i className="fa-regular fa-face-frown mb-5 text-4xl text-gray-500"></i>

                        <h2 className="text-xl font-bold text-white">
                            No results found
                        </h2>

                        <p className="mt-2 text-sm text-gray-400">
                            Try searching with another movie or series name.
                        </p>
                    </div>
                )}

                {!loading && !error && results.length > 0 && (
                    <>
                        <p className="mb-6 text-sm text-gray-400">
                            {results.length} results found
                        </p>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                            {results.map((movie) => (
                                <MovieCard
                                    key={movie.id}
                                    movie={{
                                        ...movie,
                                        title: movie.title || movie.name
                                    }}
                                />
                            ))}
                        </div>
                    </>
                )}

            </div>
        </main>
    );
}

export default Search;
