
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, TextInput, ScrollView, Image, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../components/AuthProvider';
import { supabase } from '../../lib/supabase';

const MBTI_TYPES = [
    'INTJ', 'INTP', 'ENTJ', 'ENTP',
    'INFJ', 'INFP', 'ENFJ', 'ENFP',
    'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
    'ISTP', 'ISFP', 'ESTP', 'ESFP',
];

const LOVE_TYPES = [
    { emoji: '🐱', name: 'ボス猫タイプ', desc: 'マイペースで自由を愛する' },
    { emoji: '🐶', name: '忠犬タイプ', desc: '忠実で愛情深い' },
    { emoji: '🦊', name: 'キツネタイプ', desc: '賢くて戦略的' },
    { emoji: '🐻', name: 'クマタイプ', desc: '穏やかで包容力がある' },
    { emoji: '🦁', name: 'ライオンタイプ', desc: 'リーダーシップがある' },
    { emoji: '🐰', name: 'うさぎタイプ', desc: '甘えん坊で愛されたい' },
    { emoji: '🦅', name: 'ワシタイプ', desc: '独立心が強い' },
    { emoji: '🐬', name: 'イルカタイプ', desc: '明るく社交的' },
];

type Profile = {
    full_name: string | null;
    avatar_url: string | null;
    mbti: string | null;
    love_type: string | null;
    relationship_start_date: string | null;
};

