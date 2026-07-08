import { StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { colors, spacing } from '@/theme';

export default function HomeScreen() {
  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.hero}>
          <CustomText variant="h1" style={styles.title}>
            ai-do-it
          </CustomText>
          <CustomText
            variant="body"
            color="textSecondary"
            style={styles.subtitle}
          >
            Conecta con freelancers y ofrece tus servicios
          </CustomText>
        </View>

        <View style={styles.actions}>
          <Link href="/crear-gig" asChild>
            <Button title="Publicar un Gig" />
          </Link>

          <Link href="/explore" asChild>
            <Button title="Explorar" variant="outline" />
          </Link>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xxl,
    paddingHorizontal: spacing.md,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
    color: colors.primary,
  },
  subtitle: {
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
  },
});
