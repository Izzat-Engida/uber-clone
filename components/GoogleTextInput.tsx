import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { icons } from "@/constants";
import { LocationInputProps } from "@/types/type";

type Place = { place_id: string; lat: number; lon: number; formatted: string };

const LocationInput = ({
  icon = icons.search,
  initialLocation,
  containerStyle,
  textInputBackgroundColor = "white",
  handlePress,
}: LocationInputProps) => {
  const [query, setQuery] = useState(initialLocation || "");
  const [results, setResults] = useState<Place[]>([]);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = async (text: string, request: number) => {
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
          text,
        )}&filter=countrycode:et&lang=en&limit=5&format=json&apiKey=${process.env.EXPO_PUBLIC_STATIC_MAP}`,
      );
      if (!response.ok) throw new Error(`Search failed: ${response.status}`);
      const places: Place[] = (await response.json()).results ?? [];
      if (request !== latest.current) return;
      setResults(places);
      setMessage(places.length ? "" : "No places found");
    } catch {
      if (request !== latest.current) return;
      setResults([]);
      setMessage("Search isn't working right now. Check your connection.");
    }
  };

  const onChangeText = (text: string) => {
    setQuery(text);
    clearTimeout(timer.current);
    const request = ++latest.current;
    if (text.trim().length < 3) {
      setResults([]);
      setMessage("");
      return;
    }
    timer.current = setTimeout(() => search(text.trim(), request), 400);
  };

  const choose = (place: Place) => {
    setQuery(place.formatted);
    setResults([]);
    handlePress({ latitude: place.lat, longitude: place.lon, address: place.formatted });
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={[styles.inputRow, { backgroundColor: textInputBackgroundColor }]}>
        <Image source={icon} style={styles.icon} resizeMode="contain" />
        <TextInput
          placeholder="Search"
          placeholderTextColor="gray"
          value={query}
          onChangeText={onChangeText}
          style={styles.input}
        />
      </View>

      {(results.length > 0 || message !== "") && (
        <View style={[styles.results, { backgroundColor: textInputBackgroundColor }]}>
          {results.map((place) => (
            <TouchableOpacity
              key={place.place_id}
              style={styles.result}
              onPress={() => choose(place)}
            >
              <Text style={styles.resultText}>{place.formatted}</Text>
            </TouchableOpacity>
          ))}
          {message !== "" && <Text style={[styles.result, styles.message]}>{message}</Text>}
        </View>
      )}
    </View>
  );
};

export default LocationInput;

const styles = StyleSheet.create({
  container: { borderRadius: 20, marginBottom: 10 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 15,
    shadowColor: "#d4d4d4",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: { width: 15, height: 15 },
  input: { flex: 1, fontSize: 16, fontWeight: "600", marginLeft: 10, paddingVertical: 10 },
  results: { marginTop: 6, borderRadius: 10, overflow: "hidden" },
  result: { padding: 12, borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  resultText: { fontSize: 14 },
  message: { fontSize: 14, color: "gray" },
});
