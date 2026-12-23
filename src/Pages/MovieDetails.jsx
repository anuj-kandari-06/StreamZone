import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";


function MovieDetails() {
    const { id } = useParams();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [trailerStarted, setTrailerStarted] = useState(false);
    const [backdropLoaded, setBackdropLoaded] = useState(false);
    const [trailerPlaying, setTrailerPlaying] = useState(false);
    const [movieInfoVisible, setMovieInfoVisible] = useState(true);

    const playerContainerRef = useRef(null);
    const playerRef = useRef(null);
    const similarMoviesRef = useRef(null);

    const [trailerMuted, setTrailerMuted] = useState(false);
    const [similarMovies, setSimilarMovies] = useState([]);
    const [activeSimilarIndex, setActiveSimilarIndex] = useState(0);

    const scrollSimilarMovies = (direction) => {
        const slider = similarMoviesRef.current;

        if (!slider) return;

        const firstCard = slider.children[0];
        if (!firstCard) return;

        slider.scrollBy({
            left: direction * (firstCard.clientWidth + 20),
            behavior: "smooth",
        });
    };

    const handleSimilarScroll = () => {
        const slider = similarMoviesRef.current;
        if (!slider) return;

        const center = slider.getBoundingClientRect().left + slider.clientWidth / 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        Array.from(slider.children).forEach((card, index) => {
            const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;
            const distance = Math.abs(center - cardCenter);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        setActiveSimilarIndex(closestIndex);
    };

    const toggleTrailerSound = () => {
        if (!playerRef.current) return;

        if (trailerMuted) {
            playerRef.current.unMute();
            playerRef.current.setVolume(100);
        } else {
            playerRef.current.mute();
        }

        setTrailerMuted(!trailerMuted);
    };

    useEffect(() => {
        async function fetchMovieDetails() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`http://localhost:5000/api/movies/details/${id}`);

                if (!response.ok) {
                    throw new Error("Faild to fetch movie details");
                }
                const data = await response.json();
                setMovie(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchMovieDetails();
    }, [id]);

    useEffect(() => {
        async function fetchSimilarMovies() {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/movies/similar/${id}`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch similar movies");
                }

                const data = await response.json();

                console.log("Similar Movies Data:", data);
                console.log("First Movie:", data[0]);
                setSimilarMovies(data);
            } catch (error) {
                console.error("Similar Movies Error:", error);
                setSimilarMovies([]);
            }
        }

        fetchSimilarMovies();
    }, [id]);

    useEffect(() => {
        setTrailerStarted(false);

        if (!movie) return;

        const hasTrailer = movie.videos?.results?.some(
            (video) =>
                video.site === "YouTube" &&
                video.type === "Trailer"
        );

        if (!hasTrailer) return;
        const timer = setTimeout(() => {
            setTrailerStarted(true);
        }, 3000);

        return () => clearTimeout(timer);
    }, [movie]);

    useEffect(() => {
        if (!movie?.backdrop_path) {
            setBackdropLoaded(false);
            return;
        }

        setBackdropLoaded(false);

        const image = new Image();
        image.src = `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;

        image.onload = () =>
            setBackdropLoaded(true);
        image.onerror = () =>
            setBackdropLoaded(false);

        return () => {
            image.onload = null;
            image.onerror = null;
        };
    }, [movie]);

    useEffect(() => {
        const trailerVideo = movie?.videos?.results?.find(
            (video) =>
                video.site === "YouTube" &&
                video.type === "Trailer" &&
                video.official
        ) ||
            movie?.videos?.results?.find(
                (video) =>
                    video.site === "YouTube" &&
                    video.type === "Trailer"
            );

        if (!trailerStarted || !trailerVideo || !playerContainerRef.current) {
            return;
        }

        let cancelled = false;
        let playbackTimer;

        setTrailerPlaying(false);

        const showBackdrop = () => {
            clearTimeout(playbackTimer);
            setTrailerPlaying(false);
            setTrailerStarted(false);
            setMovieInfoVisible(true);
        };

        const loadYouTubeAPI = () => {
            if (window.YT?.Player) {
                return Promise.resolve();
            }

            return new Promise((resolve) => {
                const previousCallback = window.onYouTubeIframeAPIReady;
                window.onYouTubeIframeAPIReady = () => {
                    previousCallback?.();
                    resolve();
                };

                if (!document.querySelector(`script[src="https://www.youtube.com/iframe_api"]`)) {
                    const script = document.createElement("script");
                    script.src = "https://www.youtube.com/iframe_api";
                    document.head.appendChild(script);
                }
            });
        };

        loadYouTubeAPI().then(() => {
            if (cancelled || !playerContainerRef.current) return;

            playerRef.current = new window.YT.Player(playerContainerRef.current, {
                videoId: trailerVideo.key,

                playerVars: {
                    autoplay: 1,
                    controls: 0,
                    playsinline: 1,
                    rel: 0
                },

                events: {
                    onReady: (event) => {
                        event.target.unMute();
                        event.target.setVolume(100);
                        event.target.playVideo();
                        setTrailerMuted(false);

                        playbackTimer = setTimeout(() => {
                            if (!cancelled)
                                showBackdrop();
                        }, 8000);
                    },

                    onStateChange: (event) => {
                        if (event.data === window.YT.PlayerState.PLAYING) {
                            clearTimeout(playbackTimer);
                            setTrailerPlaying(true);

                            playbackTimer = setTimeout(() => {
                                if (!cancelled) {
                                    setMovieInfoVisible(false);
                                }
                            }, 2000);
                        }

                        if (event.data === window.YT.PlayerState.ENDED) {
                            showBackdrop();
                        }
                    },

                    onError: () => {
                        clearTimeout(playbackTimer);
                        showBackdrop();
                    },

                    onAutoplayBlocked: () => {
                        clearTimeout(playbackTimer);
                        showBackdrop();
                    }
                }
            })
        })
            .catch(() => {
                showBackdrop();
            });

        return () => {
            cancelled = true;
            clearTimeout(playbackTimer);

            if (playerRef.current) {
                playerRef.current.destroy();
                playerRef.current = null;
            }
        };
    }, [trailerStarted, movie]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080710] text-white">
                Loading movie details...
            </div>
        );
    }


    if (error || !movie) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080710] text-red-400">
                {error || "Movie not found"}
            </div>
        );
    }

    const cast = movie.credits?.cast?.slice(0, 10) || [];
    const director = movie.credits?.crew?.find(
        (person) => person.job === "Director"
    );

    const trailer = movie.videos?.results?.find(
        (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer" &&
            video.official
    ) ||
        movie.videos?.results?.find(
            (video) =>
                video.site === "YouTube" &&
                video.type === "Trailer"
        );

    const backdrop = movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : "";

    return (
        <main className="min-h-screen bg-[#080710] text-white">
            <section className="relative isolate flex min-h-[650px] items-end bg-cover bg-center overflow-hidden bg-[#080710]"
                style={{
                    backgroundImage: backdropLoaded ? `linear-gradient(to right, rgba(8,7,16,0.45) 5%, rgba(8,7,16,0.25) 60%, rgba(8,7,16,0.05)), linear-gradient(to top, #080710, transparent 60%), url(${backdrop})` : "linear-gradient(to right, #080710, #120A2A)"
                }} >

                {trailerStarted && trailer && (
                    <div
                        className={`absolute inset-0 z-0 transition-opacity duration-700 ${trailerPlaying ? "opacity-100" : "opacity-0"}`} >
                        <div ref={playerContainerRef} className="h-full w-full" />
                    </div>
                )}

                <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#080170]/35 via-[#080710]/20 to-transparent pointer-events-none"></div>
                <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12">
                    <div className={`max-w-3xl transition-all duration-700 ease-in-out ${movieInfoVisible ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0 pointer-events-none"}`}>
                        <h1 className="text-4xl font-extrabold sm:text-6xl">
                            {movie.title}
                        </h1>

                        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-gray-300">
                            <span>{movie.release_date?.slice(0, 4)}</span>

                            <span>
                                <i className="fa-solid fa-star mr-2 text-yellow-300"></i>
                                {movie.vote_average?.toFixed(1)}
                            </span>

                            <span>{movie.runtime} min</span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {movie.genres?.map((genre) => (
                                <span key={genre.id} className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs text-violet-300">
                                    {genre.name}
                                </span>
                            ))}
                        </div>

                        <p className="mt-6 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base">
                            {movie.overview}
                        </p>

                    </div>
                </div>

                {trailer && trailerStarted && trailerPlaying && (
                    <button onClick={toggleTrailerSound} className="absolute bottom-15 right-[185px] z-30 flex items-center shadow-lg gap-2 rounded-full border border-white/20 bg-black/70 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-violet-600">
                        <i className={`fa-solid ${trailerMuted ? "fa-volume-xmark" : "fa-volume-high"}`}></i>
                        {trailerMuted ? "Unmute" : "Mute"}
                    </button>
                )}

            </section>


            {similarMovies.length > 0 && (
                <section className="mx-auto max-w-[1440px] px-6 pb-16 py-40 lg:px-12">

                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-white sm:text-3xl">Similar Movies</h2>
                        <p className="mt-2 text-sm text-gray-400">Movies you might also enjoy</p>
                    </div>

                    <div className="relative">
                        <div ref={similarMoviesRef} onScroll={handleSimilarScroll} className="flex snap-x snap-mandatory gap-5 px-[7%] overflow-x-auto overflow-y-hidden p-12 pb-16 scroll-smooth items-center [scrollbar-width:none] [&::-webkit-scrollbar] :hidden" >

                            {similarMovies.slice(0, 12).map((similarMovie, index) => (
                                <Link
                                    to={`/movie/${similarMovie.id}`}
                                    key={similarMovie.id}
                                    className={`group w-[58%] shrink-0 snap-center sm:w-[32%] lg:w-[20%] transition-all duration-500 ${activeSimilarIndex === index
                                            ? "scale-100 opacity-100"
                                            : "scale-95 opacity-75 hover:opacity-100"
                                        }`}
                                >
                                    <div className="aspect-[2/3] overflow-hidden rounded-2xl bg-[#151126]">
                                        {similarMovie.poster_path ? (
                                            <img
                                                src={`https://image.tmdb.org/t/p/w500${similarMovie.poster_path}`}
                                                alt={similarMovie.title}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="mt-4 truncate font-semibold text-white group-hover:text-violet-400">
                                        {similarMovie.title}
                                    </h3>

                                    <div className="mt-2 flex items-center justify-between text-sm text-gray-400">
                                        
                                        <span>
                                            {similarMovie.release_date?.slice(0, 4) || "N/A"}
                                        </span>

                                        <span>
                                            <i className="fa-solid fa-star mr-2 text-yellow-400" />
                                            {similarMovie.vote_average?.toFixed(1) || "N/A"}
                                        </span>

                                    </div>
                                </Link>
                            ))}

                        </div>

                        <button onClick={() => scrollSimilarMovies(-1)} aria-label="Previous movies" className="absolute left-0 top-[40%] z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#151126] text-white transition-hover:bg-violet-600 shadow-lg">
                            <i className="fa-solid fa-chevron-left" />
                        </button>

                        <button onClick={() => scrollSimilarMovies(1)} aria-label="Next-movies" className=" absolute right-0 top-[40%] z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#151126] text-white transition-hover:bg-violet-600 shadow-lg">
                            <i className="fa-solid fa-chevron-right" />
                        </button>
                    </div>

                </section>
            )}

            <section className="mx-auto max-w-[1440px] px-6 py-12 lg:px-12">

                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white sm:text-3xl">
                        Cast & Crew
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                        Meet the people behind this movie
                    </p>
                </div>

                {director && (
                    <div className="mb-8">
                        <p className="mb-3 text-sm text-gray-400">Director</p>
                        <h3 className="text-lg font-semibold text-white">
                            {director.name}
                        </h3>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {cast.map((person) => (
                        <div key={person.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#120A2A] p-3 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-[0_0_25px_rgba(139, 92, 246, 0.15)]">

                            <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#080710]">
                                {person.profile_path ? (
                                    <img src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                                        alt={person.name} loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-gray-500 text-sm">
                                        No Image
                                    </div>
                                )}
                            </div>

                            <div className="px-1 pb-1 pt-3">

                                <h3 className="truncate font-semibold text-white transition-colors group-hover:text-violet-400">
                                    {person.name}
                                </h3>

                                <p className="mt-1 text-sm truncate text-gray-400">
                                    {person.character || "Cast"}
                                </p>
                            </div>
                        </div>
                    ))}

                </div>
            </section>

        </main >
    );

}

export default MovieDetails;