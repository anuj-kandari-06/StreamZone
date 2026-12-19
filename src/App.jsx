import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/MainLayout";

import Home from "./Pages/Home";
import Movies from "./Pages/Movies";
import Series from "./Pages/Series";
import Explore from "./Pages/Explore";

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/series" element={<Series />} />
        <Route path="/explore" element={<Explore />} />
      </Routes>
    </MainLayout>
  );
}

export default App;