import { Camera, GeoJSONSource, Layer, Map, Marker } from "@maplibre/maplibre-react-native";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { icons } from "@/constants";
import { getBounds, MAP_STYLE } from "@/lib/map";
import { useDriverStore, useLocationStore } from "@/store";
import { MarkerData } from "@/types/type";

type Props = {
  drivers: MarkerData[];
  /** Also show the destination and the route to it. */
  showTrip?: boolean;
  /** Space covered by other views, such as the bottom sheet. */
  bottomPadding?: number;
};

const Maps = ({ drivers, showTrip = false, bottomPadding = 40 }: Props) => {
  const { userLatitude, userLongitude, destinationLatitude, destinationLongitude } =
    useLocationStore();
  const { selectedDriver, route } = useDriverStore();

  if (userLatitude === null || userLongitude === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color="#000" />
      </View>
    );
  }

  const user = { latitude: userLatitude, longitude: userLongitude };
  const destination =
    showTrip && destinationLatitude !== null && destinationLongitude !== null
      ? { latitude: destinationLatitude, longitude: destinationLongitude }
      : null;
  const padding = { top: 90, right: 50, bottom: bottomPadding, left: 50 };

  return (
    <View style={styles.map}>
      <Map style={styles.map} mapStyle={MAP_STYLE} androidView="texture" logo={false}>
        {destination ? (
          <Camera bounds={getBounds([user, destination])} padding={padding} duration={600} />
        ) : (
          <Camera center={[userLongitude, userLatitude]} zoom={14} />
        )}

        {showTrip && route.length > 1 && (
          <GeoJSONSource
            id="route"
            data={{
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: route },
            }}
          >
            <Layer
              id="route-line"
              type="line"
              paint={{ "line-color": "#0286FF", "line-width": 4 }}
              layout={{ "line-cap": "round", "line-join": "round" }}
            />
          </GeoJSONSource>
        )}

        <Marker id="user" lngLat={[userLongitude, userLatitude]}>
          <View style={styles.user} />
        </Marker>

        {drivers.map((driver) => (
          <Marker
            key={driver.id}
            id={`driver-${driver.id}`}
            lngLat={[driver.longitude, driver.latitude]}
          >
            <Image
              source={selectedDriver === driver.id ? icons.selectedMarker : icons.marker}
              style={styles.driver}
              resizeMode="contain"
              accessibilityLabel={driver.title}
            />
          </Marker>
        ))}

        {destination && (
          <Marker
            id="destination"
            anchor="bottom"
            lngLat={[destination.longitude, destination.latitude]}
          >
            <Image source={icons.pin} style={styles.pin} resizeMode="contain" />
          </Marker>
        )}
      </Map>
    </View>
  );
};

export default Maps;

const styles = StyleSheet.create({
  map: { flex: 1 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  user: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: "white",
    backgroundColor: "#0286FF",
  },
  driver: { width: 40, height: 40 },
  pin: { width: 34, height: 34 },
});
