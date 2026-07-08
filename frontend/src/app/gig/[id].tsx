import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Paquete {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  diasEntrega: number;
}

interface GigDetalle {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: { id: string; nombre: string };
  paquetes: Paquete[];
  vendedor: { id: string; nombre: string; apellido: string };
}

export default function GigDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [gig, setGig] = useState<GigDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/gigs/${id}`);
        if (!response.ok) throw new Error('Error al obtener el Gig');
        const data: GigDetalle = await response.json();
        setGig(data);
      } catch {
        setGig(null);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <CustomText variant="body">Cargando...</CustomText>
        </View>
      </ScreenWrapper>
    );
  }

  if (!gig) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <CustomText variant="h3" color="textSecondary">
            Gig no encontrado
          </CustomText>
          <Button
            title="Volver"
            variant="outline"
            onPress={() => router.back()}
            style={styles.backButton}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Button
          title="← Volver"
          variant="outline"
          onPress={() => router.back()}
          style={styles.backButton}
        />

        <CustomText variant="h1" style={styles.title}>
          {gig.nombre}
        </CustomText>

        <View style={styles.categoriaBadge}>
          <CustomText variant="caption" color="primary">
            {gig.categoria.nombre}
          </CustomText>
        </View>

        <CustomText variant="body" color="textSecondary" style={styles.desc}>
          {gig.descripcion}
        </CustomText>

        <CustomText variant="body" color="textSecondary">
          Vendido por {gig.vendedor.nombre} {gig.vendedor.apellido}
        </CustomText>

        <CustomText variant="h2" style={styles.paquetesTitle}>
          Paquetes
        </CustomText>

        {gig.paquetes.map((paquete) => (
          <View key={paquete.id} style={styles.paqueteCard}>
            <View style={styles.paqueteHeader}>
              <CustomText variant="h3">{paquete.nombre}</CustomText>
              <CustomText variant="h2" color="primary">
                ${paquete.precio}
              </CustomText>
            </View>

            {paquete.descripcion ? (
              <CustomText variant="body" color="textSecondary">
                {paquete.descripcion}
              </CustomText>
            ) : null}

            <View style={styles.entregaRow}>
              <CustomText variant="caption" color="textSecondary">
                Entrega en {paquete.diasEntrega}{' '}
                {paquete.diasEntrega === 1 ? 'día' : 'días'}
              </CustomText>
            </View>
          </View>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  title: {
    marginTop: spacing.sm,
  },
  categoriaBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  desc: {
    lineHeight: 22,
  },
  paquetesTitle: {
    marginTop: spacing.md,
  },
  paqueteCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  paqueteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entregaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
