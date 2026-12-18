import { colors, spacing } from "@/../theme/tokens";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = { onPress: () => void; active: boolean; disabled?: boolean };

export function ReportFab({ onPress, active, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.fab,
        {
          backgroundColor: active ? colors.statusRose : colors.primary,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Text style={{ fontSize: 30 }}>{active ? "✓" : "⚠️"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: spacing.lg,
    right: spacing.lg,
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});
