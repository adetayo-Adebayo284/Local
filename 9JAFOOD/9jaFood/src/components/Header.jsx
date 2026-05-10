export default function Header() {
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-600">FoodieApp</h1>
        <div className="space-x-4">
          <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
            Login
          </button>
          <button className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">
            Signup
          </button>
        </div>
      </div>
    </header>
  );
}
