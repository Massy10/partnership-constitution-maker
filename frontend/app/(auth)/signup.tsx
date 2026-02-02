
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";

function generateInviteCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export default function Signup() {
    const router = useRouter();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function signUpWithEmail() {
        if (!fullName || !email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        setLoading(true);

        // 1. Sign up auth user with metadata
        const inviteCode = generateInviteCode();
        const { data: { user, session }, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    invite_code: inviteCode,
                },
            },
        });

        if (authError) {
            Alert.alert("Signup Failed", authError.message);
            setLoading(false);
            return;
        }

        if (session) {
            // Email confirmation is OFF (or auto-confirmed)
            Alert.alert("Success", "Account created and logged in!");
            router.replace("/(auth)/handshake");
        } else if (user) {
            // Email confirmation is ON (session is null)
            router.replace({
                pathname: "/(auth)/verify-email",
                params: { email: email }
            });
        }

        setLoading(false);
    }

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-cream">
            <View className="flex-1 justify-center px-8 py-10">
                <View className="items-center mb-10">
                    <Text className="text-3xl font-bold text-primary mb-2">Join Couple Mentor</Text>
                    <Text className="text-gray text-center">Start your journey to a deeper connection</Text>
                </View>

                <View className="space-y-4">
                    <TextInput
                        className="bg-surface p-4 rounded-2xl text-dark shadow-sm"
                        placeholder="Full Name"
                        value={fullName}
                        onChangeText={setFullName}
                        placeholderTextColor="#8D8D8D"
                    />
                    <TextInput
                        className="bg-surface p-4 rounded-2xl text-dark shadow-sm"
                        placeholder="Email"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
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
                        className="bg-primary p-4 rounded-2xl items-center shadow-md active:opacity-90 mt-4"
                        onPress={signUpWithEmail}
                        disabled={loading}
                    >
                        <Text className="text-white font-bold text-lg">
                            {loading ? "Creating Account..." : "Sign Up"}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View className="flex-row justify-center mt-6">
                    <Text className="text-gray">Already have an account? </Text>
                    <Link href="/(auth)/login" asChild>
                        <TouchableOpacity>
                            <Text className="text-primary font-bold">Sign In</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </ScrollView>
    );
}
