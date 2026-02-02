
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../components/AuthProvider';
import { supabase } from '../../lib/supabase';

type Message = {
    id: string;
    sender_type: 'user' | 'ai';
    message: string;
    created_at: string;
};

const QUICK_PROMPTS = [
    '💑 今日のデートプランを提案して',
    '💬 最近会話が減った気がする',
    '🎁 サプライズのアイデアが欲しい',
    '🤝 ケンカの仲直り方法を教えて',
];

export default function Mentor() {
    const { coupleId } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        if (coupleId) fetchMessages();
    }, [coupleId]);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('mentor_chats')
                .select('*')
                .eq('couple_id', coupleId)
                .order('created_at', { ascending: true });

            if (error) throw error;
            setMessages(data || []);
        } catch (e) {
            console.error('Failed to fetch messages:', e);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = async (text?: string) => {
        const messageToSend = text || input.trim();
        if (!messageToSend || sending) return;

        setSending(true);
        setInput('');

        // Optimistically add user message
        const tempUserMsg: Message = {
            id: 'temp-user-' + Date.now(),
            sender_type: 'user',
            message: messageToSend,
            created_at: new Date().toISOString(),
        };
        setMessages(prev => [...prev, tempUserMsg]);

        try {
            const { data, error } = await supabase.functions.invoke('mentor-chat', {
                body: { message: messageToSend },
            });

            if (error) throw error;

            // Add AI response
            const aiMsg: Message = {
                id: 'temp-ai-' + Date.now(),
                sender_type: 'ai',
                message: data.message,
                created_at: new Date().toISOString(),
            };
            setMessages(prev => [...prev, aiMsg]);

        } catch (e: any) {
            console.error('Failed to send message:', e);
            // Remove optimistic message on error
            setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
        } finally {
            setSending(false);
        }
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isAI = item.sender_type === 'ai';
        return (
            <View className={`mb-4 ${isAI ? 'items-start' : 'items-end'}`}>
                {isAI && (
                    <View className="flex-row items-center mb-1">
                        <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-2">
                            <Ionicons name="heart" size={12} color="white" />
                        </View>
                        <Text className="text-gray text-xs font-bold">Mentor AI</Text>
                    </View>
                )}
                <View className={`max-w-[85%] p-4 rounded-2xl ${isAI ? 'bg-white rounded-tl-sm' : 'bg-primary rounded-tr-sm'}`}>
                    <Text className={`text-base leading-6 ${isAI ? 'text-dark' : 'text-white'}`}>
                        {item.message}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-cream"
            keyboardVerticalOffset={90}
        >
            {/* Header */}
            <View className="px-4 pt-12 pb-4 bg-cream">
                <Text className="text-2xl font-bold text-dark">Partner Mentor</Text>
                <Text className="text-gray text-sm">AI relationship advisor, personalized for you</Text>
            </View>

            {/* Messages */}
            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#FF8FAB" />
                </View>
            ) : messages.length === 0 ? (
                <View className="flex-1 px-4">
                    <View className="bg-white/80 p-6 rounded-3xl mb-6">
                        <Text className="text-dark text-lg font-bold mb-2">👋 こんにちは！</Text>
                        <Text className="text-gray leading-6">
                            私はカップルメンターAIです。二人のMBTIや会話の履歴をもとに、パーソナライズされた関係アドバイスを提供します。何でも相談してくださいね！
                        </Text>
                    </View>

                    <Text className="text-gray text-xs uppercase font-bold mb-3">Quick Actions</Text>
                    <View className="gap-2">
                        {QUICK_PROMPTS.map((prompt, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => sendMessage(prompt)}
                                className="bg-white p-4 rounded-2xl shadow-sm"
                            >
                                <Text className="text-dark">{prompt}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />
            )}

            {/* Input Area */}
            <View className="p-4 bg-white border-t border-gray/10">
                <View className="flex-row items-center bg-gray/5 rounded-full px-4">
                    <TextInput
                        className="flex-1 py-3 text-dark text-base"
                        value={input}
                        onChangeText={setInput}
                        placeholder="Ask for relationship advice..."
                        placeholderTextColor="#8D8D8D"
                        multiline
                        maxLength={500}
                    />
                    <TouchableOpacity
                        onPress={() => sendMessage()}
                        disabled={!input.trim() || sending}
                        className={`w-10 h-10 rounded-full items-center justify-center ml-2 ${input.trim() && !sending ? 'bg-primary' : 'bg-gray/20'}`}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Ionicons name="send" size={18} color={input.trim() ? 'white' : '#8D8D8D'} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
