import {
  Stack,
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
  usePathname,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Pressable, StyleSheet, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CustomText } from '@/components/ui/CustomText';
import { colors, spacing, borderRadius } from '@/theme';

SplashScreen.preventAutoHideAsync();

const RUTAS_OCULTAS = ['/gig/', '/gig-pedidos', '/pedido/'];

function UserSwitcher() {
  const { usuario, cambiarUsuario } = useAuth();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  if (RUTAS_OCULTAS.some((r) => pathname.startsWith(r))) return null;

  return (
    <Pressable
      onPress={cambiarUsuario}
      style={[styles.switcher, { top: insets.top + spacing.sm }]}
    >
      <CustomText variant="caption" color="white">
        {usuario.nombre} ·{' '}
        {usuario.rol === 'cliente' ? 'Cliente' : 'Freelancer'}
      </CustomText>
    </Pressable>
  );
}

function RootLayoutInner() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="gig/[id]" />
        <Stack.Screen name="gig-pedidos" />
        <Stack.Screen name="pedido/[id]/chat" />
      </Stack>
      <UserSwitcher />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  switcher: {
    position: 'absolute',
    right: spacing.md,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
