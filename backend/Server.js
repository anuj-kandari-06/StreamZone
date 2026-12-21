import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res)=>{
    res.send("STREAMZONE Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`STREAMZONE Backend running on port ${PORT}`);
});

app.get("/api/movies/trending", async (req, res) => {
    try{
        const response = await fetch(`https://api.themoviedb.org/3/trending/movie/day?api_key=${process.env.TMDB_API_KEY}`);

        if(!response.ok) {
            return res.status(response.status).json({
                message:"Failed to fetch movies from TMDB"
            });
        }

        const data = await response.json();
        res.json(data.results);
    }catch(error){
        console.error("TMDB API Error:",error);
        res.status(500).json({
            message: "Something went-wrong while fetching movies"
        });
    }
});

app.get("/api/movies/popular", async (req, res) => {
    try{
        const response = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${process.env.TMDB_API_KEY}`);

        const data = await response.json();
        res.json(data.results);
    }catch(error){
        console.error(error);
        res.status(500).json({
             message : "Failed to fetch popular movies"
        });
    }
});

app.get("/api/movies/top-rated", async(req, res) => {
    try{
        const response = await fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${process.env.TMDB_API_KEY}`);

        const data = await response.json();
        res.json(data.results);
    }catch(error) {
        console.error(error);
        res.status(500).json( {
            message : "Failed to fetch top rated movies"
        });
    }
});

app.get("/api/movies/upcoming", async (req, res) => {
    try{
        const response = await fetch(`https://api.themoviedb.org/3/movie/upcoming?api_key=${process.env.TMDB_API_KEY}`);

        const data = await response.json();
        res.json(data.results);
    }catch (error) {
        console.error(error);
        res.status(500).json ({
            message: "Failed to fetch upcoming movies"
        });
    }
});

app.get("/api/movies/details/:id", async (req, res) => {
    try{
        const { id } = req.params;
        const response = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${process.env.TMDB_API_KEY}&append_to_response=credits,videos`);

        if(!response.ok) {
            return res.status(response.status).json({
                message: "Failed to fetch movie details"
            });
        }

        const data = await response.json();
        res.json(data);
    }catch (error) {
        console.error("Movie Details API Error:", error);
        res.status(500).json({
            message: "Something went wrong while fetching movie details"
        });
    }
});

app.get("/api/movies/similar/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const response = await fetch(`https://api.themoviedb.org/3/movie/${id}/similar?api_key=${process.env.TMDB_API_KEY}`);

        if(!response.ok) {
            return res.status(response.status).json ({
                message: "Failed to fetch similar movies"
            });
        }

        const data = await response.json();
        res.json(data.results);
    }catch (error) {
        console.error("Similar Movies API Error:", error);
        res.status(500).json({
            message: "Something went wrong while fetching similar movies"
        });
    }
});