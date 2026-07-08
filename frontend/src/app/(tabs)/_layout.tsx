import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { useAuth } from '@/context/AuthContext';

export default function TabsLayout() {
  const auth = useAuth();
  return (
    <>
      <AnimatedSplashOverlay />
      <AppTabs {...auth} />
    </>
  );
}
