'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

const Settings: React.FC = () => {
    const router = useRouter();

    // Notification preference state
    const [notificationPreferences, setNotificationPreferences] = useState<string>('EMAIL_ONLY');

    const handleSave = () => {
        // TODO: Call your API to save preferences
        console.log('Saving preferences:', { notificationPreferences });
        // Show toast or feedback
    };

    return (
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
            <button
                onClick={() => router.back()}
                className="mb-5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
                ← Back to Profile
            </button>

            <div className="mb-6">
                <p className="text-sm font-semibold text-primary">Make SkillRoute yours</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings</h1>
                <p className="mt-2 text-muted-foreground">
                    Manage your account preferences and learning experience.
                </p>
            </div>

            <div className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                {/* Change Password */}
                <label className="block">
                    <span className="text-sm font-medium">Change password</span>
                    <input
                        type="password"
                        placeholder="New Password"
                        className="mt-2 block w-full rounded-xl border border-input bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </label>

                {/* Notification Preferences */}
                <label className="block">
                    <span className="text-sm font-medium">Notification preferences</span>
                    <div className="mt-1">
                        <Select
                            value={notificationPreferences}
                            onValueChange={(value) => setNotificationPreferences(value)}
                        >
                            <SelectTrigger className="mt-1 w-full rounded-xl sm:w-80">
                                <SelectValue placeholder="Select preference" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="EMAIL_ONLY">Email Only</SelectItem>
                                <SelectItem value="PUSH_NOTIFICATIONS">Push Notifications</SelectItem>
                                <SelectItem value="NONE">None</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </label>

                <button
                    onClick={handleSave}
                    className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                >
                    Save changes
                </button>
            </div>
        </div>
    );
};

export default Settings;
