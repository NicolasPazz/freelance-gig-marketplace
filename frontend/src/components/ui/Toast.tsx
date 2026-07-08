import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CustomText } from './CustomText';
import { colors, spacing, borderRadius } from '@/theme';

interface ToastProps {
  message: string | null;
  variant?: 'success' | 'error';
  duration?: number;
  onHide: () => void;
}

/**
 * Toast auto-ocultable. Desaparece tras `duration` ms llamando a onHide.
 * Se posiciona absoluto en la parte superior de la pantalla.
 */
export function Toast({
  message,
  variant = 'success',
  duration = 2000,
  onHide,
}: ToastProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onHideRef = useRef(onHide);

  useEffect(() => {
    onHideRef.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (message) {
      timer.current = setTimeout(() => {
        onHideRef.current();
      }, duration);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [message, duration]);

  if (!message) return null;

  return (
    <View
      style={[
        styles.toast,
        variant === 'error' ? styles.toastError : styles.toastSuccess,
      ]}
    >
      <CustomText
        variant="bodyBold"
        color={variant === 'error' ? 'error' : 'text'}
      >
        {message}
      </CustomText>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: 60,
    left: spacing.md,
    right: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    opacity: 0.95,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 9999,
  },
  toastSuccess: {
    backgroundColor: colors.successLight,
  },
  toastError: {
    backgroundColor: colors.errorLight,
  },
});
