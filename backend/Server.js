
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

const cache = new Map();
const pendingRequests = new Map();

const CACHE_TTL = 10 * 60 * 1000;

async function getTMDBData(endpoint) {
    const cachedData = cache.get(endpoint);

    if (cachedData) {
        if (cachedData.expiresAt > Date.now()) {
            return cachedData.data;
        }

        cache.delete(endpoint);
    }

    if (pendingRequests.has(endpoint)) {
        return pendingRequests.get(endpoint);
    }

    if (!process.env.TMDB_API_KEY) {
        throw new Error("TMDB API Key is missing");
    }

    const request = (async () => {
        const url = new URL(`https://api.themoviedb.org/3${endpoint}`);

        url.searchParams.set("api_key", process.env.TMDB_API_KEY);

        const response = await fetch(url);

        if (!response.ok) {
            const error = new Error("TMDB request failed");
            error.status = response.status;
            throw error;
        }

        const data = await response.json();

        cache.set(endpoint, {
            data,
            expiresAt: Date.now() + CACHE_TTL
        });

        return data;
    })();

    pendingRequests.set(endpoint, request);

    try {
        return await request;
    } finally {
        pendingRequests.delete(endpoint);
    }
}

app.get("/", (req, res) => {
    res.send("STREAMZONE Backend is running!");
});

app.get("/api/movies/trending", async (req, res) => {
    try {
        const data = await getTMDBData("/trending/movie/day");
        res.json(data.results || []);
    } catch (error) {
        console.error("Trending API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch trending movies"
        });
    }
});

app.get("/api/movies/popular", async (req, res) => {
    try {
        const data = await getTMDBData("/movie/popular");
        res.json(data.results || []);
    } catch (error) {
        console.error("Popular API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch popular movies"
        });
    }
});

app.get("/api/movies/top-rated", async (req, res) => {
    try {
        const data = await getTMDBData("/movie/top_rated");
        res.json(data.results || []);
    } catch (error) {
        console.error("Top Rated API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch top rated movies"
        });
    }
});

app.get("/api/movies/upcoming", async (req, res) => {
    try {
        const data = await getTMDBData("/movie/upcoming");
        res.json(data.results || []);
    } catch (error) {
        console.error("Upcoming API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch upcoming movies"
        });
    }
});

app.get("/api/movies/search", async (req, res) => {
    try {
        const query = req.query.query?.trim();

        if (!query) {
            return res.status(400).json({
                message: "Search query is required"
            });
        }

        const data = await getTMDBData(
            `/search/multi?query=${encodeURIComponent(query)}&include_adult=false`
        );

        const results = (data.results || []).filter(
            (item) =>
                item.media_type === "movie" ||
                item.media_type === "tv"
        );

        res.json(results);

    } catch (error) {
        console.error("Search API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to search movies and TV shows"
        });
    }
});

app.get("/api/movies/details/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const data = await getTMDBData(
            `/movie/${id}?append_to_response=credits,videos`
        );

        res.json(data);

    } catch (error) {
        console.error("Movie Details API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch movie details"
        });
    }
});

app.get("/api/movies/similar/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const data = await getTMDBData(`/movie/${id}/similar`);

        res.json(data.results || []);

    } catch (error) {
        console.error("Similar Movies API Error:", error);

        res.status(error.status || 500).json({
            message: "Failed to fetch similar movies"
        });
    }
});

app.get("/api/movies/genres" ,async (req, res) => {
    try{
        const data = await getTMDBData("/genre/movie/list");
        res.json(data.genres || []);
    } catch (error) {
        console.error("Genre fetch error:",error);
        res.status(500).json({
             error: "Failed to fetch movie genre" });
    }
});

app.get("/api/movies/discover", async (req, res) => {
    try{
        const page = Math.max(1,Number(req.query.page) || 1);
        const sortBy = req.query.sort_by || "popularity.desc";
        const genre = req.query.genre;

        const allowedSorts = [
            "popularity.desc", 
            "vote_average.desc",
            "primary_release_date.desc"
        ];

        if(!allowedSorts.includes(sortBy)) {
            return res.status(400).json({
                error: "Invalid sort option"
            });
        }
        const params = new URLSearchParams({
            page: String(page),
            sort_by: sortBy,
            include_adult: "false",
            "vote_count.gte": "50"
        });

        if(genre) {
            if(!/^\d+$/.test(genre)) {
                return res.status(400).json ({
                    error: "Invalid genre"
                });
            }

            params.set("with_genres", genre);
        }

        const data = await getTMDBData(`/discover/movie?${params.toString()}`);
        res.json(data);
    } catch (error) {
        console.error("Discover movies error:", error);
        res.status(500).json({
            error: "Failed to fetch movies"
        });
    }
});

app.get("/api/series/discover", async(req, res) => {
    try{
        const page = Math.max(1, Number(req.query.page) || 1);
        const sortBy = req.query.sort_by || "popularity.desc";
        const genre = req.query.genre;

        const allowedSorts = [
            "popularity.desc",
            "vote_average.desc",
            "first_air_date.desc"
        ];

        if(!allowedSorts.includes(sortBy)) {
            return res.status(400).json({
                error: "Invalid sort option"
            });
        }

        const params = new URLSearchParams({
            page: String(page),
            sort_by: sortBy,
            include_adult: "false",
            "vote_count.gte": "50"
        });

        if(genre) {
            if(!/^\d+$/.test(genre)) {
                return res.status(400).json({
                    error: "Invalid genre"
                });
            }
            params.set("with_genres", genre);
        }

        const data = await getTMDBData(`/discover/tv?${params.toString()}`);
        res.json(data);
    } catch (error) {
        console.error("Discover Series Error:", error);
        res.status(error.status || 500).json({
            error: "Failed to fetch TV series"
        });
    }
});

app.get("/api/series/genres", async(req, res) => {
    try{
        const data = await getTMDBData("/genre/tv/list");
        res.json(data.genres || []);
    } catch (error) {
        console.error("TV Genres Error:", error);
        res.status(error.status || 500).json({
            error: "Failed to fetch TV genres"
        });
    }
});

app.get("/api/series/details/:id", async(req, res) => {
    try{
        const { id } = req.params;
        if(!/^\d+$/.test(id)) {
            return res.status(400).json({
                error: "Invalid series ID"
            });
        }

        const data = await getTMDBData(`/tv/${id}?append_to_response=credits,videos`);
        res.json(data);
    }catch(error) {
        console.error("TV Series Details Error:", error);
        res.status(error.status || 500).json({
            error: "Failed to fetch TV series details"
        });
    }
});

app.get("/api/series/similar/:id", async(req, res) => {
    try{
        const { id } = req.params;

        if(!/^\d+$/.test(id)) {
            return res.status(400).json({
                error: "Invalid series ID"
            });
        }

        const data = await getTMDBData(`/tv/${id}/similar`);
        res.json(data.results || []);
    }catch(error) {
        console.error("Similar TV Series Error:", error);
        res.status(error.status || 500).json({
            error: "Failed to fetch similar Tv series"
        });
    }
    
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`STREAMZONE Backend running on port ${PORT}`);
});
