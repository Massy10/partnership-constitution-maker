
import "../global.css";
import { Stack, useSegments, useRouter } from "expo-router";
import { AuthProvider, useAuth } from "../components/AuthProvider";
import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";

function RootLayoutNav() {
    const { user, coupleId, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === "(auth)";
        const inTabsGroup = segments[0] === "(tabs)";
        const inSetup = segments[1] === "handshake"; // e.g. (auth)/handshake

        if (!user && !inAuthGroup) {
            // Not signed in, redirect to login
            router.replace("/(auth)/login");
        } else if (user && !coupleId) {
            // Signed in but no couple, redirect to handshake if not there
            if (segments[1] !== "handshake") {
                // Using replace to handshake screen inside auth group for simplicity
                // or strictly define a setup route
                router.replace("/(auth)/handshake");
            }
        } else if (user && coupleId) {
            // Signed in and has couple, redirect to tabs if not there
            if (!inTabsGroup) {
                router.replace("/(tabs)");
            }
        }
    }, [user, coupleId, isLoading, segments]);

    if (isLoading) {
        return (
            <View className="flex-1 items-center justify-center bg-cream">
                <ActivityIndicator size="large" color="#FF6B6B" />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <AuthProvider>
            <StatusBar style="dark" />
            <RootLayoutNav />
        </AuthProvider>
    );
}
