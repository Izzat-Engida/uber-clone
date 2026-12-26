import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { images } from "@/constants";
import { useFetch } from "@/lib/fetch";
import { Chat } from "@/types/type";

const ChatList = () => {
  const router = useRouter();
  const { data: chats, loading, error, refetch } = useFetch<Chat[]>("/(api)/message");

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const openChat = (chat: Chat) =>
    router.push({
      pathname: "/(root)/chat/[driverId]",
      params: { driverId: chat.driver_id, name: `${chat.first_name} ${chat.last_name}` },
    });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <FlatList
        data={chats}
        keyExtractor={(item) => String(item.driver_id)}
        contentContainerStyle={styles.list}
        refreshing={loading && chats !== null}
        onRefresh={refetch}
        ListHeaderComponent={<Text style={styles.title}>Chat</Text>}
        ListEmptyComponent={
          error ? (
            <StatusMessage text={error} actionTitle="Try again" onAction={refetch} />
          ) : chats ? (
            <StatusMessage
              image={images.message}
              text="Book a ride and you can message your driver here."
            />
          ) : (
            <StatusMessage loading text="Loading chats..." />
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chat} onPress={() => openChat(item)}>
            <Image source={{ uri: item.profile_image_url }} style={styles.avatar} />
            <View style={styles.info}>
              <Text style={styles.name}>
                {item.first_name} {item.last_name}
              </Text>
              <Text numberOfLines={1} style={styles.preview}>
                {item.last_message || "No messages yet"}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

export default ChatList;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "rgb(246,248,250)" },
  list: { padding: 15, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 15 },
  chat: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    gap: 14,
  },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#eee" },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: "bold" },
  preview: { fontSize: 14, color: "#6b7280" },
});
