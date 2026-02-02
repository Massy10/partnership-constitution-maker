
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert, ActivityIndicator, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/AuthProvider';

type Memory = {
    id: string;
    analysis_text: string;
    tags: string[];
    vibe: string; // Mood
    location_type: string; // e.g., "Restaurant", "Park"
    created_at: string;
};

export default function Memories() {
    const { coupleId } = useAuth();
    const [memories, setMemories] = useState<Memory[]>([]);
    const [analyzing, setAnalyzing] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (coupleId) fetchMemories();
    }, [coupleId]);

    const fetchMemories = async () => {
        if (!coupleId) return;
        const { data, error } = await supabase
            .from('shared_memories')
            .select('*')
            .eq('couple_id', coupleId)
            .order('created_at', { ascending: false });

        if (error) console.error(error);
        else setMemories(data || []);
        setRefreshing(false);
    };

    const pickAndAnalyzeImage = async () => {
        try {
            // 1. Pick Image
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (permissionResult.granted === false) {
                Alert.alert("Permission to access camera roll is required!");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true, // Optional
                quality: 0.5, // Reduce size for easier base64 transport
                base64: true, // We need base64 for the Edge Function
            });

            if (result.canceled || !result.assets[0].base64) return;

            // 2. Analyze
            setAnalyzing(true);
            const base64Image = result.assets[0].base64;

            const { data, error } = await supabase.functions.invoke('analyze-photo', {
                body: { image: base64Image },
            });

            if (error) throw error;

            Alert.alert("Success", "Memory analyzed and saved!");
            fetchMemories(); // Refresh list

        } catch (e: any) {
            console.error(e);
            Alert.alert("Error", "Failed to analyze image: " + e.message);
        } finally {
            setAnalyzing(false);
        }
    };

    const deleteMemory = async (memoryId: string) => {
        const doDelete = async () => {
            try {
                const { error } = await supabase
                    .from('shared_memories')
                    .delete()
                    .eq('id', memoryId);

                if (error) throw error;
                setMemories(prev => prev.filter(m => m.id !== memoryId));
            } catch (e: any) {
                alert('Error: ' + e.message);
            }
        };

        // Web uses window.confirm, Native uses Alert.alert
        if (typeof window !== 'undefined' && window.confirm) {
            if (window.confirm('このメモリーを削除しますか？')) {
                await doDelete();
            }
        } else {
            Alert.alert(
                '削除確認',
                'このメモリーを削除しますか？',
                [
                    { text: 'キャンセル', style: 'cancel' },
                    { text: '削除', style: 'destructive', onPress: doDelete }
                ]
            );
        }
    };

    const renderItem = ({ item }: { item: Memory }) => (
        <View className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray/10">
            {/* Header: Vibe & Location & Date & Delete */}
            <View className="flex-row justify-between items-start mb-3">
                <View className="flex-row gap-2 flex-1 flex-wrap">
                    <View className="bg-primary/10 px-3 py-1 rounded-full">
                        <Text className="text-primary font-bold text-xs uppercase">{item.vibe || 'Memory'}</Text>
                    </View>
                    {item.location_type && (
                        <View className="bg-blue-50 px-3 py-1 rounded-full">
                            <Text className="text-blue-500 font-bold text-xs uppercase">{item.location_type}</Text>
                        </View>
                    )}
                </View>
                <View className="flex-row items-center ml-2">
                    <Text className="text-gray text-xs mr-3">
                        {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                    <TouchableOpacity
                        onPress={() => deleteMemory(item.id)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        className="p-2"
                    >
                        <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content */}
            <Text className="text-dark text-base leading-6 mb-4">{item.analysis_text}</Text>

            {/* Tags */}
            <View className="flex-row flex-wrap gap-2">
                {item.tags && item.tags.map((tag, index) => (
                    <Text key={index} className="text-gray text-xs bg-gray/10 px-2 py-1 rounded-md">#{tag}</Text>
                ))}
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-cream px-4 pt-12">
            <View className="mb-6 flex-row justify-between items-center">
                <View>
                    <Text className="text-2xl font-bold text-dark">Shared Memories</Text>
                    <Text className="text-gray text-sm">Moments analyzed by AI</Text>
                </View>
                <TouchableOpacity
                    onPress={pickAndAnalyzeImage}
                    disabled={analyzing}
                    className={`${analyzing ? 'bg-gray' : 'bg-primary'} w-12 h-12 rounded-full items-center justify-center shadow-lg`}
                >
                    {analyzing ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <Ionicons name="add" size={28} color="white" />
                    )}
                </TouchableOpacity>
            </View>

            <FlatList
                data={memories}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchMemories(); }} tintColor="#FF8FAB" />
                }
                ListEmptyComponent={
                    <View className="items-center justify-center py-20 opacity-50">
                        <Ionicons name="images-outline" size={64} color="#8D8D8D" />
                        <Text className="text-gray mt-4 text-center">No memories yet.{'\n'}Tap the + button to analyze a photo.</Text>
                    </View>
                }
            />
        </View>
    );
}
