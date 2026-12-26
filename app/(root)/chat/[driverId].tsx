import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { icons } from "@/constants";
import { useApi, useFetch } from "@/lib/fetch";
import { Message } from "@/types/type";

const REFRESH_MS = 5000;

const ChatScreen = () => {
  const { driverId, name } = useLocalSearchParams<{ driverId: string; name?: string }>();
  const url = `/(api)/message/${driverId}`;
  const api = useApi();
  const { data: messages, loading, error, refetch } = useFetch<Message[]>(url);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(refetch, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refetch]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError(null);
    try {
      await api(url, { body });
      setText("");
      await refetch();
    } catch (err) {
      setSendError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const canSend = text.trim() !== "" && !sending;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={12}
        >
          <Image source={icons.backArrow} style={styles.back} resizeMode="contain" />
        </TouchableOpacity>
        <Text style={styles.name}>{name || "Chat"}</Text>
      </View>

      <KeyboardAvoidingView style={styles.body} behavior="padding">
        {messages?.length ? (
          <FlatList
            inverted
            data={messages}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const mine = item.sender === "user";
              return (
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                  <Text style={[styles.message, mine && styles.mineText]}>{item.body}</Text>
                </View>
              );
            }}
          />
        ) : (
          <View style={styles.empty}>
            {!messages && error ? (
              <StatusMessage text={error} actionTitle="Try again" onAction={refetch} />
            ) : (
              <StatusMessage
                loading={!messages && loading}
                text={messages ? "No messages yet. Say hello!" : "Loading messages..."}
              />
            )}
          </View>
        )}

        {sendError && <Text style={styles.error}>{sendError}</Text>}
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor="gray"
            maxLength={1000}
            multiline
            style={styles.input}
          />
          <TouchableOpacity
            onPress={send}
            disabled={!canSend}
            accessibilityRole="button"
            style={[styles.send, !canSend && styles.sendDisabled]}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  back: { width: 22, height: 22 },
  name: { fontSize: 18, fontWeight: "bold" },
  body: { flex: 1 },
  empty: { flex: 1, justifyContent: "center" },
  list: { padding: 16, gap: 8 },
  bubble: { maxWidth: "80%", borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14 },
  mine: { alignSelf: "flex-end", backgroundColor: "#0286FF" },
  theirs: { alignSelf: "flex-start", backgroundColor: "#f1f3f5" },
  message: { fontSize: 16, color: "#111" },
  mineText: { color: "white" },
  error: { color: "#dc2626", textAlign: "center", padding: 6 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", padding: 12, gap: 10 },
  input: {
    flex: 1,
    maxHeight: 120,
    fontSize: 16,
    color: "#111",
    backgroundColor: "#f1f3f5",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  send: {
    backgroundColor: "#0286FF",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  sendDisabled: { opacity: 0.5 },
  sendText: { color: "white", fontWeight: "bold", fontSize: 15 },
});
