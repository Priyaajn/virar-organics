
import { useEffect, useState } from "react";
import API from "./services/api";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    API.get("/health")
      .then((response) => setMessage(response.data.message))
      .catch(() => setMessage("Backend connection failed"));
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-green-50">
      <h1 className="text-4xl font-bold text-green-800">
        Virar Organics
      </h1>

      <p className="mt-4 text-gray-600">
        Freshness. Quality. Nature.
      </p>

      <div className="mt-6 rounded-lg bg-white p-5 shadow">
        <p className="font-semibold">Backend Status:</p>
        <p className="mt-2 text-green-700">{message}</p>
      </div>
    </div>
  );
}

export default App;
