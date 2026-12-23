import { Link } from "react-router-dom";

function MovieCard({ movie }) {
    const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null;

const date = movie.release_date || movie.first_air_date;
const year = date ? date.slice(0, 4) : "N/A"; 

    return (
        <Link to={`/movie/${movie.id}`}
         className="group overflow-hidden rounded-xl border border-white/10 bg-[#100e1b] transition-xl duration-300 hover:-translate-y-1 hover:border-violet-500/50">
            <div className="relative aspect-[2/3] overflow-hidden">
                {posterUrl ? (
                    <img src={posterUrl}
                        alt={movie.title || "Movie Poster"}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                    <div className="flex h-full items-center justify-center bg-[#1a1728] text-sm text-gray-400">
                        No Poster Available
                    </div>
                )}

                <span className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-1 text-xs font-bold text-yellow-400">
                    <i className="fa-solid fa-star mr-1"></i>
                    {movie.vote_average?.toFixed(1) || "N/A"}
                </span>
            </div>

            <div className="p-4">
                <h3 className="truncate font-bold text-white"> {movie.title} </h3>
                <p className="mt-2 text-sm text-gray-400"> {year} </p>
            </div>
        </Link>
    );
}

export default MovieCard;