import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";

function Home() {
    const [movieSections, setMovieSections] = useState({
        trending: [],
        popular: [],
        topRated: [],
        upcoming: []
    });

    const [loading, setLoading] = useState({
    trending: true,
    popular: true,
        topRated: true,
        upcoming: true
    });

    const [error, setError] = useState("");

    useEffect(() => {
        const endpoints = [
            { key: "trending", url: "trending" },
            { key: "popular", url: "popular" },
            { key: "topRated", url: "top-rated" },
            { key: "upcoming", url: "upcoming" }
        ];

        async function fetchMovies() {
            const requests = endpoints.map(async (endpoint) => {
                try {
                    const response = await fetch(`http://localhost:5000/api/movies/${endpoint.url}`);

                    if (!response.ok) {
                        throw new Error(`Failed to fetch ${endpoint.key}`);
                    }

                    const data = await response.json();
                    setMovieSections((prev) => ({
                        ...prev,
                        [endpoint.key]: data
                    }));

                } catch (error) {
                    console.error(`${endpoint.key} API Error:`, error);
                } finally {
                    setLoading((prev) => ({
                        ...prev,
                        [endpoint.key] : false
                    }));
                }
            });

            await Promise.allSettled(requests);
        }

        fetchMovies();
    }, []);

    const heroMovie = movieSections.trending[0];
    const heroBackdrop = heroMovie?.backdrop_path ? `https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}` : "";

    return (
        <>
            <section className="relative min-h-[560px] overflow-hidden bg-[#080710] sm:min-h-[600px]">
                <div className="absolute inset-0 bg-cover bg-[position:65%_20%] sm:bg-[position:center_18%]"
                style={{
                    backgroundImage: heroBackdrop ? `linear-gradient(to right, #080710 5%, rgba(8,7,16,0.85) 45%,rgba(8,7,16,0.2) 100%), linear-gradient(to top,#080710, transparent 45%), url(${heroBackdrop})`
                        : "none"
                }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080710]/80 via-[#080710]/25 to-transparent sm:bg-gradient-to-r sm:from-[#080710] sm:via-[#080710]/75 sm:to-transparent" />
                <div className="relative z-10 mx-auto flex min-h-[650px] max-w-[1440px] items-center px-5 py-16 sm:min-h-[600px] sm:px-8 lg:px-12 sm:py-0">
                    <div className="max-w-2xl">
                        <span className="mb-5 inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-violet-400">
                            Featured Movies
                        </span>
                        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                            Beyond <span className="block text-violet-400">The Universe</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
                            Discover an extraordinary journey through unknow worlds, where every moment brings a new adventure and nothing is as it seems.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-gray-400">
                            <span>2026</span>
                            <span>.</span>
                            <span>Sci - Fi</span>
                            <span>.</span>
                            <span>Adventure</span>
                            <span>.</span>
                            <span>2h 18m</span>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <button className="rounded-lg bg-violet-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-violet-500">
                                <i className="fa-solid fa-play mr-2"></i>
                                Watch Now
                            </button>

                            <button className="rounded-lg border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">
                                <i className="fa-solid fa-circle-info mr-2"></i>
                                More Info
                            </button>

                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-[#080710] px-5 py-16 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-[1440px]">
                    {[
                        { key: "trending",  title: "Trending Now", subtitle: "What to watch", movies: movieSections.trending },
                        { key: "popular", title: "Popular Movies", subtitle: "Fan favourites", movies: movieSections.popular },
                        { key: "topRated", title: "Top Rated Movies", subtitle: "Highest rated", movies: movieSections.topRated },
                        { key: "Upcoming", title: "Upcoming Movies", subtitle: "Coming soon", movies: movieSections.upcoming }
                    ].map((section) => (
                        <div key={section.title} className="mb-16 last:md-0">
                            <div className="mb-8 flex items-center justify-between">
                                <div>
                                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-400">
                                        {section.subtitle}
                                    </p>
                                    <h2 className="text-3xl font-extrabold text-white">{section.title}</h2>
                                </div>

                                <a href="/movies" className="text-sm font-semibold text-violet-400 transition border border-violet-400/30 bg-violet-500/10 px-4 py-2 hover:text-violet-300">
                                    View All
                                    <i className="fa-solid fa-arrow-right ml-2"></i>
                                </a>
                            </div>

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                                {loading[section.key] ? (
                                    <p className="col-span-full text-gray-400">
                                        Loading movies....
                                    </p>
                                ) : error ? (
                                    <p className="col-span-full text-red-400">
                                        {error}
                                    </p>
                                ) : (
                                    section.movies.map((movie) => (
                                        <MovieCard key={movie.id} movie={movie} />
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </>

    );
}

export default Home;