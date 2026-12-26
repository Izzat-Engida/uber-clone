import { useClerk, useUser } from "@clerk/clerk-expo";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LocationInput from "@/components/GoogleTextInput";
import Maps from "@/components/Maps";
import RideCard from "@/components/Rides";
import StatusMessage from "@/components/StatusMessage";
import { icons, images } from "@/constants";
import { useFetch } from "@/lib/fetch";
import { useLocationStore } from "@/store";
import { MarkerData, Ride, SelectedLocation } from "@/types/type";

export default function Home() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { userLatitude, userLongitude, setDestinationLocation, setUserLocation } =
    useLocationStore();
  const [locationError, setLocationError] = useState<string | null>(null);

  const { data: rides, error, refetch } = useFetch<Ride[]>(
    user ? `/(api)/ride/${user.id}` : null,
  );
  const { data: drivers } = useFetch<MarkerData[]>(
    userLatitude !== null && userLongitude !== null
      ? `/(api)/driver?latitude=${userLatitude}&longitude=${userLongitude}`
      : null,
  );

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const locateUser = useCallback(async () => {
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError("Allow location access to see drivers near you.");
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync();
      const [place] = await Location.reverseGeocodeAsync(coords).catch(() => []);
      setUserLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
        address:
          [place?.name, place?.city || place?.region].filter(Boolean).join(", ") ||
          "Current location",
      });
    } catch {
      setLocationError("We couldn't find your location. Is GPS turned on?");
    }
  }, [setUserLocation]);

  useEffect(() => {
    locateUser();
  }, [locateUser]);

  const chooseDestination = (location: SelectedLocation) => {
    setDestinationLocation(location);
    router.push("/(root)/find-ride");
  };

  const confirmSignOut = () =>
    Alert.alert("Sign out?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () =>
          signOut().catch(() => Alert.alert("Error", "Could not sign out. Try again.")),
      },
    ]);

  // Passed as an element, not a component, so typing in the search box doesn't
  // lose focus when this screen re-renders.
  const header = (
    <>
      <View style={styles.welcome}>
        <Text style={styles.welcomeText}>Welcome {user?.firstName} 👋</Text>
        <TouchableOpacity
          onPress={confirmSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          hitSlop={8}
        >
          <Image source={icons.out} style={styles.signOut} />
        </TouchableOpacity>
      </View>
      <LocationInput icon={icons.search} handlePress={chooseDestination} />
      <Text style={styles.heading}>Your Current Location</Text>
      <View style={styles.map}>
        {locationError && userLatitude === null ? (
          <StatusMessage text={locationError} actionTitle="Try again" onAction={locateUser} />
        ) : (
          <Maps drivers={drivers ?? []} />
        )}
      </View>
      <Text style={styles.heading}>Recent Rides</Text>
    </>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <FlatList
        data={rides?.slice(0, 5)}
        keyExtractor={(item) => String(item.ride_id)}
        renderItem={({ item }) => <RideCard ride={item} onChange={refetch} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ListEmptyComponent={
          error ? (
            <StatusMessage text={error} actionTitle="Try again" onAction={refetch} />
          ) : rides ? (
            <StatusMessage image={images.noResult} text="No recent rides" />
          ) : (
            <StatusMessage loading text="Loading your rides..." />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "rgb(246,248,250)" },
  list: { paddingHorizontal: 15, paddingBottom: 100 },
  welcome: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 10,
  },
  welcomeText: { fontSize: 20, fontWeight: "bold" },
  signOut: { width: 30, height: 30 },
  heading: { fontSize: 20, fontWeight: "bold", marginTop: 10, marginBottom: 7 },
  map: {
    height: 300,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: "#e9edf1",
  },
});
