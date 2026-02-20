import React, { createContext, useEffect, useContext } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from './NotificationContext';
import { useAuth } from '../AuthContext';

const RealtimeContext = createContext<null>(null);

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { notify } = useNotification();
    const { session } = useAuth();

    useEffect(() => {
        if (!session) return;

        // Listen to changes on 'bookings' table
        const bookingSubscription = supabase
            .channel('public:bookings')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'bookings' },
                (payload) => {
                    console.log('New booking:', payload);
                    notify('info', `New booking received from ${payload.new.customer_name}!`);
                    // Play a subtle sound?
                    // const audio = new Audio('/notification.mp3');
                    // audio.play().catch(e => console.log('Audio play failed', e));
                }
            )
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'bookings' },
                (payload) => {
                    if (payload.new.status === 'Cancelled' && payload.old.status !== 'Cancelled') {
                        notify('error', `Booking #${payload.new.id.slice(0, 6)} was cancelled.`);
                    } else if (payload.new.status === 'Confirmed' && payload.old.status !== 'Confirmed') {
                        notify('success', `Booking #${payload.new.id.slice(0, 6)} confirmed!`);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(bookingSubscription);
        };
    }, [session, notify]);

    return (
        <RealtimeContext.Provider value={null}>
            {children}
        </RealtimeContext.Provider>
    );
};
