import { useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { Colors } from '@/constants/theme';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useAuth } from '@/context/AuthContext';

export default function TabsLayout() {
  const { esCliente, esFreelancer } = useAuth();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const insets = useSafeAreaInsets();

  return (
    <>
      <AnimatedSplashOverlay />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <NativeTabs
          backgroundColor={colors.background}
          indicatorColor={colors.backgroundElement}
          labelStyle={{ selected: { color: colors.text } }}
        >
          {esFreelancer && (
            <NativeTabs.Trigger name="index">
              <NativeTabs.Trigger.Label>Mis Gigs</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon
                src={require('@/assets/images/tabIcons/home.png')}
                renderingMode="template"
              />
            </NativeTabs.Trigger>
          )}

          {esCliente && (
            <NativeTabs.Trigger name="explore">
              <NativeTabs.Trigger.Label>Explorar</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon
                src={require('@/assets/images/tabIcons/explore.png')}
                renderingMode="template"
              />
            </NativeTabs.Trigger>
          )}

          {esFreelancer && (
            <NativeTabs.Trigger name="crear-gig">
              <NativeTabs.Trigger.Label>Nuevo Gig</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon
                src={require('@/assets/images/tabIcons/home.png')}
                renderingMode="template"
              />
            </NativeTabs.Trigger>
          )}

          {esCliente && (
            <NativeTabs.Trigger name="mis-pedidos">
              <NativeTabs.Trigger.Label>Mis Pedidos</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon
                src={require('@/assets/images/tabIcons/home.png')}
                renderingMode="template"
              />
            </NativeTabs.Trigger>
          )}

          <NativeTabs.Trigger name="mensajes">
            <NativeTabs.Trigger.Label>Mensajes</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              src={require('@/assets/images/tabIcons/home.png')}
              renderingMode="template"
            />
          </NativeTabs.Trigger>
        </NativeTabs>
      </View>
    </>
  );
}
