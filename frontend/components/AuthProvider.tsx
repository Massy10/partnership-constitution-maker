
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { registerForPushNotificationsAsync, setupNotificationListeners } from '../lib/notifications';
import { router } from 'expo-router';

type AuthContextType = {
    user: User | null;
    session: Session | null;
    coupleId: string | null;
    isLoading: boolean;
    refreshProfile: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    coupleId: null,
    isLoading: true,
    refreshProfile: async () => { },
    signOut: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [coupleId, setCoupleId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check active sessions and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id);
            } else {
                setIsLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                setIsLoading(true); // Ensure loading is true while fetching profile
                fetchProfile(session.user.id);
            } else {
                setCoupleId(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('couple_id')
                .eq('id', userId)
                .single();

            if (error) {
                console.warn('Error fetching profile:', error);
            }

            if (data) {
                setCoupleId(data.couple_id);
            }

            // Register for push notifications
            registerForPushNotificationsAsync(userId);

            // Setup notification listeners
            setupNotificationListeners(
                undefined, // onNotificationReceived
                (response) => {
                    // Handle notification tap - navigate to appropriate screen
                    const data = response.notification.request.content.data;
                    if (data?.type === 'chat') {
                        router.push('/chat');
                    } else if (data?.type === 'mission') {
                        router.push('/');
                    } else if (data?.type === 'memory') {
                        router.push('/memories');
                    }
                }
            );
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setCoupleId(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                coupleId,
                isLoading,
                refreshProfile: () => (user ? fetchProfile(user.id) : Promise.resolve()),
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
