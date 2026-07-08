import { Colors } from '@/constants/theme';
import type { useAuth } from '@/context/AuthContext';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type AuthType = ReturnType<typeof useAuth>;

export default function AppTabs({ esCliente, esFreelancer }: AuthType) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const insets = useSafeAreaInsets();

  return (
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
  );
}
