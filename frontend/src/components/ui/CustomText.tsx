import { Text, StyleSheet, type TextProps } from 'react-native';
import { colors, typography, spacing } from '@/theme';
import type { ColorKey, TypographyKey } from '@/theme';

type CustomTextProps = TextProps & {
  variant?: TypographyKey;
  color?: ColorKey;
};

export function CustomText({
  variant = 'body',
  color = 'text',
  style,
  ...rest
}: CustomTextProps) {
  return (
    <Text
      style={[
        { color: colors[color] },
        typography[variant],
        style,
      ]}
      {...rest}
    />
  );
}
