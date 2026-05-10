export default function Cart() {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t p-4 flex justify-between items-center">
      <p className="font-bold">Items: 3 | Total: ₦20,000</p>
      <button className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">
        Checkout
      </button>
    </div>
  );
}
