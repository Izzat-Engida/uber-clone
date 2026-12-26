import { create } from "zustand";
import { DriverStore, LocationStore } from "@/types/type";

export const useDriverStore = create<DriverStore>((set) => ({
  drivers: [],
  route: [],
  selectedDriver: null,
  setSelectedDriver: (driverId) => set({ selectedDriver: driverId }),
  setQuotes: ({ drivers, route }) => set({ drivers, route, selectedDriver: null }),
  clearQuotes: () => set({ drivers: [], route: [], selectedDriver: null }),
}));

export const useLocationStore = create<LocationStore>((set) => ({
  userAddress: null,
  userLatitude: null,
  userLongitude: null,
  destinationAddress: null,
  destinationLatitude: null,
  destinationLongitude: null,

  // Prices belong to one trip, so changing either end throws the old ones away.
  setUserLocation: ({ latitude, longitude, address }) => {
    useDriverStore.getState().clearQuotes();
    set({ userLatitude: latitude, userLongitude: longitude, userAddress: address });
  },
  setDestinationLocation: ({ latitude, longitude, address }) => {
    useDriverStore.getState().clearQuotes();
    set({
      destinationLatitude: latitude,
      destinationLongitude: longitude,
      destinationAddress: address,
    });
  },
  clearDestination: () => {
    useDriverStore.getState().clearQuotes();
    set({
      destinationLatitude: null,
      destinationLongitude: null,
      destinationAddress: null,
    });
  },
}));
