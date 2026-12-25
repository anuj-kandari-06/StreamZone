import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import SEO from "../components/SEO";

function SeriesDetails() {
    const { id } = useParams();
    const API = "http://localhost:5000/api";

    const [series, setSeries] = useState(null);
    const [similarSeries, setSimilarSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [backdropLoaded, setBackdropLoaded] = useState(false);
    const [trailerStarted, setTrailerStarted] = useState(false);
    const [trailerPlaying, setTrailerPlaying] = useState(false);
    const [trailerMuted, setTrailerMuted] = useState(false);
    const [infoVisible, setInfoVisible] = useState(true);
    const [activeSimilarIndex, setActiveSimilarIndex] = useState(0);

    const playerContainerRef = useRef(null);
    const playerRef = useRef(null);
    const similarSeriesRef = useRef(null);

    const trailer = series?.videos?.results?.find(
        video =>
            video.site === "YouTube" &&
            video.type === "Trailer" &&
            video.official
    ) || series?.videos?.results?.find(
        video =>
            video.site === "YouTube" &&
            video.type === "Trailer"
    );

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError("");
                setSeries(null);

                const response = await fetch(`${API}/series/details/${id}`);

                if (!response.ok) {
                    throw new Error("Failed to fetch series details");
                }

                const data = await response.json();
                setSeries(data);
            } catch (error) {
                console.error("Series Details Error:", error);
                setError("Unable to load series details.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [id]);

    useEffect(() => {
        const fetchSimilar = async () => {
            try {
                const response = await fetch(`${API}/series/similar/${id}`);

                if (!response.ok) {
                    throw new Error("Failed to fetch similar series");
                }

                const data = await response.json();
                setSimilarSeries(data);
                setActiveSimilarIndex(0);
            } catch (error) {
                console.error("Similar Series Error:", error);
                setSimilarSeries([]);
            }
        };

        fetchSimilar();
    }, [id]);

    useEffect(() => {
        if (!series?.backdrop_path) {
            setBackdropLoaded(false);
            return;
        }

        setBackdropLoaded(false);

        const image = new Image();
        image.src = `https://image.tmdb.org/t/p/original${series.backdrop_path}`;
        image.onload = () => setBackdropLoaded(true);
        image.onerror = () => setBackdropLoaded(false);

        return () => {
            image.onload = null;
            image.onerror = null;
        };
    }, [series]);

    useEffect(() => {
        setTrailerStarted(false);
        setTrailerPlaying(false);
        setTrailerMuted(false);
        setInfoVisible(true);

        if (!trailer) return;

        const timer = setTimeout(() => {
            setTrailerStarted(true);
        }, 3000);

        return () => clearTimeout(timer);
    }, [series, id]);

    useEffect(() => {
        if (!trailerStarted || !trailer || !playerContainerRef.current) {
            return;
        }

        let cancelled = false;
        let playbackTimer;

        const showBackdrop = () => {
            clearTimeout(playbackTimer);
            setTrailerPlaying(false);
            setTrailerStarted(false);
            setInfoVisible(true);
        };

        const loadYouTubeAPI = () => {
            if (window.YT?.Player) {
                return Promise.resolve();
            }

            return new Promise((resolve, reject) => {
                const previousCallback = window.onYouTubeIframeAPIReady;

                const timer = setTimeout(() => {
                    reject(new Error("YouTube API loading timeout"));
                }, 15000);

                window.onYouTubeIframeAPIReady = () => {
                    clearTimeout(timer);
                    previousCallback?.();
                    resolve();
                };

                let script = document.querySelector(
                    'script[src="https://www.youtube.com/iframe_api"]'
                );

                if (!script) {
                    script = document.createElement("script");
                    script.src = "https://www.youtube.com/iframe_api";
                    script.onerror = () => {
                        clearTimeout(timer);
                        reject(new Error("YouTube API failed to load"));
                    };

                    document.head.appendChild(script);
                }
            });
        };

        loadYouTubeAPI()
            .then(() => {
                if (cancelled || !playerContainerRef.current) return;

                playerRef.current = new window.YT.Player(
                    playerContainerRef.current,
                    {
                        videoId: trailer.key,
                        width: "100%",
                        height: "100%",
                        playerVars: {
                            autoplay: 1,
                            controls: 0,
                            playsinline: 1,
                            rel: 0
                        },
                        events: {
                            onReady: event => {
                                event.target.mute();
                                event.target.playVideo();
                                setTrailerMuted(true);

                                playbackTimer = setTimeout(() => {
                                    if (!cancelled) showBackdrop();
                                }, 15000);
                            },
                            onStateChange: event => {
                                if (event.data === window.YT.PlayerState.PLAYING) {
                                    clearTimeout(playbackTimer);
                                    setTrailerPlaying(true);

                                    playbackTimer = setTimeout(() => {
                                        if (!cancelled) {
                                            setInfoVisible(false);
                                        }
                                    }, 2000);
                                }

                                if (event.data === window.YT.PlayerState.ENDED) {
                                    showBackdrop();
                                }
                            },
                            onError: showBackdrop
                        }
                    }
                );
            })
            .catch(error => {
                console.error("YouTube Player Error:", error);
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
    }, [trailerStarted, trailer]);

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

    const scrollSimilar = direction => {
        const slider = similarSeriesRef.current;
        const firstCard = slider?.children[0];

        if (!firstCard) return;

        const gap = window.innerWidth < 640 ? 12 : 20;

        slider.scrollBy({
            left: direction * (firstCard.clientWidth + gap),
            behavior: "smooth"
        });
    };

    const handleSimilarScroll = () => {
        const slider = similarSeriesRef.current;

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

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080710] px-4 text-center text-white">
                Loading series details...
            </div>
        );
    }

    if (error || !series) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080710] px-4 text-center text-red-400">
                {error || "Series not found"}
            </div>
        );
    }

    const cast = series.credits?.cast?.slice(0, 10) || [];
    const creators = series.created_by || [];
    const backdrop = series.backdrop_path
        ? `https://image.tmdb.org/t/p/original${series.backdrop_path}`
        : "";
    const poster = series.poster_path
        ? `https://image.tmdb.org/t/p/w500${series.poster_path}`
        : "";

    return (
        <>
            <SEO
                title={series.name}
                description={series.overview || `Discover ${series.name} on StreamZone. Explore series details, ratings, cast and trailer.`}
                image={poster}
            />
            <main className="min-h-screen overflow-hidden bg-[#080710] text-white">
                <section
                    className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-cover bg-center bg-[#080710] sm:min-h-[650px]"
                    style={{
                        backgroundImage: backdropLoaded
                            ? `linear-gradient(to right, rgba(8,7,16,0.45) 5%, rgba(8,7,16,0.25) 60%, rgba(8,7,16,0.05)), linear-gradient(to top, #080710, transparent 60%), url(${backdrop})`
                            : "linear-gradient(to right, #080710, #120A2A)"
                    }}
                >
                    {trailerStarted && trailer && (
                        <div
                            className={`absolute inset-0 z-0 overflow-hidden transition-opacity duration-700 ${
                                trailerPlaying ? "opacity-100" : "opacity-0"
                            }`}
                        >
                            <div ref={playerContainerRef} className="h-full w-full" />
                        </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#080710]/35 via-[#080710]/20 to-transparent" />

                    <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 pt-24 sm:px-6 sm:py-20 lg:px-12">
                        <div
                            className={`max-w-3xl transition-all duration-700 ${
                                infoVisible
                                    ? "translate-y-0 opacity-100"
                                    : "-translate-y-6 pointer-events-none opacity-0"
                            }`}
                        >
                            <h1 className="break-words text-3xl font-extrabold leading-tight sm:text-4xl sm:leading-tight lg:text-6xl">
                                {series.name}
                            </h1>

                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-300 sm:mt-5 sm:gap-4 sm:text-sm">
                                <span>{series.first_air_date?.slice(0, 4)}</span>
                                <span>
                                    <i className="fa-solid fa-star mr-2 text-yellow-300" />
                                    {series.vote_average?.toFixed(1)}
                                </span>
                                <span>{series.number_of_seasons} Seasons</span>
                                <span>{series.number_of_episodes} Episodes</span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {series.genres?.map(genre => (
                                    <span
                                        key={genre.id}
                                        className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-[11px] text-violet-300 sm:px-4 sm:text-xs"
                                    >
                                        {genre.name}
                                    </span>
                                ))}
                            </div>

                            <p className="mt-5 max-w-2xl text-sm leading-6 text-gray-300 sm:mt-6 sm:text-base sm:leading-7">
                                {series.overview}
                            </p>

                            <p className="mt-3 text-xs text-gray-400 sm:mt-4 sm:text-sm">
                                Status: {series.status}
                            </p>
                        </div>
                    </div>

                    {trailer && trailerStarted && trailerPlaying && (
                        <button
                            onClick={toggleTrailerSound}
                            aria-label={trailerMuted ? "Unmute trailer" : "Mute trailer"}
                            className="absolute bottom-5 right-4 z-30 flex items-center gap-2 rounded-full border border-white/20 bg-black/70 px-4 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur-md transition hover:bg-violet-600 sm:bottom-10 sm:right-12 sm:px-5 sm:py-3 sm:text-sm"
                        >
                            <i className={`fa-solid ${trailerMuted ? "fa-volume-xmark" : "fa-volume-high"}`} />
                            {trailerMuted ? "Unmute" : "Mute"}
                        </button>
                    )}
                </section>

                {similarSeries.length > 0 && (
                    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-20 lg:px-12">
                        <div className="mb-6 sm:mb-8">
                            <h2 className="text-2xl font-bold text-white sm:text-3xl">
                                Similar Series
                            </h2>
                            <p className="mt-2 text-sm text-gray-400">
                                More shows you might enjoy
                            </p>
                        </div>

                        <div className="relative">
                            <div
                                ref={similarSeriesRef}
                                onScroll={handleSimilarScroll}
                                className="flex snap-x snap-mandatory items-center gap-3 overflow-x-auto overflow-y-hidden px-1 pb-10 pt-6 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-[7%] sm:pb-16 sm:pt-12"
                            >
                                {similarSeries.slice(0, 12).map((show, index) => (
                                    <Link
                                        to={`/series/${show.id}`}
                                        key={show.id}
                                        className={`group w-[68%] shrink-0 snap-center transition-all duration-500 sm:w-[32%] lg:w-[20%] ${
                                            activeSimilarIndex === index
                                                ? "scale-100 opacity-100"
                                                : "scale-95 opacity-75 hover:opacity-100"
                                        }`}
                                    >
                                        <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#151126] sm:rounded-2xl">
                                            {show.poster_path ? (
                                                <img
                                                    src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
                                                    alt={show.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                                    No Image
                                                </div>
                                            )}
                                        </div>

                                        <h3 className="mt-3 truncate text-sm font-semibold text-white group-hover:text-violet-400 sm:mt-4 sm:text-base">
                                            {show.name}
                                        </h3>

                                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-400 sm:text-sm">
                                            <span>
                                                {show.first_air_date?.slice(0, 4) || "N/A"}
                                            </span>
                                            <span className="shrink-0">
                                                <i className="fa-solid fa-star mr-1 text-yellow-400 sm:mr-2" />
                                                {show.vote_average?.toFixed(1) || "N/A"}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            <button
                                onClick={() => scrollSimilar(-1)}
                                aria-label="Previous series"
                                className="absolute left-0 top-[40%] z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#151126] text-white shadow-lg transition hover:bg-violet-600 sm:flex"
                            >
                                <i className="fa-solid fa-chevron-left" />
                            </button>

                            <button
                                onClick={() => scrollSimilar(1)}
                                aria-label="Next series"
                                className="absolute right-0 top-[40%] z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#151126] text-white shadow-lg transition hover:bg-violet-600 sm:flex"
                            >
                                <i className="fa-solid fa-chevron-right" />
                            </button>
                        </div>
                    </section>
                )}

                <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-12">
                    <div className="mb-6 sm:mb-8">
                        <h2 className="text-2xl font-bold text-white sm:text-3xl">
                            Cast & Creators
                        </h2>
                        <p className="mt-2 text-sm text-gray-400">
                            Meet the people behind this series
                        </p>
                    </div>

                    {creators.length > 0 && (
                        <div className="mb-6 sm:mb-8">
                            <p className="mb-3 text-sm text-gray-400">Created By</p>
                            <div className="flex flex-wrap gap-2 sm:gap-3">
                                {creators.map(person => (
                                    <span
                                        key={person.id}
                                        className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-300 sm:px-4 sm:text-sm"
                                    >
                                        {person.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                        {cast.map(person => (
                            <div
                                key={person.id}
                                className="group overflow-hidden rounded-xl border border-white/10 bg-[#120A2A] p-2 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-[0_0_25px_rgba(139,92,246,0.15)] sm:rounded-2xl sm:p-3"
                            >
                                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#080710] sm:rounded-xl">
                                    {person.profile_path ? (
                                        <img
                                            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                                            alt={person.name}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-xs text-gray-500 sm:text-sm">
                                            No Image
                                        </div>
                                    )}
                                </div>

                                <div className="px-1 pb-1 pt-3">
                                    <h3 className="truncate text-sm font-semibold text-white group-hover:text-violet-400 sm:text-base">
                                        {person.name}
                                    </h3>
                                    <p className="mt-1 truncate text-xs text-gray-400 sm:text-sm">
                                        {person.roles?.[0]?.character || person.character || "Cast"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </>
    );
}

export default SeriesDetails;
