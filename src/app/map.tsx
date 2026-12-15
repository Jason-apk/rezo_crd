import { colors } from "@/../theme/tokens";
import { AppButton } from "@/components/app-button";
import { BusMarkerView, StopMarkerView } from "@/components/map-markers";
import {
    Camera,
    GeoJSONSource,
    Layer,
    Map,
    Marker,
} from "@maplibre/maplibre-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getRouteShape } from "../../data/lines_shapes";
import { useLiveBuses } from "../../lib/liveBuses";
import { getStops } from "../../lib/stops";
import { getWazeMapStyle } from "../../theme/wazeMapStyle";

export default function MapScreen() {
  const router = useRouter();
  const { line, stopId } = useLocalSearchParams<{
    line: string;
    stopId?: string;
  }>();
  const mapStyle = useMemo(() => getWazeMapStyle(), []);

  const shape = useMemo(() => (line ? getRouteShape(line, 0) : []), [line]);
  const stops = useMemo(() => (line ? getStops(line) : []), [line]);
  const { buses, offline } = useLiveBuses(line ?? null, 0);

  const routeGeoJSON = useMemo<GeoJSON.Feature<GeoJSON.LineString>>(
    () => ({
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: shape.map((p) => [p.lon, p.lat]),
      },
    }),
    [shape],
  );

  const center: [number, number] = shape.length
    ? [
        shape[Math.floor(shape.length / 2)].lon,
        shape[Math.floor(shape.length / 2)].lat,
      ]
    : [1.2, 6.15];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <View style={styles.container}>
        <Map style={styles.map} mapStyle={mapStyle}>
          <Camera
            center={center}
            zoom={13}
            pitch={0}
            bearing={0}
            duration={0}
          />

          <GeoJSONSource id="route" data={routeGeoJSON}>
            <Layer
              id="route-casing"
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": colors.textPrimary, "line-width": 7 }}
            />
            <Layer
              id="route-fill"
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": colors.primary, "line-width": 4 }}
            />
          </GeoJSONSource>

          {stops.map((stop) => (
            <Marker key={stop.id} lngLat={[stop.lon, stop.lat]}>
              <StopMarkerView
                name={stop.name}
                isUserStop={stop.id === stopId}
              />
            </Marker>
          ))}

          {buses.map((bus) => (
            <Marker key={bus.id} lngLat={[bus.lng, bus.lat]}>
              <BusMarkerView
                etaLabel={bus.stalled ? "?" : "●"}
                color={bus.stalled ? colors.statusGray : colors.statusGreen}
                stalled={bus.stalled}
              />
            </Marker>
          ))}
        </Map>

        {offline && (
          <View style={styles.offlineBanner}>
            <AppButton
              title="Pas de connexion — réessai en cours"
              onPress={() => {}}
              disabled
            />
          </View>
        )}

        <View style={styles.backButton}>
          <AppButton title="← Retour" onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  backButton: { position: "absolute", top: 12, left: 12, right: 12 },
  offlineBanner: { position: "absolute", bottom: 12, left: 12, right: 12 },
});
