import { colors, radius } from "@/../theme/tokens";
import { StyleSheet, Text, View } from "react-native";

interface EtaBottomCardProps {
  stopName: string;
  busLabel: string;
  busColor: string;
  statusText: string;
  isPassed: boolean;
}

export function EtaBottomCard({
  stopName,
  busLabel,
  busColor,
  statusText,
  isPassed,
}: EtaBottomCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.sub}>
          TON ARRÊT (clique sur un arrêt pour changer)
        </Text>
        <Text style={styles.stopName} numberOfLines={1}>
          📍 {stopName}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: busColor }]}>
          <Text style={styles.badgeText}>{busLabel}</Text>
        </View>
        <Text style={styles.arrivingText}>
          {isPassed ? "A déjà dépassé ton arrêt" : "Arrive à ton arrêt dans"}
        </Text>
        <View style={[styles.etaBox, isPassed && styles.etaBoxPassed]}>
          <Text style={styles.etaText}>{statusText}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    bottom: 24,
    left: 14,
    right: 14,
    backgroundColor: colors.textPrimary,
    borderRadius: radius.xl,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.primary,
    elevation: 8,
  },
  header: { gap: 2 },
  sub: { color: "#A5B4FC", fontSize: 9, fontWeight: "800", letterSpacing: 0.6 },
  stopName: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  divider: {
    height: 1,
    backgroundColor: "rgba(165,180,252,0.2)",
    marginVertical: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  badgeText: { color: "#FFFFFF", fontWeight: "900", fontSize: 12 },
  arrivingText: { flex: 1, color: "#E2E8F0", fontSize: 12, fontWeight: "600" },
  etaBox: {
    backgroundColor: colors.statusGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  etaBoxPassed: { backgroundColor: colors.statusGray },
  etaText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },
});
