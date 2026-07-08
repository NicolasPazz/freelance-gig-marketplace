import { useState, useCallback } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import type { ColorKey } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface CambioEstadoPedido {
  id: string;
  estado: string;
  quien: { id: string; nombre: string; apellido: string };
  fecha: string;
}

interface Pedido {
  id: string;
  _estado: string;
  total: number;
  requerimientos: string;
  fechaCreacion: string;
  historialEstados: CambioEstadoPedido[];
  gig: {
    id: string;
    nombre: string;
    vendedor: { id: string; nombre: string; apellido: string };
  };
  paquete: { id: string; nombre: string; precio: number; diasEntrega: number };
}

const MAP_ESTADO: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_REVISION: 'En revisión',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

const MAP_ESTADO_COLOR: Record<string, ColorKey> = {
  PENDIENTE: 'warning',
  CONFIRMADO: 'primary',
  EN_REVISION: 'primaryLight',
  ENTREGADO: 'success',
  CANCELADO: 'error',
};

function calcularDiasRestantes(
  pedido: Pedido
): { texto: string; color: ColorKey } | null {
  if (pedido._estado !== 'CONFIRMADO') return null;

  const cambio = pedido.historialEstados?.find(
    (h) => h.estado === 'CONFIRMADO'
  );
  if (!cambio) return null;

  const fechaConfirmacion = new Date(cambio.fecha);
  const fechaEntrega = new Date(fechaConfirmacion);
  fechaEntrega.setDate(fechaEntrega.getDate() + pedido.paquete.diasEntrega);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  fechaEntrega.setHours(0, 0, 0, 0);

  const diffMs = fechaEntrega.getTime() - hoy.getTime();
  const diffDias = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDias > 0)
    return {
      texto: `Entrega estimada en ${diffDias} día${diffDias > 1 ? 's' : ''}`,
      color: 'primary',
    };
  if (diffDias === 0)
    return { texto: 'Entrega para hoy', color: 'warning' };
  return {
    texto: `Atrasado por ${Math.abs(diffDias)} día${
      Math.abs(diffDias) > 1 ? 's' : ''
    }`,
    color: 'error',
  };
}

export default function MisPedidosScreen() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [cancelandoId, setCancelandoId] = useState<string | null>(null);

  async function fetchPedidos() {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/pedidos/cliente/${usuario.id}`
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

  function handleCancelar(pedidoId: string) {
    Alert.alert(
      'Cancelar pedido',
      '¿Estás seguro de que deseas cancelar este pedido?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () => ejecutarCancelacion(pedidoId),
        },
      ]
    );
  }

  async function ejecutarCancelacion(pedidoId: string) {
    setCancelandoId(pedidoId);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/pedidos/${pedidoId}/estado`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nuevoEstado: 'CANCELADO',
            usuarioId: usuario.id,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Error ${response.status}`);
      }

      await fetchPedidos();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error desconocido';
      Alert.alert('Error', message);
    } finally {
      setCancelandoId(null);
    }
  }

  function renderPedido({ item }: { item: Pedido }) {
    const infoEntrega = calcularDiasRestantes(item);
    const puedeCancelar =
      item._estado !== 'ENTREGADO' && item._estado !== 'CANCELADO';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <CustomText variant="h3" numberOfLines={1} style={styles.gigName}>
            {item.gig.nombre}
          </CustomText>
          <View
            style={[
              styles.estadoBadge,
              {
                backgroundColor:
                  colors[MAP_ESTADO_COLOR[item._estado] || 'secondary'] + '20',
              },
            ]}
          >
            <CustomText
              variant="caption"
              color={MAP_ESTADO_COLOR[item._estado] || 'textSecondary'}
            >
              {MAP_ESTADO[item._estado] || item._estado}
            </CustomText>
          </View>
        </View>

        <CustomText variant="body" color="textSecondary">
          Por {item.gig.vendedor.nombre} {item.gig.vendedor.apellido}
        </CustomText>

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

        {infoEntrega ? (
          <CustomText
            variant="caption"
            color={infoEntrega.color}
            style={styles.entregaText}
          >
            {infoEntrega.texto}
          </CustomText>
        ) : null}

        {puedeCancelar ? (
          <Button
            title="Cancelar Pedido"
            variant="outline"
            isLoading={cancelandoId === item.id}
            onPress={() => handleCancelar(item.id)}
            style={styles.cancelButton}
          />
        ) : null}
      </View>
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
  entregaText: {
    marginTop: spacing.xs,
  },
  cancelButton: {
    marginTop: spacing.sm,
    borderColor: colors.error,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
});
