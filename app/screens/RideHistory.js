import React, { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import { db, auth } from "../../firebase/config";
import { ref, onValue } from "firebase/database";

export default function RideHistory() {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    const ridesRef = ref(db, "rides");
    const unsubscribe = onValue(ridesRef, snapshot => {
      const data = snapshot.val() || {};
      const arr = Object.keys(data)
        .map(key => ({ id: key, ...data[key] }))
        // Show only rides finished by current driver
        .filter(r => r.driverId === auth.currentUser.uid && r.status === "FINISHED");
      setRides(arr);
    });

    return () => unsubscribe();
  }, []);

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 12, color: "#2DBF5B" }}>
        Rides History
      </Text>
      <FlatList
        data={rides}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ padding: 14, borderWidth: 1, borderColor: "#eee", borderRadius: 10, marginBottom: 12 }}>
            <Text>Client: {item.clientName}</Text>
            <Text>From: {item.pickup?.name || item.from}</Text>
            <Text>To: {item.destination?.name || item.to}</Text>
            <Text>Status: {item.status}</Text>
            <Text>Requested:{new Date(item.createdAt).toLocaleString()}</Text>

          </View>
        )}
      />
    </View>
  );
}
