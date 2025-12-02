import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

export default function Landing() {
  return (
    <View style={s.container}>
      
      {/* Top Branding */}
      <View style={s.top}>
        <MaterialIcons name="local-taxi" size={78} color="#2DBF5B" />
        <Text style={s.brand}>Driver App</Text>
        <Text style={s.tag}>Fast. Reliable. Simple.</Text>
      </View>

      {/* Action Cards */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Welcome!</Text>
        <Text style={s.cardText}>Login to start driving or sign up if you are new.</Text>

        <TouchableOpacity style={s.primary} onPress={() => router.push("/screens/Login")}>
          <Text style={s.primaryText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.ghost} onPress={() => router.push("/screens/Signup")}>
          <Text style={s.ghostText}>Signup</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={s.footer}>© 2025 Driver App. All rights reserved.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "space-between", padding: 24 },
  top: { alignItems: "center", marginTop: 40 },
  brand: { fontSize: 28, fontWeight: "800", color: "#2DBF5B", marginTop: 8 },
  tag: { color: "#666", marginTop: 6 },
  card: { backgroundColor: "#fafafa", borderRadius: 18, padding: 20, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5 },
  cardTitle: { fontSize: 20, fontWeight: "700", marginBottom: 6 },
  cardText: { color: "#666", marginBottom: 18 },
  primary: { backgroundColor: "#2DBF5B", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  primaryText: { color: "#fff", fontWeight: "700" },
  ghost: { padding: 12, borderRadius: 12, alignItems: "center" },
  ghostText: { color: "#2DBF5B", fontWeight: "700" },
  footer: { textAlign: "center", color: "#aaa", marginBottom: 12 }
});
