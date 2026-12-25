import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";
import SEO from "../components/SEO";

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
                    const response = await fetch(
                        `http://localhost:5000/api/movies/${endpoint.url}`
                    );

                    if (!response.ok) {
                        throw new Error(`Failed to fetch ${endpoint.key}`);
                    }

                    const data = await response.json();

                    setMovieSections(prev => ({
                        ...prev,
                        [endpoint.key]: data
                    }));
                } catch (error) {
                    console.error(`${endpoint.key} API Error:`, error);
                    setError("Unable to load some movies. Please try again.");
                } finally {
                    setLoading(prev => ({
                        ...prev,
                        [endpoint.key]: false
                    }));
                }
            });

            await Promise.allSettled(requests);
        }

        fetchMovies();
    }, []);

    const heroMovie = movieSections.trending[0];
    const heroBackdrop = heroMovie?.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}`
        : "";

    const sections = [
        {
            key: "trending",
            title: "Trending Now",
            subtitle: "What to watch",
            movies: movieSections.trending
        },
        {
            key: "popular",
            title: "Popular Movies",
            subtitle: "Fan favourites",
            movies: movieSections.popular
        },
        {
            key: "topRated",
            title: "Top Rated Movies",
            subtitle: "Highest rated",
            movies: movieSections.topRated
        },
        {
            key: "upcoming",
            title: "Upcoming Movies",
            subtitle: "Coming soon",
            movies: movieSections.upcoming
        }
    ];

    return (
        <>
            <SEO
                title="Discover Movies & TV Shows"
                description="Explore trending movies, popular TV series, top-rated movies and upcoming releases on StreamZone. Discover your next favourite entertainment."
            />

            <section className="relative min-h-[760px] overflow-hidden bg-[#080710] sm:min-h-[600px]">
                <div
                    className="absolute inset-0 bg-cover bg-[position:68%_top] sm:bg-[position:center_18%]"
                    style={{
                        backgroundImage: heroBackdrop
                            ? `linear-gradient(to top, #080710 5%, rgba(8,7,16,0.85) 32%, rgba(8,7,16,0.05) 75%), url(${heroBackdrop})`
                            : "none"
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080710] via-[#080710]/10 to-transparent sm:bg-gradient-to-r sm:from-[#080710] sm:via-[#080710]/75 sm:to-transparent" />

                <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1440px] items-end px-5 pb-12 pt-24 sm:min-h-[600px] sm:items-center sm:px-8 sm:py-0 lg:px-12">
                    <div className="max-w-2xl">
                        <span className="mb-4 inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-violet-400 sm:mb-5 sm:text-xs">
                            Featured Movies
                        </span>

                        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                            Beyond <span className="block text-violet-400">The Universe</span>
                        </h1>

                        <p className="mt-4 max-w-xl text-xs leading-6 text-gray-300 sm:mt-6 sm:text-base sm:leading-7 sm:text-gray-400">
                            Discover an extraordinary journey through unknown worlds, where every moment brings a new adventure and nothing is as it seems.
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] text-gray-400 sm:mt-5 sm:gap-3 sm:text-sm">
                            <span>2026</span>
                            <span>.</span>
                            <span>Sci-Fi</span>
                            <span>.</span>
                            <span>Adventure</span>
                            <span>.</span>
                            <span>2h 18m</span>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-4">
                            <button className="rounded-lg bg-violet-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-500 sm:px-7 sm:py-3.5 sm:text-sm">
                                <i className="fa-solid fa-play mr-2" />
                                Watch Now
                            </button>
                            <button className="rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/10 sm:px-7 sm:py-3.5 sm:text-sm">
                                <i className="fa-solid fa-circle-info mr-2" />
                                More Info
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-[#080710] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
                <div className="mx-auto max-w-[1440px]">
                    {sections.map(section => (
                        <div key={section.key} className="mb-14 last:mb-0 sm:mb-16">
                            <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
                                <div className="min-w-0">
                                    <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-400 sm:text-xs">
                                        {section.subtitle}
                                    </p>
                                    <h2 className="text-xl font-extrabold text-white sm:text-3xl">
                                        {section.title}
                                    </h2>
                                </div>
                                <a
                                    href="/movies"
                                    className="shrink-0 border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-400 transition hover:text-violet-300 sm:px-4 sm:text-sm"
                                >
                                    View All
                                    <i className="fa-solid fa-arrow-right ml-2" />
                                </a>
                            </div>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                                {loading[section.key] ? (
                                    <p className="col-span-full text-sm text-gray-400">
                                        Loading movies...
                                    </p>
                                ) : section.movies.length > 0 ? (
                                    section.movies.map(movie => (
                                        <MovieCard key={movie.id} movie={movie} />
                                    ))
                                ) : (
                                    <p className="col-span-full text-sm text-gray-400">
                                        {error || "No movies available."}
                                    </p>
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
