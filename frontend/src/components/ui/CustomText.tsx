import { Text, type TextProps } from 'react-native';
import { colors, typography } from '@/theme';
import type { ColorKey, TypographyKey } from '@/theme';

type CustomTextProps = TextProps & {
  variant?: TypographyKey;
  color?: ColorKey;
};

/**
 * Texto con tipografía y color determinados por tokens del tema.
 * Único componente de texto que deben usar todas las pantallas.
 */
export function CustomText({
  variant = 'body',
  color = 'text',
  style,
  ...rest
}: CustomTextProps) {
  return (
    <Text
      style={[{ color: colors[color] }, typography[variant], style]}
      {...rest}
    />
  );
}
