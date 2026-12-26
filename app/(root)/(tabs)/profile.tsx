import { useClerk, useUser } from "@clerk/clerk-expo";
import { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import StatusMessage from "@/components/StatusMessage";
import { icons } from "@/constants";

type User = NonNullable<ReturnType<typeof useUser>["user"]>;

const ProfileForm = ({ user }: { user: User }) => {
  const { signOut } = useClerk();
  const [firstName, setFirstName] = useState(user.firstName ?? "");
  const [lastName, setLastName] = useState(user.lastName ?? "");
  const [saving, setSaving] = useState(false);

  const changed =
    firstName.trim() !== (user.firstName ?? "") || lastName.trim() !== (user.lastName ?? "");

  const save = async () => {
    setSaving(true);
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() });
    } catch (error: any) {
      Alert.alert("Could not save", error?.errors?.[0]?.longMessage || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Signing out makes the (root) layout redirect to the sign-in screen.
  const logOut = () =>
    signOut().catch(() => Alert.alert("Error", "Could not sign out. Try again."));

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Your Profile</Text>
      <Image source={{ uri: user.imageUrl }} style={styles.avatar} />
      <InputField
        label="First name"
        icon={icons.person}
        value={firstName}
        onChangeText={setFirstName}
        autoCapitalize="words"
      />
      <InputField
        label="Last name"
        icon={icons.person}
        value={lastName}
        onChangeText={setLastName}
        autoCapitalize="words"
      />
      <InputField
        label="Email"
        icon={icons.email}
        value={user.primaryEmailAddress?.emailAddress ?? ""}
        editable={false}
        inputStyle={styles.readOnly}
      />
      <CustomButton
        title="Save changes"
        onPress={save}
        isLoading={saving}
        disabled={!changed || !firstName.trim()}
        style={styles.button}
      />
      <CustomButton title="Sign Out" bgVariant="danger" onPress={logOut} style={styles.button} />
    </ScrollView>
  );
};

const ProfileScreen = () => {
  const { user } = useUser();
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {user ? <ProfileForm user={user} /> : <StatusMessage loading text="Loading..." />}
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  content: { padding: 20, paddingBottom: 110 },
  title: { fontSize: 24, fontWeight: "bold" },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignSelf: "center",
    marginVertical: 16,
    backgroundColor: "#eee",
  },
  readOnly: { color: "#6b7280" },
  button: { marginTop: 16 },
});
