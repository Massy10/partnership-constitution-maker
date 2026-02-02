
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, Image } from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";

export default function Login() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function signInWithEmail() {
        if (loading) return;
        setLoading(true);
        console.log("Attempting login with:", email);

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error("Login error:", error);
            if (error.message.includes("Email not confirmed")) {
                Alert.alert(
                    "Verification Required",
                    "Please verify your email address to sign in.",
                    [
                        {
                            text: "Check Email",
                            onPress: () => router.push({
                                pathname: "/(auth)/verify-email",
                                params: { email: email }
                            })
                        },
                        { text: "OK" }
                    ]
                );
            } else {
                Alert.alert("Login Failed", error.message);
            }
        } else {
            console.log("Login success:", data);
        }
        setLoading(false);
    }

    return (
        <View className="flex-1 justify-center px-8 bg-cream">
            <View className="items-center mb-10">
                <Text className="text-4xl font-bold text-primary mb-2">Couple Mentor</Text>
                <Text className="text-gray text-lg">Deepen your connection</Text>
            </View>

            <View className="space-y-4">
                <TextInput
                    className="bg-surface p-4 rounded-2xl text-dark shadow-sm"
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    placeholderTextColor="#8D8D8D"
                />
                <TextInput
                    className="bg-surface p-4 rounded-2xl text-dark shadow-sm"
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholderTextColor="#8D8D8D"
                />

                <TouchableOpacity
                    className="bg-primary p-4 rounded-2xl items-center shadow-md active:opacity-90"
                    onPress={signInWithEmail}
                    disabled={loading}
                >
                    <Text className="text-white font-bold text-lg">
                        {loading ? "Signing in..." : "Sign In"}
                    </Text>
                </TouchableOpacity>
            </View>

            <View className="flex-row justify-center mt-6">
                <Text className="text-gray">Don't have an account? </Text>
                <Link href="/(auth)/signup" asChild>
                    <TouchableOpacity>
                        <Text className="text-primary font-bold">Sign Up</Text>
                    </TouchableOpacity>
                </Link>
            </View>
        </View>
    );
}
