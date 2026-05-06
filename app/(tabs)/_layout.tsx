import { Redirect, Tabs } from 'expo-router';

import { CustomTabBar } from '@/components/ui/custom-tab-bar';
import { useAuth } from '@/context/auth';

export default function TabLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Redirect href="/login" />;

  const isAdmin = user.role === 'admin';

  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="scanner" />
      <Tabs.Screen name="admin" options={{ href: isAdmin ? undefined : null }} />
    </Tabs>
  );
}
