import {
  Pressable,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type PressableProps,
} from 'react-native';
import { colors, spacing, borderRadius } from '@/theme';
import { CustomText } from './CustomText';

type ButtonVariant = 'primary' | 'secondary' | 'outline';

type ButtonProps = PressableProps & {
  title: string;
  variant?: ButtonVariant;
  isLoading?: boolean;
};

/**
 * Botón reutilizable con variantes visuales y estado de carga.
 * Muestra un ActivityIndicator mientras isLoading=true y deshabilita el toque.
 */
export function Button({
  title,
  variant = 'primary',
  isLoading = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed &&
          !isDisabled &&
          styles[`${variant}Pressed` as keyof typeof styles],
        isDisabled && styles.disabled,
        style as ViewStyle,
      ]}
      {...rest}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === 'outline' ? colors.primary : colors.white}
        />
      ) : (
        <CustomText
          variant="bodyBold"
          color={variant === 'outline' ? 'primary' : 'white'}
        >
          {title}
        </CustomText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  secondaryPressed: {
    backgroundColor: colors.secondaryDark,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  outlinePressed: {
    backgroundColor: colors.surface,
  },
  disabled: {
    opacity: 0.5,
  },
});
