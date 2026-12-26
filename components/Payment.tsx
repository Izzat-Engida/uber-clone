import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Modal from "react-native-modal";
import { images } from "@/constants";
import { useApi } from "@/lib/fetch";
import { formatPrice } from "@/lib/utils";
import { useLocationStore } from "@/store";
import { PaymentProps } from "@/types/type";
import CustomButton from "./CustomButton";

type Checkout = { ride_id: number; checkout_url: string };

const Payment = ({ fullName, email, driver }: PaymentProps) => {
  const api = useApi();
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const location = useLocationStore();

  const run = async (action: () => Promise<void>) => {
    setIsLoading(true);
    setMessage(null);
    try {
      await action();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPayment = async (rideId: number) => {
    const { payment_status } = await api<{ payment_status: string }>("/(api)/ride/verify", {
      ride_id: rideId,
    });
    if (payment_status === "paid") setSuccess(true);
    else setMessage("We haven't received your payment yet.");
  };

  const pay = () =>
    run(async () => {
      let current = checkout;
      if (!current) {
        current = await api<Checkout>("/(api)/ride/create", {
          origin_address: location.userAddress,
          origin_latitude: location.userLatitude,
          origin_longitude: location.userLongitude,
          destination_address: location.destinationAddress,
          destination_latitude: location.destinationLatitude,
          destination_longitude: location.destinationLongitude,
          driver_id: driver.id,
          fare_price: driver.price,
          name: fullName,
          email,
        });
        setCheckout(current);
      }
      // Unlike openBrowserAsync, this waits for the page to close on Android too.
      await WebBrowser.openAuthSessionAsync(current.checkout_url, null);
      await checkPayment(current.ride_id);
    });

  const goHome = () => {
    setSuccess(false);
    router.dismissTo("/(root)/(tabs)/home");
    location.clearDestination();
  };

  return (
    <View style={styles.container}>
      {message && <Text style={styles.message}>{message}</Text>}
      <CustomButton
        title={checkout ? "Open payment page again" : `Pay ${formatPrice(driver.price)}`}
        onPress={pay}
        isLoading={isLoading}
      />
      {checkout && (
        <CustomButton
          title="I've paid, check again"
          bgVariant="outline"
          textVariant="outlineT"
          disabled={isLoading}
          onPress={() => run(() => checkPayment(checkout.ride_id))}
        />
      )}

      <Modal isVisible={success} onBackdropPress={goHome} onBackButtonPress={goHome}>
        <View style={styles.modal}>
          <Image source={images.check} style={styles.check} />
          <Text style={styles.title}>Booking placed successfully</Text>
          <Text style={styles.subtitle}>
            Your payment is confirmed and your ride with {driver.first_name} is booked.
          </Text>
          <CustomButton title="Go Home" onPress={goHome} />
        </View>
      </Modal>
    </View>
  );
};

export default Payment;

const styles = StyleSheet.create({
  container: { gap: 12, marginTop: 10 },
  message: { fontSize: 15, color: "#b45309", textAlign: "center" },
  modal: {
    alignItems: "center",
    backgroundColor: "white",
    padding: 24,
    borderRadius: 30,
    gap: 16,
  },
  check: { width: 100, height: 100 },
  title: { fontSize: 22, textAlign: "center" },
  subtitle: { fontSize: 16, textAlign: "center" },
});
