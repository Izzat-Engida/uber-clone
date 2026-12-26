import { useSSO } from "@clerk/clerk-expo";
import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { icons } from "@/constants";
import CustomButton from "./CustomButton";

WebBrowser.maybeCompleteAuthSession();

const GoogleIcon = () => (
  <Image source={icons.google} resizeMode="contain" style={styles.googleIcon} />
);

const OAuth = () => {
  const { startSSOFlow } = useSSO();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { createdSessionId, setActive, authSessionResult } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: makeRedirectUri({ scheme: "uberclone" }),
      });
      // Once the session is active, the (auth) layout moves on to the home screen.
      if (createdSessionId) await setActive?.({ session: createdSessionId });
      else if (authSessionResult?.type === "success") {
        setError("Google sign in could not be completed. Please try again.");
      }
    } catch (err: any) {
      console.log("Google sign in error:", JSON.stringify(err, null, 2));
      setError(err?.errors?.[0]?.longMessage || "Google sign in failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>Or</Text>
        <View style={styles.line} />
      </View>
      <CustomButton
        title="Continue with Google"
        onPress={signInWithGoogle}
        isLoading={isLoading}
        IconLeft={GoogleIcon}
        bgVariant="outline"
        textVariant="outlineT"
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

export default OAuth;

const styles = StyleSheet.create({
  container: { marginTop: 20 },
  divider: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  line: { flex: 1, height: 1, backgroundColor: "#ccc" },
  or: { marginHorizontal: 10, fontSize: 16 },
  googleIcon: { width: 20, height: 20 },
  error: { color: "#dc2626", fontSize: 14, textAlign: "center", marginTop: 12 },
});
