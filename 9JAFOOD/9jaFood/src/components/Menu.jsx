import FoodCard from "../FoodCard";

const foodItems = [
  { id: 1, name: "Burger", price: 5000, img: "https://via.placeholder.com/150" },
  { id: 2, name: "Pizza", price: 8000, img: "https://via.placeholder.com/150" },
  { id: 3, name: "Fries", price: 2000, img: "https://via.placeholder.com/150" },
  { id: 4, name: "Sushi", price: 12000, img: "https://via.placeholder.com/150" },
  { id: 5, name: "Pasta", price: 7000, img: "https://via.placeholder.com/150" },
];

export default function Menu() {
  return (
    <section>
      <h2 className="text-3xl font-bold mb-6 text-center">Our Menu</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {foodItems.map(item => (
          <FoodCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