export default function Settings() {
    const { signOut, user, coupleId } = useAuth();
    const [profile, setProfile] = useState<Profile>({
        full_name: null,
        avatar_url: null,
        mbti: null,
        love_type: null,
        relationship_start_date: null,
    });
    const [partner, setPartner] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showMbtiPicker, setShowMbtiPicker] = useState(false);
    const [showLoveTypePicker, setShowLoveTypePicker] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [dateYear, setDateYear] = useState('');
    const [dateMonth, setDateMonth] = useState('');
    const [dateDay, setDateDay] = useState('');

    useEffect(() => {
        if (user) fetchProfile();
    }, [user]);

    const fetchProfile = async () => {
        try {
            // Fetch own profile
            const { data: myData, error: myError } = await supabase
                .from('users')
                .select('full_name, avatar_url, mbti, love_type, relationship_start_date')
                .eq('id', user!.id)
                .single();

            if (myError) throw myError;
            setProfile(myData || { full_name: null, avatar_url: null, mbti: null, love_type: null, relationship_start_date: null });

            // Fetch partner profile if in a couple
            if (coupleId) {
                const { data: partnerData } = await supabase
                    .from('users')
                    .select('full_name, avatar_url, mbti, love_type, relationship_start_date')
                    .eq('couple_id', coupleId)
                    .neq('id', user!.id)
                    .single();

                setPartner(partnerData);
            }
        } catch (e) {
            console.error('Failed to fetch profile:', e);
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async (updates: Partial<Profile>) => {
        setSaving(true);
        try {
            const { error } = await supabase
                .from('users')
                .update(updates)
                .eq('id', user!.id);

            if (error) throw error;
            setProfile(prev => ({ ...prev, ...updates }));
            Alert.alert('Success', 'Profile updated!');
        } catch (e: any) {
            Alert.alert('Error', e.message);
        } finally {
            setSaving(false);
        }
    };

    const pickAvatar = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled && result.assets[0].uri) {
            updateProfile({ avatar_url: result.assets[0].uri });
        }
    };

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (e) {
            Alert.alert("Error", "Failed to sign out");
        }
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    };

    const calculateDuration = (dateStr: string | null) => {
        if (!dateStr) return null;
        const start = new Date(dateStr);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const years = Math.floor(diffDays / 365);
        const months = Math.floor((diffDays % 365) / 30);
        const days = diffDays % 30;

        if (years > 0) return `${years}年${months}ヶ月`;
        if (months > 0) return `${months}ヶ月${days}日`;
        return `${days}日`;
    };

    const getLoveTypeInfo = (loveType: string | null) => {
        return LOVE_TYPES.find(t => t.name === loveType);
    };

    if (loading) {
        return (
            <View className="flex-1 bg-cream items-center justify-center">
                <ActivityIndicator size="large" color="#FF8FAB" />
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-cream px-4 pt-12">
            <Text className="text-3xl font-bold text-dark mb-6">Settings</Text>

            {/* My Profile Card */}
            <View className="bg-white rounded-3xl p-6 shadow-sm mb-6">
                <Text className="text-gray text-xs mb-4 uppercase font-bold">My Profile</Text>

                {/* Avatar */}
                <TouchableOpacity onPress={pickAvatar} className="items-center mb-6">
                    <View className="relative">
                        {profile.avatar_url ? (
                            <Image source={{ uri: profile.avatar_url }} className="w-24 h-24 rounded-full" />
                        ) : (
                            <View className="w-24 h-24 rounded-full bg-primary/20 items-center justify-center">
                                <Ionicons name="person" size={40} color="#FF8FAB" />
                            </View>
                        )}
                        <View className="absolute bottom-0 right-0 bg-primary w-8 h-8 rounded-full items-center justify-center">
                            <Ionicons name="camera" size={16} color="white" />
                        </View>
                    </View>
                    <Text className="text-gray text-xs mt-2">Tap to change photo</Text>
                </TouchableOpacity>

                {/* Name Input */}
                <Text className="text-gray text-xs mb-1 uppercase">Name</Text>
                <TextInput
                    className="bg-gray/5 p-4 rounded-xl text-dark text-base mb-4"
                    value={profile.full_name || ''}
                    onChangeText={(text) => setProfile(prev => ({ ...prev, full_name: text }))}
                    onBlur={() => profile.full_name && updateProfile({ full_name: profile.full_name })}
                    placeholder="Your name"
                    placeholderTextColor="#8D8D8D"
                />

                {/* MBTI Selector */}
                <Text className="text-gray text-xs mb-1 uppercase">MBTI Type</Text>
                <TouchableOpacity
                    onPress={() => setShowMbtiPicker(!showMbtiPicker)}
                    className="bg-gray/5 p-4 rounded-xl flex-row justify-between items-center mb-2"
                >
                    <Text className={profile.mbti ? 'text-dark text-base font-bold' : 'text-gray text-base'}>
                        {profile.mbti || 'Select your MBTI'}
                    </Text>
                    <Ionicons name={showMbtiPicker ? 'chevron-up' : 'chevron-down'} size={20} color="#8D8D8D" />
                </TouchableOpacity>

                {showMbtiPicker && (
                    <View className="flex-row flex-wrap gap-2 mb-4">
                        {MBTI_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type}
                                onPress={() => {
                                    updateProfile({ mbti: type });
                                    setShowMbtiPicker(false);
                                }}
                                className={`px-4 py-2 rounded-full ${profile.mbti === type ? 'bg-primary' : 'bg-gray/10'}`}
                            >
                                <Text className={profile.mbti === type ? 'text-white font-bold' : 'text-dark'}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Love Type Selector */}
                <Text className="text-gray text-xs mb-1 uppercase mt-2">恋愛タイプ (Love Type)</Text>
                <TouchableOpacity
                    onPress={() => setShowLoveTypePicker(!showLoveTypePicker)}
                    className="bg-gray/5 p-4 rounded-xl flex-row justify-between items-center mb-2"
                >
                    {profile.love_type ? (
                        <View className="flex-row items-center">
                            <Text className="text-2xl mr-2">{getLoveTypeInfo(profile.love_type)?.emoji}</Text>
                            <Text className="text-dark text-base font-bold">{profile.love_type}</Text>
                        </View>
                    ) : (
                        <Text className="text-gray text-base">あなたの恋愛タイプを選択</Text>
                    )}
                    <Ionicons name={showLoveTypePicker ? 'chevron-up' : 'chevron-down'} size={20} color="#8D8D8D" />
                </TouchableOpacity>

                {showLoveTypePicker && (
                    <View className="gap-2 mb-4">
                        {LOVE_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type.name}
                                onPress={() => {
                                    updateProfile({ love_type: type.name });
                                    setShowLoveTypePicker(false);
                                }}
                                className={`p-3 rounded-xl flex-row items-center ${profile.love_type === type.name ? 'bg-primary/10 border-2 border-primary' : 'bg-gray/5'}`}
                            >
                                <Text className="text-2xl mr-3">{type.emoji}</Text>
                                <View className="flex-1">
                                    <Text className={`font-bold ${profile.love_type === type.name ? 'text-primary' : 'text-dark'}`}>
                                        {type.name}
                                    </Text>
                                    <Text className="text-gray text-xs">{type.desc}</Text>
                                </View>
                                {profile.love_type === type.name && (
                                    <Ionicons name="checkmark-circle" size={24} color="#FF8FAB" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Anniversary Date Picker */}
                <Text className="text-gray text-xs mb-1 uppercase mt-2">交際開始日 (Anniversary)</Text>
                <TouchableOpacity
                    onPress={() => setShowDatePicker(true)}
                    className="bg-gray/5 p-4 rounded-xl flex-row justify-between items-center mb-2"
                >
                    {profile.relationship_start_date ? (
                        <View>
                            <Text className="text-dark text-base font-bold">{formatDate(profile.relationship_start_date)}</Text>
                            <Text className="text-primary text-xs">💕 {calculateDuration(profile.relationship_start_date)}目</Text>
                        </View>
                    ) : (
                        <Text className="text-gray text-base">交際開始日を設定</Text>
                    )}
                    <Ionicons name="calendar" size={20} color="#8D8D8D" />
                </TouchableOpacity>

                {showDatePicker && (
                    <Modal transparent animationType="fade" onShow={() => {
                        const parts = profile.relationship_start_date?.split('-') || ['', '', ''];
                        setDateYear(parts[0] || '');
                        setDateMonth(parts[1] || '');
                        setDateDay(parts[2] || '');
                    }}>
                        <View className="flex-1 justify-center items-center bg-black/50 px-6">
                            <TouchableOpacity
                                className="absolute inset-0"
                                onPress={() => setShowDatePicker(false)}
                                activeOpacity={1}
                            />
                            <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
                                <Text className="text-dark font-bold text-lg text-center mb-4">交際開始日を入力</Text>

                                <View className="flex-row gap-2 mb-6">
                                    <View className="flex-1">
                                        <Text className="text-gray text-xs mb-1">年</Text>
                                        <TextInput
                                            className="bg-gray/10 p-3 rounded-xl text-dark text-center text-base"
                                            value={dateYear}
                                            onChangeText={(text) => setDateYear(text.replace(/[^0-9]/g, '').slice(0, 4))}
                                            keyboardType="number-pad"
                                            placeholder="2020"
                                            maxLength={4}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-gray text-xs mb-1">月</Text>
                                        <TextInput
                                            className="bg-gray/10 p-3 rounded-xl text-dark text-center text-base"
                                            value={dateMonth}
                                            onChangeText={(text) => setDateMonth(text.replace(/[^0-9]/g, '').slice(0, 2))}
                                            keyboardType="number-pad"
                                            placeholder="01"
                                            maxLength={2}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-gray text-xs mb-1">日</Text>
                                        <TextInput
                                            className="bg-gray/10 p-3 rounded-xl text-dark text-center text-base"
                                            value={dateDay}
                                            onChangeText={(text) => setDateDay(text.replace(/[^0-9]/g, '').slice(0, 2))}
                                            keyboardType="number-pad"
                                            placeholder="01"
                                            maxLength={2}
                                        />
                                    </View>
                                </View>

                                <View className="flex-row gap-3">
                                    <TouchableOpacity
                                        onPress={() => setShowDatePicker(false)}
                                        className="flex-1 p-3 rounded-xl bg-gray/10"
                                    >
                                        <Text className="text-gray text-center font-bold">キャンセル</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => {
                                            const y = dateYear.padStart(4, '0');
                                            const m = dateMonth.padStart(2, '0');
                                            const d = dateDay.padStart(2, '0');
                                            const dateStr = `${y}-${m}-${d}`;
                                            if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                                                setProfile(prev => ({ ...prev, relationship_start_date: dateStr }));
                                                updateProfile({ relationship_start_date: dateStr });
                                            }
                                            setShowDatePicker(false);
                                        }}
                                        className="flex-1 p-3 rounded-xl bg-primary"
                                    >
                                        <Text className="text-white text-center font-bold">保存</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>
                )}


                {/* Email (Read Only) */}
                <Text className="text-gray text-xs mb-1 uppercase mt-4">Email</Text>
                <View className="bg-gray/5 p-4 rounded-xl">
                    <Text className="text-gray text-base">{user?.email}</Text>
                </View>
            </View>

            {/* Partner Profile Card */}
            {partner && (
                <View className="bg-white rounded-3xl p-6 shadow-sm mb-6">
                    <Text className="text-gray text-xs mb-4 uppercase font-bold">Partner</Text>
                    <View className="flex-row items-center">
                        {partner.avatar_url ? (
                            <Image source={{ uri: partner.avatar_url }} className="w-16 h-16 rounded-full mr-4" />
                        ) : (
                            <View className="w-16 h-16 rounded-full bg-secondary/20 items-center justify-center mr-4">
                                <Ionicons name="heart" size={24} color="#F9A8D4" />
                            </View>
                        )}
                        <View className="flex-1">
                            <Text className="text-dark text-lg font-bold">{partner.full_name || 'Partner'}</Text>
                            <View className="flex-row flex-wrap gap-2 mt-1">
                                {partner.mbti && (
                                    <View className="bg-secondary/20 px-3 py-1 rounded-full">
                                        <Text className="text-secondary text-xs font-bold">{partner.mbti}</Text>
                                    </View>
                                )}
                                {partner.love_type && (
                                    <View className="bg-primary/10 px-3 py-1 rounded-full flex-row items-center">
                                        <Text className="text-primary text-xs font-bold">
                                            {getLoveTypeInfo(partner.love_type)?.emoji} {partner.love_type}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                </View>
            )}

            {/* Sign Out */}
            <TouchableOpacity
                className="bg-white p-4 rounded-2xl shadow-sm mb-4 border border-red-100"
                onPress={handleSignOut}
            >
                <Text className="text-heart font-bold text-center">Sign Out</Text>
            </TouchableOpacity>

            <Text className="text-center text-gray text-xs mt-6 mb-10">
                Couple Mentor AI v0.1.0
            </Text>

            {saving && (
                <View className="absolute inset-0 bg-black/20 items-center justify-center">
                    <ActivityIndicator size="large" color="#FF8FAB" />
                </View>
            )}
        </ScrollView>
    );
}
