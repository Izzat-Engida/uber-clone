import { ActivityIndicator, Image, ImageSourcePropType, StyleSheet, Text, View } from "react-native";
import CustomButton from "./CustomButton";

type Props = {
  loading?: boolean;
  text: string;
  image?: ImageSourcePropType;
  actionTitle?: string;
  onAction?: () => void;
};

/** Shown in place of content that is loading, empty or failed. */
const StatusMessage = ({ loading, text, image, actionTitle, onAction }: Props) => (
  <View style={styles.container}>
    {loading && <ActivityIndicator size="large" color="#0286FF" />}
    {image && <Image source={image} style={styles.image} resizeMode="contain" />}
    <Text style={styles.text}>{text}</Text>
    {actionTitle && <CustomButton title={actionTitle} onPress={onAction} style={styles.button} />}
  </View>
);

export default StatusMessage;

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", padding: 24, gap: 14 },
  image: { width: 180, height: 180 },
  text: { fontSize: 16, color: "#6b7280", textAlign: "center" },
  button: { width: 180 },
});
