import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function SessionExpiryWarning() {
  const [isOpen, setIsOpen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(null);
  const [expireReason, setExpireReason] = useState(null);
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const handleWarning = (seconds) => {
    setSecondsRemaining(seconds);
    setExpireReason(null);
    setIsOpen(true);
  };

  const handleExpired = (reason) => {
    setExpireReason(reason);
    setIsOpen(true);
    setSecondsRemaining(null);
  };

  // Expose handlers globally for useSessionManager
  useEffect(() => {
    window.__sessionWarning = handleWarning;
    window.__sessionExpired = handleExpired;

    return () => {
      delete window.__sessionWarning;
      delete window.__sessionExpired;
    };
  }, []);

  useEffect(() => {
    if (secondsRemaining === null || secondsRemaining <= 0 || expireReason) {
      return;
    }

    const timer = setTimeout(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsRemaining, expireReason]);

  const handleLogoutNow = () => {
    logout();
    setIsOpen(false);
    navigate("/login", { replace: true });
  };

  const handleExtendSession = () => {
    setIsOpen(false);
    setSecondsRemaining(null);
    setExpireReason(null);
  };

  if (!isOpen) {
    return null;
  }

  const isExpired = expireReason !== null;
  const isInactivity = expireReason === "inactivity";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        {isExpired ? (
          <>
            <h2 className="text-xl font-semibold text-red-600">
              {isInactivity ? "Session Expired - Inactivity" : "Session Expired"}
            </h2>
            <p className="mt-2 text-sm text-gray-700">
              {isInactivity
                ? "Your session has ended due to inactivity. Please log in again."
                : "Your session has expired. Please log in again."}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleLogoutNow}
                className="w-full rounded bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
              >
                Go to Login
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-amber-600">
              Session Expiring Soon
            </h2>
            <p className="mt-2 text-sm text-gray-700">
              Your session will expire in{" "}
              <span className="font-semibold">
                {Math.floor(secondsRemaining / 60)}m {secondsRemaining % 60}s
              </span>
              . Would you like to stay logged in?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleExtendSession}
                className="flex-1 rounded bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700"
              >
                Stay Logged In
              </button>
              <button
                onClick={handleLogoutNow}
                className="flex-1 rounded bg-gray-300 px-4 py-2 font-medium text-gray-800 hover:bg-gray-400"
              >
                Logout Now
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
