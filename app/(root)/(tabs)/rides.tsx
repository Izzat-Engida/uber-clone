import { useUser } from "@clerk/clerk-expo";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RideCard from "@/components/Rides";
import StatusMessage from "@/components/StatusMessage";
import { images } from "@/constants";
import { useFetch } from "@/lib/fetch";
import { Ride } from "@/types/type";

const RidesScreen = () => {
  const { user } = useUser();
  const { data: rides, loading, error, refetch } = useFetch<Ride[]>(
    user ? `/(api)/ride/${user.id}` : null,
  );

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <FlatList
        data={rides}
        keyExtractor={(item) => String(item.ride_id)}
        renderItem={({ item }) => <RideCard ride={item} onChange={refetch} />}
        contentContainerStyle={styles.list}
        refreshing={loading && rides !== null}
        onRefresh={refetch}
        ListHeaderComponent={<Text style={styles.title}>Your Rides</Text>}
        ListEmptyComponent={
          error ? (
            <StatusMessage text={error} actionTitle="Try again" onAction={refetch} />
          ) : rides ? (
            <StatusMessage image={images.noResult} text="You haven't taken any rides yet." />
          ) : (
            <StatusMessage loading text="Loading your rides..." />
          )
        }
      />
    </SafeAreaView>
  );
};

export default RidesScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "rgb(246,248,250)" },
  list: { padding: 15, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 15 },
});
