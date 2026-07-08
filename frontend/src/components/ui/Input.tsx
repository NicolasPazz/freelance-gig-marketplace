import { View, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { colors, spacing, borderRadius, typography } from '@/theme';
import { CustomText } from './CustomText';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
};

/** Input con label opcional y mensaje de error. Usa tokens de diseño del tema. */
export function Input({ label, error, style, ...rest }: InputProps) {
  return (
    <View style={styles.container}>
      {label && (
        <CustomText
          variant="caption"
          color="textSecondary"
          style={styles.label}
        >
          {label}
        </CustomText>
      )}
      <TextInput
        style={[styles.input, error ? styles.inputError : undefined, style]}
        placeholderTextColor={colors.textTertiary}
        {...rest}
      />
      {error && (
        <CustomText variant="caption" color="error" style={styles.error}>
          {error}
        </CustomText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    color: colors.text,
    ...typography.body,
  },
  inputError: {
    borderColor: colors.error,
  },
  error: {
    marginTop: 2,
  },
});
