import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

export type LiveBus = {
  id: number;
  lat: number;
  lng: number;
  contributors: number;
  stalled: boolean;
};

const REFRESH_MS = 8_000;

export function useLiveBuses(line: string | null, direction: 0 | 1) {
  const [buses, setBuses] = useState<LiveBus[]>([]);
  const [offline, setOffline] = useState(false);

  const refresh = useCallback(async () => {
    if (!line) return;
    try {
      const { data, error } = await supabase.rpc("get_line_buses", {
        p_line_number: line,
        p_direction: direction,
      });
      if (error) throw error;
      setBuses((data?.buses ?? []) as LiveBus[]);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [line, direction]);

  useEffect(() => {
    if (!line) return;
    refresh();
    const t = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(t);
  }, [line, refresh]);

  return { buses, offline };
}
