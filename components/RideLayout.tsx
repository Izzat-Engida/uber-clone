import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { ReactNode } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { icons } from "@/constants";
import { useDriverStore } from "@/store";
import Maps from "./Maps";

const SNAP_POINTS = ["45%", "85%"];

const RideLayout = ({ children, title }: { children: ReactNode; title: string }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const drivers = useDriverStore((state) => state.drivers);

  return (
    <GestureHandlerRootView style={styles.container}>
      <Maps drivers={drivers} showTrip bottomPadding={height * 0.45 + 30} />

      <View style={[styles.header, { top: insets.top + 10 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Image source={icons.backArrow} resizeMode="contain" style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>

      <BottomSheet snapPoints={SNAP_POINTS} index={0} enableDynamicSizing={false}>
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30 }}
        >
          {children}
        </BottomSheetScrollView>
      </BottomSheet>
    </GestureHandlerRootView>
  );
};

export default RideLayout;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  header: { position: "absolute", left: 16, flexDirection: "row", alignItems: "center" },
  back: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 20,
    elevation: 3,
  },
  backIcon: { width: 20, height: 20 },
  title: { fontSize: 20, color: "black", marginLeft: 16, fontWeight: "bold" },
});
