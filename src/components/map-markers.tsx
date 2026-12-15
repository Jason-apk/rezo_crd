import { colors, fontSize, radius } from "@/../../theme/tokens";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

type BusMarkerProps = {
  etaLabel: string;
  color: string;
  stalled: boolean;
  onPress?: () => void;
};

export function BusMarkerView({
  etaLabel,
  color,
  stalled,
  onPress,
}: BusMarkerProps) {
  return (
    <Pressable onPress={onPress} style={styles.busRoot}>
      <View style={[styles.busLabel, stalled && styles.busLabelStalled]}>
        <View
          style={[
            styles.etaPill,
            { backgroundColor: stalled ? colors.statusGray : color },
          ]}
        >
          <Text style={styles.etaPillText}>{etaLabel}</Text>
        </View>
      </View>
      <Svg width={36} height={46} viewBox="0 0 44 58">
        <Ellipse cx="22" cy="46" rx="16" ry="4.2" fill="rgba(27,31,59,0.25)" />
        <Rect x="8" y="42" width="5.5" height="5" rx="1.6" fill="#1B1F3B" />
        <Rect x="30.5" y="42" width="5.5" height="5" rx="1.6" fill="#1B1F3B" />
        <Path
          d="M11 4 H33 L36.5 22 H7.5 Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
        <Rect
          x="7.5"
          y="21"
          width="29"
          height="23.5"
          rx="5"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        <Rect x="10" y="28" width="24" height="9.2" rx="2.2" fill="#DCEBFF" />
        <Circle cx="11.5" cy="40.6" r="2.2" fill="#FEF9C3" />
        <Circle cx="32.5" cy="40.6" r="2.2" fill="#FEF9C3" />
      </Svg>
    </Pressable>
  );
}

export function StopMarkerView({
  name,
  isUserStop,
}: {
  name: string;
  isUserStop: boolean;
}) {
  const activeColor = isUserStop ? colors.statusGreen : colors.primary;
  return (
    <View style={styles.stopRoot}>
      {isUserStop && (
        <View style={styles.stopLabel}>
          <Text style={styles.userStopTag} numberOfLines={1}>
            📍 {name}
          </Text>
        </View>
      )}
      <Svg
        width={isUserStop ? 26 : 18}
        height={isUserStop ? 34 : 24}
        viewBox="0 0 28 38"
      >
        <Ellipse cx="14" cy="35.6" rx="7" ry="2.2" fill="rgba(27,31,59,0.2)" />
        <Rect
          x="12.4"
          y="15"
          width="3.2"
          height="20.6"
          rx="1.6"
          fill="#9AA0B4"
        />
        <Rect
          x="2"
          y="1.5"
          width="24"
          height="18"
          rx="5.5"
          fill={activeColor}
          stroke="#fff"
          strokeWidth="1.8"
        />
        <Rect x="8" y="5" width="12" height="9.5" rx="2.4" fill="#fff" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  busRoot: { alignItems: "center" },
  busLabel: {
    backgroundColor: colors.backgroundCard,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radius.md,
    marginBottom: 2,
    elevation: 4,
  },
  busLabelStalled: { opacity: 0.75 },
  etaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  etaPillText: { color: "#fff", fontSize: fontSize.sm, fontWeight: "800" },
  stopRoot: { alignItems: "center" },
  stopLabel: {
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginBottom: 2,
    maxWidth: 120,
  },
  userStopTag: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});
