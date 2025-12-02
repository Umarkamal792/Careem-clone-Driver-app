import React from "react";
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack screenOptions={{headerStyle: { backgroundColor: "#2DBF5B" },headerTintColor: "#fff",headerTitleAlign: "center",}}>
      <Stack.Screen name="index" options={{ title: "Driver App" }} />

      <Stack.Screen name="screens/Login" options={{ title: "Login" }} />
      <Stack.Screen name="screens/Signup" options={{ title: "Signup" }} />

      <Stack.Screen name="screens/Dashboard" options={{ title: "Dashboard", headerLeft: null }} />

      <Stack.Screen name="screens/RideRequest" options={{ title: "Ride Request" }} />
      <Stack.Screen name="screens/RideHistory" options={{ title: "Ride History" }} />
      <Stack.Screen name="screens/MapViewScreen" options={{ title: "Client Location" }} />
    </Stack>
  );
}


