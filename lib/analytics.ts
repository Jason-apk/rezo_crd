// utils/analytics.ts
import { getDeviceId } from "../lib/deviceId";
import { supabase } from "../lib/supabase";

export type TrackedAction = "wait_heartbeat" | "eta_view";

// Fire-and-forget : une erreur d'analytics ne doit JAMAIS casser l'écran ETA.
export async function logEvent(action: TrackedAction): Promise<void> {
  try {
    const deviceId = await getDeviceId();
    await supabase.rpc("log_event", {
      p_device_hash: deviceId,
      p_action: action,
    });
  } catch {
    // silencieux volontairement (réseau coupé, 3G faible...)
  }
}
