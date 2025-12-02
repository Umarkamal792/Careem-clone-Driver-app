import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert } from "react-native";
import { db, auth } from "../../firebase/config";
import { ref, onValue, update } from "firebase/database";
import { useRouter } from "expo-router";

export default function Dashboard() {
  const [requests, setRequests] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const ridesRef = ref(db, "rides");
    const unsub = onValue(ridesRef, snapshot => {
      const data = snapshot.val() || {};
      const arr = Object.keys(data)
        .map(key => ({ id: key, ...data[key] }))
        .filter(r => r.status === "REQUESTED");
      setRequests(arr);
    });
    return () => unsub();
  }, []);

  const acceptRide = (ride) => {
    update(ref(db, `rides/${ride.id}`), {
      status: "ACCEPTED",
      driverId: auth.currentUser?.uid || "driver1",
      driverName: auth.currentUser?.displayName || "Driver"
    })
      .then(() => {
        router.push({
          pathname: "/screens/MapViewScreen",
          params: {
            pickup: JSON.stringify(ride.pickup),
            destination: JSON.stringify(ride.destination),
            car: JSON.stringify(ride.car || { id: "standard", title: "Standard", price: 1 })
          }
        });
      })
      .catch(e => Alert.alert("Error", e.message));
  };

  const rejectRide = (rideId) => {
    update(ref(db, `rides/${rideId}`), { status: "REJECTED" })
      .then(() => Alert.alert("Ride Rejected"))
      .catch(e => Alert.alert("Error", e.message));
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: "700", color: "#2DBF5B", marginBottom: 12 }}>
        Incoming Rides
      </Text>
      <FlatList
        data={requests}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <View style={{ padding: 12, borderWidth: 1, borderColor: "#eee", borderRadius: 10, marginBottom: 12 }}>
            <Text>Client: {item.clientName}</Text>
            <Text>From: {item.pickup?.name}</Text>
            <Text>To: {item.destination?.name}</Text>
            <Text>Car: {item.car?.title || "Standard"}</Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
              <TouchableOpacity
                onPress={() => acceptRide(item)}
                style={{ backgroundColor: "#2DBF5B", padding: 10, borderRadius: 8, flex: 1, marginRight: 4, alignItems: "center" }}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Accept</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => rejectRide(item.id)}
                style={{ backgroundColor: "#ff4444", padding: 10, borderRadius: 8, flex: 1, marginLeft: 4, alignItems: "center" }}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "#333", marginTop: 20 }]}
        onPress={() => router.push("/screens/RideHistory")}
      >
        <Text style={styles.btnText}>Ride History</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = {
  btn: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
};
