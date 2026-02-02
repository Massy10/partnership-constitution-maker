
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../components/AuthProvider';
import { supabase } from '../../lib/supabase';
import { router } from 'expo-router';

type Profile = {
    full_name: string | null;
    avatar_url: string | null;
    mbti: string | null;
};

type Mission = {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'in_progress' | 'completed';
};

type Memory = {
    id: string;
    analysis_text: string;
    vibe: string;
    created_at: string;
};

export default function Home() {
    const { user, coupleId } = useAuth();
    const [myProfile, setMyProfile] = useState<Profile | null>(null);
    const [partner, setPartner] = useState<Profile | null>(null);
    const [missions, setMissions] = useState<Mission[]>([]);
    const [memories, setMemories] = useState<Memory[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [generatingMission, setGeneratingMission] = useState(false);

    useEffect(() => {
        if (user && coupleId) fetchData();
    }, [user, coupleId]);

    const fetchData = async () => {
        try {
            // Fetch my profile
            const { data: my } = await supabase
                .from('users')
                .select('full_name, avatar_url, mbti')
                .eq('id', user!.id)
                .single();
            setMyProfile(my);

            // Fetch partner
            const { data: p } = await supabase
                .from('users')
                .select('full_name, avatar_url, mbti')
                .eq('couple_id', coupleId)
                .neq('id', user!.id)
                .single();
            setPartner(p);

            // Fetch missions
            const { data: m } = await supabase
                .from('missions')
                .select('*')
                .eq('couple_id', coupleId)
                .neq('status', 'completed')
                .order('created_at', { ascending: false })
                .limit(3);
            setMissions(m || []);

            // Fetch recent memories
            const { data: mem } = await supabase
                .from('shared_memories')
                .select('id, analysis_text, vibe, created_at')
                .eq('couple_id', coupleId)
                .order('created_at', { ascending: false })
                .limit(3);
            setMemories(mem || []);

        } catch (e) {
            console.error('Failed to fetch data:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const generateMission = async () => {
        setGeneratingMission(true);
        try {
            const { data, error } = await supabase.functions.invoke('suggest-mission');
            if (error) throw error;
            Alert.alert('🎉 新しいミッション！', data.mission.title);
            fetchData();
        } catch (e: any) {
            Alert.alert('Error', 'Failed to generate mission: ' + e.message);
        } finally {
            setGeneratingMission(false);
        }
    };

    const completeMission = async (missionId: string) => {
        try {
            await supabase
                .from('missions')
                .update({ status: 'completed' })
                .eq('id', missionId);
            Alert.alert('🎊 ミッション完了！', 'おめでとうございます！');
            fetchData();
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-cream items-center justify-center">
                <ActivityIndicator size="large" color="#FF8FAB" />
            </View>
        );
    }

    return (
        <ScrollView
            className="flex-1 bg-cream px-4 pt-12"
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#FF8FAB" />
            }
        >
            {/* Header */}
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-gray text-sm">Welcome back,</Text>
                    <Text className="text-2xl font-bold text-dark">{myProfile?.full_name || 'You'}</Text>
                </View>
                <TouchableOpacity onPress={() => router.push('/settings')}>
                    {myProfile?.avatar_url ? (
                        <Image source={{ uri: myProfile.avatar_url }} className="w-12 h-12 rounded-full" />
                    ) : (
                        <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center">
                            <Ionicons name="person" size={20} color="#FF8FAB" />
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Partner Card */}
            {partner && (
                <View className="bg-gradient-to-r from-primary/10 to-secondary/10 bg-white rounded-3xl p-5 shadow-sm mb-6 border border-primary/10">
                    <View className="flex-row items-center">
                        {partner.avatar_url ? (
                            <Image source={{ uri: partner.avatar_url }} className="w-16 h-16 rounded-full mr-4" />
                        ) : (
                            <View className="w-16 h-16 rounded-full bg-secondary/30 items-center justify-center mr-4">
                                <Ionicons name="heart" size={28} color="#F9A8D4" />
                            </View>
                        )}
                        <View className="flex-1">
                            <Text className="text-gray text-xs uppercase mb-1">Your Partner</Text>
                            <Text className="text-dark text-xl font-bold">{partner.full_name || 'Partner'}</Text>
                            {partner.mbti && (
                                <View className="flex-row mt-2">
                                    <View className="bg-secondary/30 px-3 py-1 rounded-full">
                                        <Text className="text-secondary text-xs font-bold">{partner.mbti}</Text>
                                    </View>
                                </View>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={() => router.push('/chat')}
                            className="bg-primary w-12 h-12 rounded-full items-center justify-center"
                        >
                            <Ionicons name="chatbubble" size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Missions Section */}
            <View className="mb-6">
                <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-lg font-bold text-dark">🎯 Active Missions</Text>
                    <TouchableOpacity
                        onPress={generateMission}
                        disabled={generatingMission}
                        className="flex-row items-center"
                    >
                        {generatingMission ? (
                            <ActivityIndicator size="small" color="#FF8FAB" />
                        ) : (
                            <>
                                <Ionicons name="sparkles" size={16} color="#FF8FAB" />
                                <Text className="text-primary font-bold ml-1">New</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {missions.length === 0 ? (
                    <TouchableOpacity
                        onPress={generateMission}
                        className="bg-white p-6 rounded-2xl shadow-sm items-center border-2 border-dashed border-gray/20"
                    >
                        <Ionicons name="add-circle-outline" size={40} color="#8D8D8D" />
                        <Text className="text-gray mt-2">Tap to generate your first mission!</Text>
                    </TouchableOpacity>
                ) : (
                    missions.map((mission) => (
                        <View key={mission.id} className="bg-white p-4 rounded-2xl shadow-sm mb-3">
                            <View className="flex-row justify-between items-start">
                                <View className="flex-1 mr-3">
                                    <Text className="text-dark font-bold text-base mb-1">{mission.title}</Text>
                                    <Text className="text-gray text-sm">{mission.description}</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => completeMission(mission.id)}
                                    className="bg-green-100 w-10 h-10 rounded-full items-center justify-center"
                                >
                                    <Ionicons name="checkmark" size={20} color="#22C55E" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </View>

            {/* Recent Memories */}
            <View className="mb-10">
                <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-lg font-bold text-dark">📸 Recent Memories</Text>
                    <TouchableOpacity onPress={() => router.push('/memories')}>
                        <Text className="text-primary font-bold">See All</Text>
                    </TouchableOpacity>
                </View>

                {memories.length === 0 ? (
                    <View className="bg-white p-6 rounded-2xl shadow-sm items-center">
                        <Ionicons name="images-outline" size={40} color="#8D8D8D" />
                        <Text className="text-gray mt-2">No memories yet</Text>
                    </View>
                ) : (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4">
                        {memories.map((memory) => (
                            <View key={memory.id} className="bg-white p-4 rounded-2xl shadow-sm mr-3 w-64">
                                <View className="bg-primary/10 px-2 py-1 rounded-full self-start mb-2">
                                    <Text className="text-primary text-xs font-bold">{memory.vibe}</Text>
                                </View>
                                <Text className="text-dark text-sm" numberOfLines={3}>{memory.analysis_text}</Text>
                                <Text className="text-gray text-xs mt-2">
                                    {new Date(memory.created_at).toLocaleDateString()}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
                )}
            </View>
        </ScrollView>
    );
}
