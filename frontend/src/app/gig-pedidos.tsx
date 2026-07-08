import { useState, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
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
  cliente: { id: string; nombre: string; apellido: string };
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
      texto: `⏰ Restan ${diffDias} día${diffDias > 1 ? 's' : ''} para la entrega`,
      color: 'primary',
    };
  if (diffDias === 0)
    return { texto: '⚠️ ¡Entrega para hoy!', color: 'warning' };
  return {
    texto: `🚨 Atrasado por ${Math.abs(diffDias)} día${
      Math.abs(diffDias) > 1 ? 's' : ''
    }`,
    color: 'error',
  };
}

export default function GigPedidosScreen() {
  const { gigId, nombre } = useLocalSearchParams<{
    gigId: string;
    nombre: string;
  }>();
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  useEffect(() => {
    async function fetchPedidos() {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/pedidos/gig/${gigId}`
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
    fetchPedidos();
  }, [gigId]);

  async function confirmarPedido(pedidoId: string) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/pedidos/${pedidoId}/estado`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nuevoEstado: 'CONFIRMADO',
            usuarioId: usuario.id,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Error ${response.status}`);
      }

      const pedidoActualizado: Pedido = await response.json();
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? pedidoActualizado : p))
      );
      setToast({ message: 'Pedido confirmado', variant: 'success' });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error desconocido';
      setToast({ message, variant: 'error' });
    }
  }

  function renderPedido({ item }: { item: Pedido }) {
    const infoEntrega = calcularDiasRestantes(item);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <CustomText variant="h3" numberOfLines={1} style={styles.clienteName}>
            {item.cliente.nombre} {item.cliente.apellido}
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
          {item.paquete.nombre} — ${item.total}
        </CustomText>

        {item.requerimientos ? (
          <View style={styles.requerimientosBox}>
            <CustomText variant="caption" color="textSecondary">
              {item.requerimientos}
            </CustomText>
          </View>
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

        {item._estado === 'PENDIENTE' ? (
          <Button
            title="Confirmar Pedido"
            onPress={() => confirmarPedido(item.id)}
            style={styles.confirmButton}
          />
        ) : null}
      </View>
    );
  }

  return (
    <ScreenWrapper>
      <Button
        title="← Volver a Mis Gigs"
        variant="outline"
        onPress={() => router.back()}
        style={styles.backButton}
      />

      <CustomText variant="h2" style={styles.pageTitle}>
        {nombre}
      </CustomText>
      <CustomText variant="body" color="textSecondary" style={styles.subtitle}>
        Pedidos recibidos
      </CustomText>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id}
        renderItem={renderPedido}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={() => {
          setIsLoading(true);
          fetch(`${API_BASE_URL}/api/pedidos/gig/${gigId}`)
            .then((r) => r.json())
            .then((data: Pedido[]) => setPedidos(data))
            .catch(() => setPedidos([]))
            .finally(() => setIsLoading(false));
        }}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyState}>
              <CustomText variant="body" color="textSecondary">
                Este Gig aún no recibió pedidos.
              </CustomText>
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
  backButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  pageTitle: {
    marginTop: spacing.md,
  },
  subtitle: {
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
  clienteName: {
    flex: 1,
  },
  estadoBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  requerimientosBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
  },
  entregaText: {
    marginTop: spacing.xs,
  },
  confirmButton: {
    marginTop: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
});
