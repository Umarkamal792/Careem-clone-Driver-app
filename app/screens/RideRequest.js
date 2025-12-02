import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { db } from "../../firebase/config";
import { ref, onValue, update } from "firebase/database";
import { useRouter } from "expo-router";

export default function RideRequests() {
  const [rides, setRides] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const ridesRef = ref(db, "rides");
    const unsubscribe = onValue(ridesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Filter rides which are not accepted yet
        const rideArray = Object.keys(data)
          .map((key) => ({ id: key, ...data[key] }))
          .filter((ride) => ride.status === "pending");
        setRides(rideArray);
      } else {
        setRides([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const acceptRide = (rideId) => {
    const rideRef = ref(db, `rides/${rideId}`);
    update(rideRef, { status: "accepted", driverAssigned: true })
      .then(() => {
        Alert.alert("Ride Accepted", "You have accepted the ride.");
        router.push({ pathname: "/screens/MapViewScreen", params: { rideId } });
      })
      .catch((error) => {
        Alert.alert("Error", error.message);
      });
  };

  const renderItem = ({ item }) => (
    <View style={styles.rideItem}>
      <Text style={styles.text}>Pickup: {item.pickupLocation?.address || "N/A"}</Text>
      <Text style={styles.text}>Destination: {item.destination?.address || "N/A"}</Text>
      <TouchableOpacity style={styles.btn} onPress={() => acceptRide(item.id)}>
        <Text style={styles.btnText}>Accept</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Incoming Rides</Text>
      {rides.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>No rides available</Text>
      ) : (
        <FlatList
          data={rides}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "700", color: "#2DBF5B", marginBottom: 16 },
  rideItem: { padding: 16, borderWidth: 1, borderColor: "#eee", borderRadius: 10, marginBottom: 12 },
  text: { marginBottom: 8 },
  btn: { backgroundColor: "#2DBF5B", padding: 12, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
});
