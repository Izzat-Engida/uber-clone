import { useAuth, useUser } from "@clerk/clerk-expo";
import { Redirect, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useApi } from "@/lib/fetch";

const Layout = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const api = useApi();

  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName || email?.split("@")[0];

  // Keep our own users table in step with Clerk, however the user signed in.
  useEffect(() => {
    if (!email || !name) return;
    api("/(api)/user", { name, email }).catch((error) =>
      console.log("Could not save user:", error.message),
    );
  }, [api, email, name]);

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="find-ride" />
        <Stack.Screen name="confirm-ride" />
        <Stack.Screen name="book-ride" />
        <Stack.Screen name="chat/[driverId]" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
};

export default Layout;
