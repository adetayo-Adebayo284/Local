export default function FoodCard({ item }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col items-center">
      <img src={item.img} alt={item.name} className="w-32 h-32 object-cover mb-4 rounded"/>
      <h3 className="font-bold text-lg">{item.name}</h3>
      <p className="text-gray-700 mb-4">₦{item.price}</p>
      <button className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">
        Add to Cart
      </button>
    </div>
  );
}
