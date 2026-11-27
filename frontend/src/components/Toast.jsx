
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { useShop } from "../context/ShopContext";

function Toast() {
  const { notification, setNotification } = useShop();

  if (!notification) return null;

  const isError = notification.type === "error";

  return (
    <div className="fixed right-5 top-20 z-[100] w-[calc(100%-40px)] max-w-sm animate-[slideIn_.3s_ease-out]">
      <div
        className={`flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-xl ${
          isError ? "border-red-100" : "border-green-100"
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isError
              ? "bg-red-50 text-red-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          {isError ? (
            <AlertCircle size={22} />
          ) : (
            <CheckCircle2 size={22} />
          )}
        </div>

        <p className="flex-1 text-sm font-medium text-gray-800">
          {notification.message}
        </p>

        <button
          onClick={() => setNotification(null)}
          aria-label="Close notification"
          className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

export default Toast;
