import { colors, fontSize, radius } from "@/../theme/tokens";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from "react-native-svg";

interface BusMarkerViewProps {
  idText: string;
  etaText: string;
  color: string;
  selected: boolean;
  dimmed: boolean;
  isPassed: boolean;
  rotationDeg?: number;
  onPress: () => void;
}

export function BusMarkerView({
  idText,
  etaText,
  color,
  selected,
  dimmed,
  isPassed,
  rotationDeg = 0,
  onPress,
}: BusMarkerViewProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.busRoot,
        dimmed && styles.dimmed,
        selected && styles.busSelected,
      ]}
    >
      <View
        style={[
          styles.busLabel,
          selected && styles.busLabelSelected,
          isPassed && styles.busLabelPassed,
        ]}
      >
        <Text style={[styles.busIdText, selected && styles.textWhite]}>
          {idText}
        </Text>
        <View
          style={[
            styles.etaPill,
            { backgroundColor: isPassed ? colors.statusGray : color },
          ]}
        >
          <Text style={styles.etaPillText}>{etaText}</Text>
        </View>
      </View>

      <View style={{ transform: [{ rotate: `${rotationDeg}deg` }] }}>
        <Svg width={44} height={58} viewBox="0 0 44 58">
          {!isPassed && (
            <>
              <Polygon
                points="11,45 5,58 17,58"
                fill="#FEF08A"
                opacity={0.45}
              />
              <Polygon
                points="33,45 27,58 39,58"
                fill="#FEF08A"
                opacity={0.45}
              />
            </>
          )}
          <Ellipse
            cx="22"
            cy="46"
            rx="16"
            ry="4.2"
            fill="rgba(27,31,59,0.32)"
          />
          <Rect
            x="4.5"
            y="27"
            width="3.5"
            height="6"
            rx="1.2"
            fill={colors.textPrimary}
          />
          <Rect
            x="36"
            y="27"
            width="3.5"
            height="6"
            rx="1.2"
            fill={colors.textPrimary}
          />
          <Rect
            x="8"
            y="42"
            width="5.5"
            height="5"
            rx="1.6"
            fill={colors.textPrimary}
          />
          <Rect
            x="30.5"
            y="42"
            width="5.5"
            height="5"
            rx="1.6"
            fill={colors.textPrimary}
          />
          <Path
            d="M11 4 H33 L36.5 22 H7.5 Z"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <Path d="M11 4 H33 L36.5 22 H7.5 Z" fill="#FFFFFF" opacity={0.34} />
          <Rect
            x="15.5"
            y="8.5"
            width="13"
            height="8.5"
            rx="2"
            fill="#F8FAFC"
            opacity={0.92}
          />
          <Rect
            x="17.5"
            y="10.5"
            width="9"
            height="4.5"
            rx="1"
            fill="#CBD5E1"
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
          <Rect
            x="12"
            y="23.2"
            width="20"
            height="3.8"
            rx="1.2"
            fill={colors.textPrimary}
          />
          <Rect
            x="15"
            y="24.4"
            width="14"
            height="1.4"
            rx="0.7"
            fill="#FDE047"
          />
          <Rect x="10" y="28" width="24" height="9.2" rx="2.2" fill="#DCEBFF" />
          <Path
            d="M12 28 L17 28 L13 37.2 H10.5 Z"
            fill="#FFFFFF"
            opacity={0.5}
          />
          <Rect
            x="16.5"
            y="39.6"
            width="11"
            height="2.4"
            rx="1"
            fill={colors.textPrimary}
            opacity={0.75}
          />
          <Circle cx="11.5" cy="40.6" r="2.2" fill="#FEF9C3" />
          <Circle cx="32.5" cy="40.6" r="2.2" fill="#FEF9C3" />
        </Svg>
      </View>
    </Pressable>
  );
}

interface StopMarkerViewProps {
  name: string;
  color: string;
  isUserStop: boolean;
  isTerminus: boolean;
  onPress: () => void;
}

export function StopMarkerView({
  name,
  color,
  isUserStop,
  isTerminus,
  onPress,
}: StopMarkerViewProps) {
  const activeColor = isUserStop ? colors.statusGreen : color;

  return (
    <Pressable onPress={onPress} style={styles.stopRoot}>
      <View
        style={[
          styles.stopLabel,
          isTerminus && styles.stopLabelTerminus,
          isUserStop && styles.stopLabelUser,
        ]}
      >
        {isUserStop && <Text style={styles.userStopTag}>📍 MON ARRÊT</Text>}
        <Text
          style={[styles.stopNameText, isUserStop && styles.textWhite]}
          numberOfLines={1}
        >
          {name}
        </Text>
      </View>

      <Svg
        width={isUserStop ? 32 : 24}
        height={isUserStop ? 42 : 32}
        viewBox="0 0 28 38"
      >
        <Ellipse cx="14" cy="35.6" rx="8" ry="2.4" fill="rgba(27,31,59,0.22)" />
        <Rect
          x="12.4"
          y="15"
          width="3.2"
          height="20.6"
          rx="1.6"
          fill={colors.textMuted}
        />
        <Rect
          x="12.4"
          y="15"
          width="1.3"
          height="20.6"
          rx="0.65"
          fill={colors.border}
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
        <Path
          d="M2 7a5.5 5.5 0 0 1 5.5-5.5h13A5.5 5.5 0 0 1 26 7v3H2z"
          fill="#fff"
          opacity={0.2}
        />
        <Rect x="8" y="5" width="12" height="9.5" rx="2.4" fill="#fff" />
        <Rect
          x="9.6"
          y="6.6"
          width="8.8"
          height="3.4"
          rx="0.9"
          fill={activeColor}
        />
        <Circle cx="11.2" cy="15.2" r="1.4" fill="#fff" />
        <Circle cx="16.8" cy="15.2" r="1.4" fill="#fff" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  busRoot: { alignItems: "center", marginBottom: 14 },
  dimmed: { opacity: 0.48 },
  busSelected: { transform: [{ scale: 1.06 }] },
  busLabel: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundCard,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 3,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: 2,
    gap: 5,
    elevation: 5,
  },
  busLabelSelected: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.primary,
  },
  busLabelPassed: { opacity: 0.75 },
  busIdText: {
    fontSize: fontSize.sm,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  textWhite: { color: "#FFFFFF" },
  etaPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  etaPillText: { color: "#FFFFFF", fontSize: fontSize.sm, fontWeight: "900" },
  stopRoot: { alignItems: "center", marginBottom: 16 },
  stopLabel: {
    backgroundColor: "rgba(255,255,255,0.94)",
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: radius.sm,
    borderWidth: 1.2,
    borderColor: colors.border,
    marginBottom: 2,
    alignItems: "center",
    maxWidth: 132,
    elevation: 3,
  },
  stopLabelTerminus: { borderColor: colors.primary, borderWidth: 1.5 },
  stopLabelUser: {
    backgroundColor: "#064E3B",
    borderColor: colors.statusGreen,
    borderWidth: 1.5,
  },
  userStopTag: {
    fontSize: 8,
    fontWeight: "900",
    color: "#6EE7B7",
    letterSpacing: 0.5,
  },
  stopNameText: { fontSize: 9.5, fontWeight: "700", color: colors.textPrimary },
});
