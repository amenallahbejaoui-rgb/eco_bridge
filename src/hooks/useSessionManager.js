import { useEffect, useRef, useCallback } from "react";
import { useAuthStore } from "../store/authStore";
import { getStoredAuthSession } from "../services/authSession";
import { decodeJwtPayload } from "../services/authSession";

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const WARNING_TIME_MS = 5 * 60 * 1000; // Show warning 5 minutes before expiry
const CHECK_INTERVAL_MS = 1000; // Check every second

export const useSessionManager = (onWarning, onExpired) => {
  const inactivityTimeoutRef = useRef(null);
  const checkIntervalRef = useRef(null);
  const warningShownRef = useRef(false);
  const lastActivityRef = useRef(Date.now());

  const getTokenExpiryTime = useCallback(() => {
    const session = getStoredAuthSession();
    if (!session.accessToken) {
      return null;
    }

    // Try to get expiry from stored value first
    if (session.accessTokenExpiresAtUtc) {
      const expiryTime = new Date(session.accessTokenExpiresAtUtc).getTime();
      if (!isNaN(expiryTime)) {
        return expiryTime;
      }
    }

    // Fallback: decode JWT and get exp claim
    const decodedToken = decodeJwtPayload(session.accessToken);
    if (decodedToken?.exp) {
      return decodedToken.exp * 1000; // Convert from seconds to milliseconds
    }

    return null;
  }, []);

  const resetInactivityTimer = useCallback(() => {
    lastActivityRef.current = Date.now();

    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
    }

    inactivityTimeoutRef.current = setTimeout(() => {
      const token = useAuthStore.getState().token;
      if (token) {
        console.warn("Session expired due to inactivity");
        useAuthStore.getState().logout();
        onExpired?.("inactivity");
      }
    }, INACTIVITY_TIMEOUT_MS);
  }, [onExpired]);

  const handleUserActivity = useCallback(() => {
    resetInactivityTimer();
    warningShownRef.current = false; // Reset warning when user is active
  }, [resetInactivityTimer]);

  useEffect(() => {
    // Set up activity listeners
    const events = ["mousedown", "keydown", "touchstart", "click"];

    events.forEach((event) => {
      window.addEventListener(event, handleUserActivity);
    });

    // Initial inactivity timer setup
    resetInactivityTimer();

    // Set up expiry check interval
    checkIntervalRef.current = setInterval(() => {
      const token = useAuthStore.getState().token;
      if (!token) {
        return; // No token, nothing to check
      }

      const expiryTime = getTokenExpiryTime();
      if (!expiryTime) {
        return; // Can't determine expiry time
      }

      const now = Date.now();
      const timeUntilExpiry = expiryTime - now;

      // Token has expired
      if (timeUntilExpiry <= 0) {
        clearInterval(checkIntervalRef.current);
        useAuthStore.getState().logout();
        warningShownRef.current = false;
        onExpired?.("token");
        return;
      }

      // Show warning if within 5 minutes of expiry and haven't shown it yet
      if (timeUntilExpiry <= WARNING_TIME_MS && !warningShownRef.current) {
        warningShownRef.current = true;
        onWarning?.(Math.ceil(timeUntilExpiry / 1000)); // Pass seconds remaining
      }

      // Reset warning if beyond 5 minutes again (user moved inactivity)
      if (timeUntilExpiry > WARNING_TIME_MS && warningShownRef.current) {
        warningShownRef.current = false;
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      // Cleanup
      events.forEach((event) => {
        window.removeEventListener(event, handleUserActivity);
      });

      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }

      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [getTokenExpiryTime, resetInactivityTimer, handleUserActivity, onWarning, onExpired]);

  return {
    resetInactivityTimer,
    getTokenExpiryTime
  };
};
