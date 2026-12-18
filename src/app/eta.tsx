import { colors, fontSize, radius, spacing } from "@/../theme/tokens";
import { AppButton } from "@/components/app-button";
import { FeedbackOverlay } from "@/components/feedback-overlay";
import { InlineLoader } from "@/components/inline-loader";
import { usePostTripFeedback } from "@/hooks/usePostTripFeedback";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWaitHeartbeat } from "../../hooks/useWaitHeartbeat";
import { logEvent } from "../../lib/analytics";
import { useEta, type RankedBus } from "../../lib/eta";
import { getLineName, getStops } from "../../lib/stops";

function label(bus: RankedBus): string {
  if (bus.passed)
    return bus.next_stop_name ? `→ ${bus.next_stop_name}` : "Déjà passé";
  if (bus.reported_breakdown && bus.stalled) return "En panne";
  if (bus.minutes <= 0) return "Arrivé";
  return `${bus.minutes} min`;
}

function statusColor(bus: RankedBus) {
  if (bus.status === "GRAY") return colors.statusGray;
  if (bus.status === "GREEN") return colors.statusGreen;
  if (bus.status === "ORANGE") return colors.statusAmber;
  return colors.statusRose;
}

export default function Eta() {
  const router = useRouter();
  const [dismissedCount, setDismissedCount] = useState(0);

  const { line, stopId } = useLocalSearchParams<{
    line: string;
    stopId: string;
  }>();
  const { buses, loading, hasLoadedOnce, offline } = useEta(
    stopId ?? null,
    line ?? null,
  );

  const stopName = line
    ? getStops(line).find((s) => s.id === stopId)?.name
    : undefined;
  // la liste affichée ignore les N premiers bus "traités"
  const visibleBuses = buses.slice(dismissedCount);
  const activeBuses = visibleBuses.filter((b) => !b.passed);
  const passedBuses = visibleBuses.filter((b) => b.passed);

  const top = activeBuses[0];
  const rest = activeBuses.slice(1);

  const arrived = !!top && top.minutes <= 0 && !top.stalled;
  const { showFeedback, respond } = usePostTripFeedback(arrived);

  async function handleFeedback(positive: boolean) {
    await respond(positive);
    setDismissedCount((n) => n + 1); // on passe au bus suivant de la liste
  }

  let variant: "normal" | "panne" | "arrived" | "offline" | "no_tracking" =
    "normal";
  if (offline) variant = "offline";
  else if (!top && passedBuses.length === 0) variant = "no_tracking";
  else if (!top && passedBuses.length > 0)
    variant = "no_tracking"; // reste "aucun bus à venir", mais la liste ci-dessous montrera les bus passés
  else if (top.reported_breakdown && top.stalled) variant = "panne";
  else if (arrived) variant = "arrived";

  // dans le composant de l'écran ETA :
  useWaitHeartbeat(true);

  useEffect(() => {
    logEvent("eta_view"); // une fois à l'ouverture, et à chaque changement d'arrêt
  }, [stopId]);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background, marginTop: 20 }}
      edges={["top"]}
    >
      <StatusBar
        barStyle={"dark-content"}
        backgroundColor={colors.background}
      />

      {!hasLoadedOnce ? (
        <InlineLoader />
      ) : !top ? (
        <Text style={styles.etaMessage}>
          {passedBuses.length > 0
            ? "Le prochain bus n'est pas encore détecté"
            : "Aucun bus détecté pour l'instant"}
        </Text>
      ) : (
        <>
          <Text style={styles.etaBusLabel}>Bus 1</Text>
          <Text style={[styles.etaNumber, { color: statusColor(top) }]}>
            {label(top)}
          </Text>
          {top.reported_full && <Text style={styles.fullTag}>Plein</Text>}
        </>
      )}

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerLine}>{line ? getLineName(line) : ""}</Text>
          {stopName && (
            <Text style={styles.headerStop}>Arrêt : {stopName}</Text>
          )}
        </View>
        <AlertZone variant={variant} />
        <View style={styles.etaZone}>
          {loading ? (
            <InlineLoader />
          ) : variant === "panne" ? (
            <Text style={styles.etaMessage}>
              En attente d'un bus disponible
            </Text>
          ) : variant === "offline" ? (
            <Text style={styles.etaMessage}>Pas de connexion internet</Text>
          ) : !top && variant === "no_tracking" ? (
            <Text style={styles.etaMessage}>
              {passedBuses.length > 0
                ? "Le prochain bus n'est pas encore détecté"
                : "Aucun bus détecté pour l'instant"}
            </Text>
          ) : variant === "arrived" ? (
            <Text style={styles.etaMessage}>Le bus est arrivé à ton arrêt</Text>
          ) : (
            <>
              <Text style={styles.etaBusLabel}>Bus 1</Text>
              <Text style={[styles.etaNumber, { color: statusColor(top!) }]}>
                {label(top!)}
              </Text>
              {top!.reported_full && <Text style={styles.fullTag}>Plein</Text>}
            </>
          )}
        </View>
        {rest.length > 0 && (
          <ScrollView
            style={styles.rankingList}
            showsVerticalScrollIndicator={false}
          >
            {rest.map((bus, i) => (
              <View key={i} style={styles.rankingRow}>
                <Text style={styles.rankingText}>Bus {i + 2}</Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.xs,
                  }}
                >
                  {bus.reported_full && (
                    <Text style={styles.fullTag}>Plein</Text>
                  )}
                  <Text
                    style={[styles.rankingText, { color: statusColor(bus) }]}
                  >
                    {label(bus)}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {passedBuses.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: spacing.sm }]}>
              Déjà passés
            </Text>
            <ScrollView
              style={styles.rankingList}
              showsVerticalScrollIndicator={false}
            >
              {passedBuses.map((bus, i) => (
                <View key={`passed-${i}`} style={styles.rankingRowPassed}>
                  <Text style={styles.rankingTextPassed}>Bus</Text>
                  <Text style={styles.rankingTextPassed}>{label(bus)}</Text>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {showFeedback && <FeedbackOverlay onRespond={handleFeedback} />}
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-evenly",
          gap: spacing.sm,
          marginBottom: 80,
        }}
      >
        <AppButton title="← Changer d'arrêt" onPress={() => router.back()} />
        <AppButton
          title="🗺️ Carte"
          onPress={() =>
            router.push({ pathname: "/map", params: { line, stopId } })
          }
        />
      </View>
    </SafeAreaView>
  );
}

