import { colors } from "@/../theme/tokens";
import { EtaBottomCard } from "@/components/eta-bottom-card";
import { BusMarkerView, StopMarkerView } from "@/components/map-icons";
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from "@maplibre/maplibre-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getRouteShape } from "../../data/lines_shapes";
import { useLiveBuses } from "../../lib/liveBuses";
import {
  computeEtaToStop,
  lerpAngle,
  mapStopsToRoute,
  pointAt,
  prepareRoute,
} from "../../lib/routeMath";
import { getStops } from "../../lib/stops";
import { getWazeMapStyle } from "../../theme/wazeMapStyle";

const ANIM_MS = 8_000; // même cadence que le rafraîchissement serveur (useLiveBuses)
const SNAP_BACK = 0.02;

type AnimatedBus = {
  id: number;
  stalled: boolean;
  contributors: number;
  fromFrac: number;
  toFrac: number;
  currentFrac: number;
  startTime: number;
};

export default function MapScreen() {
  const router = useRouter();
  const { line, stopId } = useLocalSearchParams<{
    line: string;
    stopId?: string;
  }>();

  const mapStyle = useMemo(() => getWazeMapStyle(), []);
  const route = useMemo(
    () => prepareRoute(line ? getRouteShape(line, 0) : []),
    [line],
  );
  const stops = useMemo(
    () => mapStopsToRoute(line ? getStops(line) : [], route),
    [route, line],
  );

  const [selectedBusId, setSelectedBusId] = useState<number | null>(null);
  const [followBus, setFollowBus] = useState(true);

  const { buses: serverBuses } = useLiveBuses(line ?? null, 0);
  const busesRef = useRef<AnimatedBus[]>([]);
  const bearingRef = useRef(0);

  const [renderedBuses, setRenderedBuses] = useState<
    (AnimatedBus & { coord: [number, number]; bearing: number })[]
  >([]);
  const [camTarget, setCamTarget] = useState<{
    coord: [number, number];
    bearing: number;
  }>({
    coord: route.coords[0] ?? [1.2, 6.15],
    bearing: 0,
  });

  const userStop = useMemo(
    () => stops.find((s) => s.id === stopId) ?? stops[stops.length - 1],
    [stops, stopId],
  );

  // Reçoit les nouvelles positions serveur : chaque bus connu glisse de sa position
  // actuelle vers la nouvelle (interpolation fluide), un bus disparu est retiré.
  useEffect(() => {
    const now = performance.now();
    const known = new globalThis.Map<number, AnimatedBus>(
      busesRef.current.map((b) => [b.id, b]),
    );

    busesRef.current = serverBuses.map((sb) => {
      const prev = known.get(sb.id);
      return {
        id: sb.id,
        stalled: sb.stalled,
        contributors: sb.contributors,
        fromFrac: prev ? prev.currentFrac : sb.frac,
        toFrac: sb.frac,
        currentFrac: prev ? prev.currentFrac : sb.frac,
        startTime: now,
      };
    });
  }, [serverBuses]);

  // Boucle d'animation : identique au prototype, juste alimentée par les vraies données
  useEffect(() => {
    let frameId = 0;
    const tick = (now: number) => {
      const updated = busesRef.current.map((b) => {
        const t = Math.min(Math.max((now - b.startTime) / ANIM_MS, 0), 1);
        b.currentFrac = b.fromFrac + (b.toFrac - b.fromFrac) * t;
        return { ...b, ...pointAt(route, b.currentFrac) };
      });
      setRenderedBuses(updated);

      const tracked = updated.find((b) => b.id === selectedBusId) ?? updated[0];
      if (tracked && followBus) {
        const incomingBearing = (tracked.bearing + 180) % 360;
        bearingRef.current = lerpAngle(
          bearingRef.current,
          incomingBearing,
          0.08,
        );
        setCamTarget({ coord: tracked.coord, bearing: bearingRef.current });
      }

      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [route, selectedBusId, followBus]);

  const activeBus =
    renderedBuses.find((b) => b.id === selectedBusId) ?? renderedBuses[0];
  const activeEta = useMemo(
    () =>
      activeBus && userStop
        ? computeEtaToStop(
            activeBus.currentFrac,
            userStop.frac,
            route.totalLength,
          )
        : { minutes: null, statusText: "--", isPassed: false },
    [activeBus, userStop, route.totalLength],
  );

  const routeGeoJSON = useMemo<GeoJSON.Feature<GeoJSON.LineString>>(
    () => ({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: route.coords },
    }),
    [route],
  );

  return (
    <View
      style={styles.container}
      onTouchStart={() => followBus && setFollowBus(false)}
    >
      <Map style={styles.container} mapStyle={mapStyle}>
        <Camera
          center={followBus ? camTarget.coord : undefined}
          zoom={followBus ? 16.8 : undefined}
          pitch={followBus ? 60 : undefined}
          bearing={followBus ? camTarget.bearing : undefined}
          duration={0}
        />

        <GeoJSONSource id="route" data={routeGeoJSON}>
          <Layer
            id="route-casing"
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": colors.textPrimary, "line-width": 13 }}
          />
          <Layer
            id="route-fill"
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": colors.primary, "line-width": 8 }}
          />
        </GeoJSONSource>

        {stops.map((stop, idx) => (
          <Marker key={stop.id} lngLat={[stop.lon, stop.lat]}>
            <StopMarkerView
              name={stop.name}
              color={colors.primary}
              isUserStop={stop.id === userStop?.id}
              isTerminus={idx === 0 || idx === stops.length - 1}
              onPress={() => router.setParams({ stopId: stop.id })}
            />
          </Marker>
        ))}

        {renderedBuses.map((bus) => {
          const eta = userStop
            ? computeEtaToStop(
                bus.currentFrac,
                userStop.frac,
                route.totalLength,
              )
            : { statusText: "--", isPassed: false };
          const isSel =
            bus.id === selectedBusId ||
            (selectedBusId === null && bus === renderedBuses[0]);
          const relativeRotation =
            (((bus.bearing + 180 - camTarget.bearing) % 360) + 360) % 360;

          return (
            <Marker key={bus.id} lngLat={bus.coord}>
              <BusMarkerView
                idText={`Bus ${bus.id}`}
                etaText={bus.stalled ? "?" : eta.statusText}
                color={bus.stalled ? colors.statusGray : colors.statusGreen}
                selected={isSel}
                dimmed={!isSel}
                isPassed={eta.isPassed}
                rotationDeg={followBus && isSel ? 0 : relativeRotation}
                onPress={() => {
                  setSelectedBusId(bus.id);
                  setFollowBus(true);
                }}
              />
            </Marker>
          );
        })}
      </Map>

      <View style={styles.topBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
        >
          {renderedBuses.map((bus) => {
            const isSel = bus.id === selectedBusId;
            const eta = userStop
              ? computeEtaToStop(
                  bus.currentFrac,
                  userStop.frac,
                  route.totalLength,
                )
              : { statusText: "--" };
            return (
              <Pressable
                key={bus.id}
                style={[
                  styles.chip,
                  isSel && {
                    backgroundColor: colors.textPrimary,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => {
                  setSelectedBusId(bus.id);
                  setFollowBus(true);
                }}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: bus.stalled
                        ? colors.statusGray
                        : colors.statusGreen,
                    },
                  ]}
                />
                <Text style={[styles.chipTitle, isSel && styles.white]}>
                  Bus {bus.id}
                </Text>
                <Text style={[styles.chipEta, isSel && { color: "#A5B4FC" }]}>
                  {bus.stalled ? "?" : eta.statusText}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
      </View>

      {!followBus && (
        <Pressable
          style={styles.recenterBtn}
          onPress={() => setFollowBus(true)}
        >
          <Text style={styles.recenterText}>🧭 Suivre</Text>
        </Pressable>
      )}

      <EtaBottomCard
        stopName={userStop?.name ?? "Sélectionne un arrêt"}
        busLabel={activeBus ? `Bus ${activeBus.id}` : "—"}
        busColor={activeBus?.stalled ? colors.statusGray : colors.statusGreen}
        statusText={activeEta.statusText}
        isPassed={activeEta.isPassed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    position: "absolute",
    top: 50,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chipList: { gap: 8, paddingRight: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundCard,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 6,
    elevation: 4,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipTitle: { fontWeight: "800", fontSize: 12, color: colors.textPrimary },
  chipEta: { fontWeight: "700", fontSize: 11, color: colors.textSecondary },
  white: { color: "#FFF" },
  backBtn: {
    backgroundColor: colors.backgroundCard,
    padding: 10,
    borderRadius: 50,
    elevation: 4,
  },
  backIcon: { fontSize: 18, color: colors.textPrimary },
  recenterBtn: {
    position: "absolute",
    top: 104,
    right: 16,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 5,
  },
  recenterText: { color: "#FFF", fontWeight: "700", fontSize: 12 },
});
