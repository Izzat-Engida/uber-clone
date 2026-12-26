import {
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  TextInputProps,
  TextStyle,
  TouchableOpacityProps,
  ViewStyle,
} from "react-native";

declare interface MarkerData {
  id: number;
  latitude: number;
  longitude: number;
  title: string;
  first_name: string;
  last_name: string;
  profile_image_url: string;
  car_image_url: string;
  car_seats: number;
  rating: string;
}

declare interface Quote extends MarkerData {
  time: number;
  price: string;
}

declare interface Quotes {
  drivers: Quote[];
  route: [number, number][];
}

declare interface Ride {
  ride_id: number;
  origin_address: string;
  destination_address: string;
  destination_latitude: string;
  destination_longitude: string;
  ride_time: number;
  fare_price: string;
  payment_status: "paid" | "pending";
  driver_id: number;
  created_at: string;
  driver: {
    first_name: string;
    last_name: string;
    car_seats: number;
  };
}

declare interface Chat {
  driver_id: number;
  first_name: string;
  last_name: string;
  profile_image_url: string;
  last_message: string | null;
  last_message_at: string | null;
}

declare interface Message {
  id: number;
  sender: "user" | "driver";
  body: string;
  created_at: string;
}

declare interface ButtonProps extends TouchableOpacityProps {
  title: string;
  bgVariant?: "primary" | "secondary" | "danger" | "outline" | "success";
  textVariant?: "default" | "outlineT";
  IconLeft?: React.ComponentType<any>;
  IconRight?: React.ComponentType<any>;
  isLoading?: boolean;
}

declare interface SelectedLocation {
  latitude: number;
  longitude: number;
  address: string;
}

declare interface LocationInputProps {
  icon?: ImageSourcePropType;
  initialLocation?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
  textInputBackgroundColor?: string;
  handlePress: (location: SelectedLocation) => void;
}

declare interface InputFieldProps extends TextInputProps {
  label: string;
  icon?: ImageSourcePropType;
  labelStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  iconStyle?: StyleProp<ImageStyle>;
}

declare interface PaymentProps {
  fullName: string;
  email: string;
  driver: Quote;
}

declare interface LocationStore {
  userLatitude: number | null;
  userLongitude: number | null;
  userAddress: string | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  destinationAddress: string | null;
  setUserLocation: (location: SelectedLocation) => void;
  setDestinationLocation: (location: SelectedLocation) => void;
  clearDestination: () => void;
}

declare interface DriverStore extends Quotes {
  selectedDriver: number | null;
  setSelectedDriver: (driverId: number) => void;
  setQuotes: (quotes: Quotes) => void;
  clearQuotes: () => void;
}

declare interface DriverCardProps {
  item: Quote;
  selected: number | null;
  setSelected: () => void;
}