function AlertZone({ variant }: { variant: string }) {
  if (variant === "panne")
    return (
      <View style={[styles.alertCard, { borderLeftColor: colors.statusRose }]}>
        <Text style={styles.alertLabel}>Alerte</Text>
        <Text style={styles.alertMessage}>
          Ce bus rencontre un souci, on suit le suivant pour toi
        </Text>
      </View>
    );
  if (variant === "no_tracking")
    return (
      <View style={[styles.alertCard, { borderLeftColor: colors.statusGray }]}>
        <Text style={styles.alertLabel}>Info</Text>
        <Text style={styles.alertMessage}>
          Pas encore de bus détecté sur cette ligne
        </Text>
      </View>
    );
  if (variant === "arrived")
    return (
      <View style={[styles.alertCard, { borderLeftColor: colors.statusGreen }]}>
        <Text style={styles.alertLabel}>Info</Text>
        <Text style={styles.alertMessage}>Le bus est à ton arrêt</Text>
      </View>
    );
  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.sm },
  header: { alignItems: "center", marginTop: spacing.xs },
  headerLine: {
    fontSize: fontSize.md,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerStop: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginTop: 10,
    marginBottom: 25,
  },
  alertCard: {
    flexDirection: "row",
    backgroundColor: colors.backgroundCard,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  alertLabel: {
    fontWeight: "700",
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  alertMessage: { fontSize: fontSize.base, color: colors.textPrimary, flex: 1 },
  etaZone: { flex: 1, alignItems: "center", justifyContent: "center" },
  etaNumber: { fontSize: fontSize.hugeX, fontWeight: "bold" },
  etaMessage: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.textPrimary,
    textAlign: "center",
  },
  etaBusLabel: {
    fontSize: fontSize.base,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  rankingList: {
    maxHeight: 160,
    backgroundColor: colors.backgroundCard,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rankingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
  },
  fullTag: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.statusAmber,
    backgroundColor: "#FFF3CD",
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  rankingText: { fontSize: fontSize.base, color: colors.textPrimary },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  rankingRowPassed: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
    opacity: 0.6,
  },
  rankingTextPassed: { fontSize: fontSize.base, color: colors.textSecondary },
});
