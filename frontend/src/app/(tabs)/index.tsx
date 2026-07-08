import { useState, useCallback } from 'react';
import { FlatList, StyleSheet, View, Pressable } from 'react-native';
import { Link, router, useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Gig {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: { id: string; nombre: string };
  paquetes: { precio: number; diasEntrega: number }[];
  puntaje: number;
}

export default function HomeScreen() {
  const { esFreelancer, usuario } = useAuth();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [pendientesMap, setPendientesMap] = useState<Record<string, number>>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);

  const fetchMisGigs = useCallback(async () => {
    setIsLoading(true);
    try {
      const [gigsRes, conteoRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/gigs?vendedor=${usuario.id}`),
        fetch(`${API_BASE_URL}/api/pedidos/pendientes/vendedor/${usuario.id}`),
      ]);

      if (!gigsRes.ok) throw new Error('Error');

      const gigsData: Gig[] = await gigsRes.json();
      const conteoData: { gigId: string; pendientes: number }[] = conteoRes.ok
        ? await conteoRes.json()
        : [];

      const map: Record<string, number> = {};
      for (const item of conteoData) {
        map[item.gigId] = item.pendientes;
      }

      setGigs(gigsData);
      setPendientesMap(map);
    } catch {
      setGigs([]);
      setPendientesMap({});
    } finally {
      setIsLoading(false);
    }
  }, [usuario.id]);

  useFocusEffect(
    useCallback(() => {
      if (esFreelancer) fetchMisGigs();
    }, [esFreelancer, fetchMisGigs])
  );

  function precioMinimo(paquetes: { precio: number }[]): number {
    return Math.min(...paquetes.map((p) => p.precio));
  }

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
        style={({ pressed }) => [
          styles.gigCard,
          pressed && styles.gigCardPressed,
        ]}
      >
        <CustomText variant="h3" numberOfLines={1}>
          {item.nombre}
        </CustomText>
        <CustomText
          variant="body"
          color="textSecondary"
          numberOfLines={2}
          style={styles.gigDesc}
        >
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

  if (esFreelancer) {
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
      </ScreenWrapper>
    );
  }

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
    alignItems: 'center',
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
