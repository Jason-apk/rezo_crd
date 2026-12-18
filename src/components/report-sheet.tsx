import { colors, fontSize, radius, spacing } from "@/../theme/tokens";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export type ReportKind = "BREAKDOWN" | "FULL";

type ReportOption = {
  kind: ReportKind;
  emoji: string;
  label: string;
  color: string;
};

const OPTIONS: ReportOption[] = [
  {
    kind: "BREAKDOWN",
    emoji: "🔧",
    label: "En panne",
    color: colors.statusRose,
  },
  {
    kind: "FULL",
    emoji: "🧍‍♂️",
    label: "Bus complet",
    color: colors.statusAmber,
  },
];

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (kind: ReportKind) => void;
};

export function ReportSheet({ visible, onClose, onSelect }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Signaler un problème</Text>
          <Text style={styles.subtitle}>
            Les autres usagers verront ton signalement.
          </Text>

          <View style={styles.grid}>
            {OPTIONS.map((opt) => (
              <Pressable
                key={opt.kind}
                style={styles.item}
                onPress={() => onSelect(opt.kind)}
              >
                <View
                  style={[styles.iconCircle, { backgroundColor: opt.color }]}
                >
                  <Text style={styles.iconText}>{opt.emoji}</Text>
                </View>
                <Text style={styles.itemLabel}>{opt.label}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Annuler</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const CIRCLE_SIZE = 64;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(27,31,59,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.backgroundCard,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: "center",
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  item: { alignItems: "center", width: 90, gap: spacing.xs },
  iconCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  iconText: { fontSize: 28 },
  itemLabel: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.textPrimary,
    textAlign: "center",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  cancelText: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontWeight: "600",
  },
});
