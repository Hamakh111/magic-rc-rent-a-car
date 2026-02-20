import React, { ReactNode } from 'react';
import { ToastProvider as OriginalToastProvider, useToast as useOriginalToast, ToastMessage } from '../components/Toast';

// Adapter to match existing NotificationContext API
interface NotificationContextType {
    notify: (type: ToastMessage['type'], message: string) => void;
}

const NotificationContext = React.createContext<NotificationContextType | undefined>(undefined);

// Bridge component that uses the new Toast system
const NotificationBridge: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { showToast } = useOriginalToast();

    // We need to provide the context value here, effectively wrapping the children
    // But since useNotification is used by children, we need to pass this down.
    // However, ToastProvider is already wrapping this in the export below.

    return (
        <NotificationContext.Provider value={{ notify: (type, msg) => showToast(msg, type) }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    return (
        <OriginalToastProvider>
            <NotificationBridge>
                {children}
            </NotificationBridge>
        </OriginalToastProvider>
    );
};

export const useNotification = (): NotificationContextType => {
    const ctx = React.useContext(NotificationContext);
    if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
    return ctx;
};
