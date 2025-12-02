import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Location from "expo-location";
import { db } from "../../firebase/config";
import { ref, onValue, update } from "firebase/database";

export default function MapViewScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const pickup = params.pickup ? JSON.parse(params.pickup) : null;
  const destination = params.destination ? JSON.parse(params.destination) : null;
  const car = params.car ? JSON.parse(params.car) : { id: "standard", title: "Standard", price: 1 };
  const rideId = params.rideId;

  const [driverLocation, setDriverLocation] = useState(null);
  const [rideData, setRideData] = useState(null);

  useEffect(() => {
    if (!rideId) return;
    const rideRef = ref(db, `rides/${rideId}`);
    const unsub = onValue(rideRef, snap => setRideData(snap.val()));
    return () => unsub();
  }, [rideId]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Allow location access to see the map.");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setDriverLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });

      const watcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 1 },
        (loc) => setDriverLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
      );

      return () => watcher.remove();
    })();
  }, []);

  if (!pickup || !destination) {
    return (
      <View style={styles.center}>
        <Text>Pickup or Destination not found!</Text>
      </View>
    );
  }

  const haversine = (coords1, coords2) => {
    const toRad = x => (x * Math.PI) / 180;
    const R = 6371e3;
    const φ1 = toRad(coords1.latitude);
    const φ2 = toRad(coords2.latitude);
    const Δφ = toRad(coords2.latitude - coords1.latitude);
    const Δλ = toRad(coords2.longitude - coords1.longitude);

    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const distanceMeters = haversine({ latitude: pickup.lat, longitude: pickup.lng }, { latitude: destination.lat, longitude: destination.lng });
  const distanceKm = distanceMeters / 1000;
  const fare = rideData?.amount ? rideData.amount.toFixed(2) : (distanceKm * car.price).toFixed(2);

  const handleFinishRide = async () => {
    if (rideId) {
      await update(ref(db, `rides/${rideId}`), { status: "FINISHED", amount: parseFloat(fare) });
    }
    Alert.alert("Ride Completed", `Total amount: $${fare}`, [{ text: "OK", onPress: () => router.push("/screens/Dashboard") }]);
  };

  const region = {
    latitude: pickup.lat,
    longitude: pickup.lng,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView style={styles.map} initialRegion={region} showsUserLocation={true}>
        <Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} title="Pickup" pinColor="green" />
        <Marker coordinate={{ latitude: destination.lat, longitude: destination.lng }} title="Destination" pinColor="red" />
        {driverLocation && <Marker coordinate={driverLocation} title="Driver" pinColor="blue" />}
      </MapView>

      <View style={styles.info}>
        <Text style={styles.text}>Pickup: {pickup.name}</Text>
        <Text style={styles.text}>Destination: {destination.name}</Text>
        <Text style={styles.text}>Car: {car.title}</Text>
        <Text style={styles.text}>Distance: {distanceKm.toFixed(2)} km</Text>
        <Text style={styles.text}>Fare: ${fare}</Text>

        <TouchableOpacity style={styles.finishBtn} onPress={handleFinishRide}>
          <Text style={styles.finishText}>Finish Ride</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  info: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  text: { fontSize: 16, fontWeight: "600" },
  finishBtn: { backgroundColor: "#2DBF5B", padding: 12, borderRadius: 8, marginTop: 12, alignItems: "center" },
  finishText: { color: "#fff", fontWeight: "700" },
});
