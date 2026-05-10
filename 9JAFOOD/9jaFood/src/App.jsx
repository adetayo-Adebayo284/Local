import Header from "./components/Header";
import Menu from "./components/Menu";
import Cart from "./components/Cart";

function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Menu />
      </main>
      <Cart />
    </div>
  );
}

export default App;

