import { listarGigs } from '@/api/gig';
import { contarPendientesVendedor } from '@/api/pedido';
import { Button } from '@/components/ui/Button';
import { CustomText } from '@/components/ui/CustomText';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { borderRadius, colors, spacing } from '@/theme';
import type { Gig } from '@/types';
import { getApiErrorMessage } from '@/utils/api-error-handler';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

/**
 * Freelancer: listado de "Mis Gigs" con badges de pedidos pendientes.
 * Este tab solo se renderiza para freelancers (ver _layout.tsx).
 */
export default function HomeScreen() {
  const { esFreelancer, usuario } = useAuth();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [pendientesMap, setPendientesMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  /** Obtiene los gigs del freelancer autenticado y el conteo de pedidos pendientes por gig. */
  const fetchMisGigs = useCallback(async () => {
    setIsLoading(true);
    try {
      const [gigsData, conteoData] = await Promise.all([
        listarGigs({ vendedor: usuario.id }),
        contarPendientesVendedor(usuario.id),
      ]);

      const map: Record<string, number> = {};
      for (const item of conteoData) {
        map[item.gigId] = item.pendientes;
      }

      setGigs(gigsData);
      setPendientesMap(map);
    } catch (err) {
      setGigs([]);
      setPendientesMap({});
      setToast({ message: getApiErrorMessage(err), variant: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [usuario.id]);

  useFocusEffect(
    useCallback(() => {
      if (esFreelancer) fetchMisGigs();
    }, [esFreelancer, fetchMisGigs])
  );

  /** Devuelve el precio más bajo entre los paquetes de un gig. */
  function precioMinimo(paquetes: { precio: number }[]): number {
    return Math.min(...paquetes.map((p) => p.precio));
  }

  /** Renderiza la tarjeta de un gig con su nombre, categoría, precio y badge de pedidos pendientes. */
  function renderGig({ item }: { item: Gig }) {
    const pendientes = pendientesMap[item.id] ?? 0;

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/gig-pedidos',
            params: { gigId: item.id, nombre: item.nombre },
          })
        }
        style={({ pressed }) => [styles.gigCard, pressed && styles.gigCardPressed]}
      >
        <CustomText variant="h3" numberOfLines={1}>
          {item.nombre}
        </CustomText>
        <CustomText variant="body" color="textSecondary" numberOfLines={2} style={styles.gigDesc}>
          {item.descripcion}
        </CustomText>
        <View style={styles.gigFooter}>
          <View style={styles.categoriaBadge}>
            <CustomText variant="caption" color="primary">
              {item.categoria.nombre}
            </CustomText>
          </View>
          <CustomText variant="bodyBold" color="primary">
            Desde ${precioMinimo(item.paquetes)}
          </CustomText>
        </View>
        <CustomText variant="caption" color="textSecondary">
          {item.puntaje > 0 ? `⭐ ${item.puntaje.toFixed(1)}` : 'Sin calificaciones'}
        </CustomText>
        {pendientes > 0 ? (
          <View style={styles.pendientesBadge}>
            <CustomText variant="small" color="white">
              {pendientes} pedido{pendientes > 1 ? 's' : ''} pendiente
              {pendientes > 1 ? 's' : ''}
            </CustomText>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <ScreenWrapper>
      <CustomText variant="h2" style={styles.pageTitle}>
        Mis Gigs
      </CustomText>

      <FlatList
        data={gigs}
        keyExtractor={(item) => item.id}
        renderItem={renderGig}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={fetchMisGigs}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyState}>
              <CustomText variant="body" color="textSecondary">
                Aún no has publicado ningún Gig.
              </CustomText>
              <Link href="/crear-gig" asChild>
                <Button title="Publicar un Gig" style={styles.emptyButton} />
              </Link>
            </View>
          )
        }
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onHide={() => setToast(null)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  pageTitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  gigCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  gigCardPressed: {
    opacity: 0.8,
  },
  gigDesc: {
    marginBottom: spacing.xs,
  },
  gigFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoriaBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  emptyButton: {
    marginTop: spacing.sm,
  },
  pendientesBadge: {
    backgroundColor: colors.warning,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
});
