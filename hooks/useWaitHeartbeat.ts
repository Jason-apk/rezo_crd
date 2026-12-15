// hooks/useWaitHeartbeat.ts
import { useEffect } from "react";
import { AppState } from "react-native";
import { logEvent } from "../lib/analytics";

const HEARTBEAT_MS = 30_000;

// Envoie un signal "je regarde l'ETA" toutes les 30 s,
// uniquement quand l'app est au premier plan.
export function useWaitHeartbeat(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let interval: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (interval) return;
      logEvent("wait_heartbeat");
      interval = setInterval(() => logEvent("wait_heartbeat"), HEARTBEAT_MS);
    };

    const stop = () => {
      if (!interval) return;
      clearInterval(interval);
      interval = null;
    };

    if (AppState.currentState === "active") start();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") start();
      else stop();
    });

    return () => {
      stop();
      subscription.remove();
    };
  }, [enabled]);
}
