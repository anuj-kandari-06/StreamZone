import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/MainLayout";
import ScrollToTop from "./components/ScrollToTop";

import Home from "./Pages/Home";
import Movies from "./Pages/Movies";
import Series from "./Pages/Series";
import Explore from "./Pages/Explore";
import MovieDetails from "./Pages/MovieDetails";
import Search from "./Pages/Search";
import SeriesDetails from "./Pages/SeriesDetails";


function App() {
  return (
    <MainLayout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/series" element={<Series />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/search" element={<Search />} />
        <Route path="/movie/:id" element={<MovieDetails />} />
        <Route path="/series/:id" element={<SeriesDetails />} />
      </Routes>
    </MainLayout>
  );
}

export default App;