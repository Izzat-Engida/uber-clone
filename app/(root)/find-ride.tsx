import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";
import CustomButton from "@/components/CustomButton";
import LocationInput from "@/components/GoogleTextInput";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { useLocationStore } from "@/store";

const FindRide = () => {
  const {
    userAddress,
    destinationAddress,
    setDestinationLocation,
    setUserLocation,
  } = useLocationStore();

  return (
    <RideLayout title="Find Ride">
      <Text style={styles.label}>From</Text>
      <LocationInput
        icon={icons.target}
        initialLocation={userAddress}
        handlePress={setUserLocation}
      />
      <Text style={styles.label}>To</Text>
      <LocationInput
        icon={icons.map}
        initialLocation={destinationAddress}
        handlePress={setDestinationLocation}
      />
      <CustomButton
        title="Find Now"
        disabled={!userAddress || !destinationAddress}
        onPress={() => router.push("/(root)/confirm-ride")}
        style={styles.button}
      />
    </RideLayout>
  );
};

export default FindRide;

const styles = StyleSheet.create({
  label: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  button: { marginTop: 20 },
});
