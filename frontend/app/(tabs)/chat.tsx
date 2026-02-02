
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/AuthProvider';

type Message = {
    id: string;
    sender_id: string;
    message: string;
    created_at: string;
};

export default function Chat() {
    const { user, coupleId } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [loading, setLoading] = useState(true);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        if (!coupleId) return;

        // 1. Fetch initial messages
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('private_chats')
                .select('*')
                .eq('couple_id', coupleId)
                .order('created_at', { ascending: true }); // Oldest first

            if (error) console.error('Error fetching messages:', error);
            else setMessages(data || []);
            setLoading(false);
        };

        fetchMessages();

        // 2. Subscribe to new messages
        const channel = supabase
            .channel(`chat:${coupleId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'private_chats',
                    filter: `couple_id=eq.${coupleId}`,
                },
                (payload) => {
                    const newMessage = payload.new as Message;
                    setMessages((prev) => [...prev, newMessage]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [coupleId]);

    const sendMessage = async () => {
        if (!inputText.trim() || !user || !coupleId) return;

        const content = inputText.trim();
        setInputText(""); // Optimistic clear

        // Optimistic update (optional, but good for UX - careful with ID collision, maybe use temp ID)
        // For now, let's rely on Realtime for simplicity or just local append wait.

        const { error } = await supabase.from('private_chats').insert({
            couple_id: coupleId,
            sender_id: user.id,
            message: content,
        });

        if (error) {
            console.error('Error sending message:', error);
            // Ideally show error toast
        }
    };

    const renderItem = ({ item }: { item: Message }) => {
        const isMe = item.sender_id === user?.id;
        return (
            <View className={`flex-row mb-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                <View
                    className={`max-w-[75%] px-4 py-3 rounded-2xl ${isMe ? 'bg-primary rounded-tr-none' : 'bg-white border border-gray/20 rounded-tl-none'
                        }`}
                >
                    <Text className={`${isMe ? 'text-white' : 'text-dark'}`}>{item.message}</Text>
                    <Text className={`text-[10px] mt-1 ${isMe ? 'text-white/70' : 'text-gray/70'} text-right`}>
                        {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-cream"
            keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0} // Adjust based on tab bar height
        >
            <View className="p-4 bg-white border-b border-gray/10 shadow-sm top-0 z-10 pt-12">
                <Text className="text-center font-bold text-lg text-dark">Partner Chat</Text>
            </View>

            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator color="#FF6B6B" />
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                />
            )}

            <View className="p-4 bg-white border-t border-gray/10 flex-row items-center gap-2">
                <TextInput
                    className="flex-1 bg-cream p-3 rounded-full text-dark max-h-24"
                    placeholder="Type a message..."
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                />
                <TouchableOpacity
                    className={`w-10 h-10 rounded-full items-center justify-center ${inputText.trim() ? 'bg-primary' : 'bg-gray/30'
                        }`}
                    onPress={sendMessage}
                    disabled={!inputText.trim()}
                >
                    <Ionicons name="send" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}
