import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";

function MovieDetails() {
    const { id } = useParams();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [trailerStarted, setTrailerStarted] = useState(false);
    const [backdropLoaded, setBackdropLoaded] = useState(false);
    const [trailerPlaying, setTrailerPlaying] = useState(false);

    const playerContainerRef = useRef(null);
    const playerRef = useRef(null);
    const [trailerMuted, setTrailerMuted] = useState(false);
    const [similarMovies, setSimilarMovies] = useState([]);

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
            setTrailerPlaying(false);
            setTrailerStarted(false);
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
                    backgroundImage: backdropLoaded ? `linear-gradient(to right, #080710 5%, rgba(8,7,16,0.65) 60%, transparent), linear-gradient(to top, #080710, transparent 60%), url(${backdrop})` : "linear-gradient(to right, #080710, #120A2A)"
                }} >

                {trailerStarted && trailer && (
                    <div
                        className={`absolute inset-0 z-0 transition-opacity duration-700 ${trailerPlaying ? "opacity-100" : "opacity-0"}`} >
                        <div ref={playerContainerRef} className="h-full w-full" />
                    </div>
                )}

                <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#080170] via-[#080710]/60 to-transparent pointer-events-none"></div>
                <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12">
                    <div className="max-w-3xl">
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

            <section className="mx-auto max-w-[1440px] px-6 py-12">
                <div className="mb-8">

                    <h2 className="text-2xl font-bold text-white">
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

                <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
                    {cast.map((person) => (
                        <div key={person.id} className="group">
                            <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#151126]">
                                {person.profile_path ? (
                                    <img src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                                        alt={person.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-gray-500">
                                        No Image
                                    </div>
                                )}
                            </div>

                            <h3 className="mt-3 font-semibold text-white">
                                {person.name}
                            </h3>
                            <p className="mt-1 text-sm text-gray-400">
                                {person.character || "Cast"}
                            </p>
                        </div>
                    ))}
                </div>

            </section>
        </main>
    );

}

export default MovieDetails;