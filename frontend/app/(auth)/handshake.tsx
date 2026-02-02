
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../components/AuthProvider";
import { useRouter } from "expo-router";

export default function Handshake() {
    const { user } = useAuth();
    const router = useRouter();
    const [myCode, setMyCode] = useState<string | null>(null);
    const [partnerCode, setPartnerCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [incomingRequest, setIncomingRequest] = useState<any>(null); // Only show one for now

    useEffect(() => {
        if (!user) return;

        // 1. Fetch My Invite Code
        supabase
            .from('users')
            .select('invite_code')
            .eq('id', user.id)
            .single()
            .then(({ data, error }) => {
                if (data) setMyCode(data.invite_code);
            });

        // 2. Fetch Incoming Requests
        fetchRequests();

        // 3. Subscribe to changes
        // Polling or Realtime? Realtime is better.
        const channel = supabase
            .channel('handshake')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'connection_requests' },
                () => fetchRequests()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const fetchRequests = async () => {
        if (!user) return;
        // Get invite code first if not set
        let code = myCode;
        if (!code) {
            const { data } = await supabase.from('users').select('invite_code').eq('id', user.id).single();
            code = data?.invite_code;
        }
        if (!code) return;

        const { data } = await supabase
            .from('connection_requests')
            .select('*, sender:sender_id(full_name)')
            .eq('target_invite_code', code)
            .eq('status', 'pending')
            .single(); // Simplify to single for MVP

        setIncomingRequest(data);
    };

    const sendRequest = async () => {
        if (loading || !partnerCode) return;
        setLoading(true);

        // Validate self
        if (partnerCode === myCode) {
            Alert.alert("Error", "You cannot invite yourself.");
            setLoading(false);
            return;
        }

        try {
            const { error } = await supabase
                .from('connection_requests')
                .insert({
                    sender_id: user?.id,
                    target_invite_code: partnerCode
                });

            if (error) throw error;
            Alert.alert("Success", "Invitation sent! Waiting for partner approval.");
            setPartnerCode("");
        } catch (e: any) {
            Alert.alert("Error", e.message);
        } finally {
            setLoading(false);
        }
    };

    const approveRequest = async (requestId: string) => {
        setLoading(true);
        try {
            // Call RPC function
            const { error } = await supabase.rpc('confirm_connection', { request_id: requestId });
            if (error) throw error;

            Alert.alert("Success", "Connected! Welcome to Couple Mentor.");
            // AuthProvider will detect change and redirect via RootLayout effectively
            // But we can verify by checking if couple_id is updated?
            // RootLayout listens to couple_id, so it should redirect automatically.
        } catch (e: any) {
            Alert.alert("Error", "Failed to connect: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-cream px-6 py-10">
            <View className="items-center mb-8">
                <Text className="text-2xl font-bold text-primary">Pair with Partner</Text>
                <Text className="text-gray text-center mt-2">
                    Connect with your partner to start your shared journey.
                </Text>
            </View>

            {/* Section 1: My Code */}
            <View className="bg-white p-6 rounded-2xl shadow-sm mb-6 items-center">
                <Text className="text-gray mb-2">Your Invite Code</Text>
                {myCode ? (
                    <Text className="text-3xl font-bold text-dark tracking-widest">{myCode}</Text>
                ) : (
                    <ActivityIndicator color="#FF6B6B" />
                )}
                <Text className="text-xs text-gray mt-2">Share this code with your partner</Text>
            </View>

            {/* Section 2: Incoming Requests */}
            {incomingRequest && (
                <View className="bg-white p-6 rounded-2xl shadow-sm mb-6 border border-primary">
                    <Text className="font-bold text-lg text-dark mb-2">Request from Partner</Text>
                    <Text className="text-dark mb-4">
                        <Text className="font-bold">{incomingRequest.sender?.full_name || 'Someone'}</Text> wants to connect.
                    </Text>
                    <TouchableOpacity
                        className="bg-primary p-3 rounded-xl items-center"
                        onPress={() => approveRequest(incomingRequest.id)}
                        disabled={loading}
                    >
                        <Text className="text-white font-bold">Accept & Connect</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Section 3: Send Request */}
            <View className="bg-white p-6 rounded-2xl shadow-sm">
                <Text className="text-gray mb-4">Enter Partner's Code</Text>
                <TextInput
                    className="bg-cream p-4 rounded-xl text-dark text-center text-lg tracking-widest mb-4"
                    placeholder="Enter Code"
                    value={partnerCode}
                    onChangeText={setPartnerCode}
                    autoCapitalize="none"
                />
                <TouchableOpacity
                    className={`p-4 rounded-xl items-center ${partnerCode.length === 10 ? 'bg-dark' : 'bg-gray'}`}
                    onPress={sendRequest}
                    disabled={!partnerCode || loading}
                >
                    <Text className="text-white font-bold">Send Invitation</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
