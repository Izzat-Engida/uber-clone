import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ButtonProps } from "@/types/type";

const COLORS = {
  primary: "#007bff",
  secondary: "#6c757d",
  danger: "#dc3545",
  default: "#FFFFFF",
  outline: "transparent",
  success: "#28a745",
  outlineT: "black",
};

const CustomButton = ({
  title,
  bgVariant = "primary",
  textVariant = "default",
  IconLeft,
  IconRight,
  isLoading = false,
  disabled,
  style,
  ...props
}: ButtonProps) => {
  const inactive = disabled || isLoading;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      {...props}
      disabled={inactive}
      style={[
        styles.button,
        // Android draws a shadow through transparent buttons
        bgVariant === "outline" && styles.outline,
        { backgroundColor: COLORS[bgVariant] },
        inactive && styles.inactive,
        style,
      ]}
    >
      <View style={styles.content}>
        {isLoading ? (
          <ActivityIndicator size="small" color={COLORS[textVariant]} />
        ) : (
          IconLeft && <IconLeft style={styles.icon} />
        )}
        <Text style={[styles.text, { color: COLORS[textVariant] }]}>{title}</Text>
        {IconRight && <IconRight style={styles.icon} />}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: "100%",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    shadowColor: "#a3a3a3",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 4,
  },
  outline: {
    borderWidth: 1,
    borderColor: "#ccc",
    elevation: 0,
    shadowOpacity: 0,
  },
  inactive: { opacity: 0.6 },
  content: { flexDirection: "row", alignItems: "center" },
  text: { fontSize: 16, marginHorizontal: 8, fontWeight: "bold" },
  icon: { marginHorizontal: 4 },
});

export default CustomButton;
