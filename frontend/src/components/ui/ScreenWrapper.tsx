import { StyleSheet, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme';

type ScreenWrapperProps = ViewProps & {
  withPadding?: boolean;
};

/** Wrapper base de pantalla con SafeAreaView y padding horizontal opcional. */
export function ScreenWrapper({
  withPadding = true,
  style,
  children,
  ...rest
}: ScreenWrapperProps) {
  return (
    <SafeAreaView
      style={[styles.screen, withPadding ? styles.padding : undefined, style]}
      {...rest}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padding: {
    paddingHorizontal: spacing.md,
  },
});
