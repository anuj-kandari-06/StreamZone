import { Link } from "react-router-dom";

function MovieCard({ movie, mediaType = "movie" }) {
    const title = movie.title || movie.name || "Untitled";
    const posterUrl = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null;
    const date = movie.release_date || movie.first_air_date;
    const year = date ? date.slice(0, 4) : "N/A";
    const rating = Number.isFinite(Number(movie.vote_average))
        ? Number(movie.vote_average).toFixed(1)
        : "N/A";

    return (
        <Link
            to={mediaType === "tv" ? `/series/${movie.id}` : `/movie/${movie.id}`}
            aria-label={`View ${title} details`}
            className="group block min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#100e1b] transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50"
        >
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 transition-all duration-300 group-hover:border-violet-500/60 group-hover:shadow-[0_0_22px_rgba(139,92,246,0.22)]">
                {posterUrl ? (
                    <img
                        src={posterUrl}
                        alt={`${title} poster`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-[#1a1728] px-2 text-center text-xs text-gray-400 sm:text-sm">
                        No Poster Available
                    </div>
                )}
                <span className="absolute right-2 top-2 rounded-md bg-black/70 px-1.5 py-1 text-[10px] font-bold text-yellow-400 sm:right-3 sm:top-3 sm:px-2 sm:text-xs">
                    <i className="fa-solid fa-star mr-1" aria-hidden="true" />
                    {rating}
                </span>
            </div>
            <div className="p-2.5 sm:p-4">
                <h3 className="truncate text-xs font-bold text-white sm:text-base">
                    {title}
                </h3>
                <p className="mt-1.5 text-[10px] text-gray-400 sm:mt-2 sm:text-sm">
                    {year}
                </p>
            </div>
        </Link>
    );
}

export default MovieCard;
