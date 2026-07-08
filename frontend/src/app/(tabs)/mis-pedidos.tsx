import { useState, useCallback } from 'react';
import { FlatList, StyleSheet, View, Pressable } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Pedido {
  id: string;
  estado: string;
  total: number;
  requerimientos: string;
  fechaCreacion: string;
  gig: { id: string; nombre: string };
  paquete: { id: string; nombre: string; precio: number };
}

const MAP_ESTADO: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_REVISION: 'En revisión',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

const MAP_ESTADO_COLOR: Record<string, keyof typeof colors> = {
  PENDIENTE: 'warning',
  CONFIRMADO: 'primary',
  EN_REVISION: 'primary',
  ENTREGADO: 'success',
  CANCELADO: 'error',
};

export default function MisPedidosScreen() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchPedidos() {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/pedidos?clienteId=${usuario.id}`
      );
      if (!response.ok) throw new Error('Error');
      const data: Pedido[] = await response.json();
      setPedidos(data);
    } catch {
      setPedidos([]);
    } finally {
      setIsLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchPedidos();
    }, [usuario.id])
  );

  function renderPedido({ item }: { item: Pedido }) {
    return (
      <Pressable style={styles.card}>
        <View style={styles.cardHeader}>
          <CustomText variant="h3" numberOfLines={1} style={styles.gigName}>
            {item.gig.nombre}
          </CustomText>
          <View
            style={[
              styles.estadoBadge,
              { backgroundColor: colors[MAP_ESTADO_COLOR[item.estado] || 'secondary'] + '20' },
            ]}
          >
            <CustomText
              variant="caption"
              color={MAP_ESTADO_COLOR[item.estado] || 'textSecondary'}
            >
              {MAP_ESTADO[item.estado] || item.estado}
            </CustomText>
          </View>
        </View>

        <CustomText variant="body" color="textSecondary">
          {item.paquete.nombre} — ${item.total}
        </CustomText>

        {item.requerimientos ? (
          <CustomText
            variant="caption"
            color="textTertiary"
            numberOfLines={2}
          >
            {item.requerimientos}
          </CustomText>
        ) : null}
      </Pressable>
    );
  }

  return (
    <ScreenWrapper>
      <CustomText variant="h2" style={styles.pageTitle}>
        Mis Pedidos
      </CustomText>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id}
        renderItem={renderPedido}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={fetchPedidos}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyState}>
              <CustomText variant="body" color="textSecondary">
                Aún no tienes pedidos realizados.
              </CustomText>
            </View>
          )
        }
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
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  gigName: {
    flex: 1,
  },
  estadoBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
});
