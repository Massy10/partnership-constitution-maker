
import React from "react";
import { View, Text, TouchableOpacity, Linking, Alert } from "react-native";
import { Link, useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function VerifyEmail() {
    const router = useRouter();
    const { email } = useLocalSearchParams<{ email: string }>();

    const openEmailApp = () => {
        // Simple attempt to open email app, or just redirect to gmail web as a fallback hint
        Linking.openURL("mailto:");
    };

    return (
        <View className="flex-1 justify-center items-center px-8 bg-cream">
            <View className="bg-white p-8 rounded-3xl shadow-lg w-full items-center">
                <View className="bg-primary/10 p-4 rounded-full mb-6">
                    <Ionicons name="mail-open" size={48} color="#FF6B6B" />
                </View>

                <Text className="text-2xl font-bold text-dark mb-2 text-center">Check Your Email</Text>
                <Text className="text-gray text-center mb-6 leading-6">
                    We've sent a verification link to:
                    {"\n"}
                    <Text className="font-bold text-dark">{email || "your email address"}</Text>
                </Text>

                <Text className="text-gray/80 text-sm text-center mb-8">
                    Please check your inbox (and spam folder) and click the link to verify your account.
                </Text>

                <TouchableOpacity
                    className="bg-primary w-full p-4 rounded-2xl items-center shadow-md active:opacity-90 mb-4"
                    onPress={openEmailApp}
                >
                    <Text className="text-white font-bold text-lg">Open Email App</Text>
                </TouchableOpacity>

                <Link href="/(auth)/login" asChild>
                    <TouchableOpacity className="p-2">
                        <Text className="text-primary font-bold">Back to Sign In</Text>
                    </TouchableOpacity>
                </Link>
            </View>
        </View>
    );
}
