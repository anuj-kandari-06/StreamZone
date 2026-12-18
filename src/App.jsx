import Header from "./components/Header";
import Footer from "./components/Footer";

function App() {
  return (
    <div className="min-h-screen bg-[#070412] text-white">
      <Header />
      <main className="mx-auto max-w-[1440px] px-6 py-10">
        <h1 className="text-3xl font-bold">
          Welcome to StreamZone
        </h1>

        <p className="mt-2 text-gray-400">
          Your world of entertainment.
        </p>
      </main>
      <Footer />
    </div>
  );
}

export default App;