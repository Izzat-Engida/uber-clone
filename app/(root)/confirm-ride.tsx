import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import CustomButton from "@/components/CustomButton";
import DriverCard from "@/components/DriverCard";
import RideLayout from "@/components/RideLayout";
import StatusMessage from "@/components/StatusMessage";
import { useApi } from "@/lib/fetch";
import { useDriverStore, useLocationStore } from "@/store";
import { Quotes } from "@/types/type";

const ConfirmRide = () => {
  const api = useApi();
  const { drivers, selectedDriver, setSelectedDriver, setQuotes } = useDriverStore();
  const { userLatitude, userLongitude, destinationLatitude, destinationLongitude } =
    useLocationStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setQuotes(
        await api<Quotes>("/(api)/ride/quote", {
          origin_latitude: userLatitude,
          origin_longitude: userLongitude,
          destination_latitude: destinationLatitude,
          destination_longitude: destinationLongitude,
        }),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [api, setQuotes, userLatitude, userLongitude, destinationLatitude, destinationLongitude]);

  useEffect(() => {
    // Skip the reload when the trip is cleared after a finished booking
    if (destinationLatitude !== null) loadQuotes();
  }, [loadQuotes, destinationLatitude]);

  const renderContent = () => {
    if (loading) return <StatusMessage loading text="Finding drivers near you..." />;
    if (error) return <StatusMessage text={error} actionTitle="Try again" onAction={loadQuotes} />;
    if (!drivers.length) {
      return (
        <StatusMessage
          text="No drivers can reach you right now."
          actionTitle="Try again"
          onAction={loadQuotes}
        />
      );
    }
    return (
      <>
        {drivers.map((driver) => (
          <DriverCard
            key={driver.id}
            item={driver}
            selected={selectedDriver}
            setSelected={() => setSelectedDriver(driver.id)}
          />
        ))}
        <CustomButton
          title={selectedDriver ? "Confirm Ride" : "Choose a driver"}
          disabled={!selectedDriver}
          onPress={() => router.push("/(root)/book-ride")}
          style={{ marginTop: 20 }}
        />
      </>
    );
  };

  return <RideLayout title="Choose a Driver">{renderContent()}</RideLayout>;
};

export default ConfirmRide;
