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
import { obtenerPedidosGig, cambiarEstado } from '@/api/pedido';
import { EstadoPedido, type Pedido } from '@/types';
import { MAP_ESTADO, MAP_ESTADO_COLOR } from '@/constants/estados';
import { getApiErrorMessage } from '@/utils/api-error-handler';

/**
 * Calcula los días restantes hasta la fecha de entrega de un pedido CONFIRMADO.
 * Retorna el texto y color según si está a tiempo, vence hoy o está atrasado.
 */
function calcularDiasRestantes(pedido: Pedido): { texto: string; color: ColorKey } | null {
  if (pedido.estado !== 'CONFIRMADO') return null;

  const cambio = pedido.historialEstados?.find((h) => h.estado === 'CONFIRMADO');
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
  if (diffDias === 0) return { texto: '⚠️ ¡Entrega para hoy!', color: 'warning' };
  return {
    texto: `🚨 Atrasado por ${Math.abs(diffDias)} día${Math.abs(diffDias) > 1 ? 's' : ''}`,
    color: 'error',
  };
}

/**
 * Pantalla de listado de pedidos de un Gig específico para el freelancer.
 * Muestra cada pedido con estado, acciones disponibles (confirmar/entregar) y
 * acceso al chat.
 */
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

  /** Carga los pedidos del Gig al montar o al cambiar el gigId. */
  useEffect(() => {
    async function fetchPedidos() {
      setIsLoading(true);
      try {
        const data = await obtenerPedidosGig(gigId);
        setPedidos(data);
      } catch {
        setPedidos([]);
        setToast({
          message: 'No se pudieron cargar los pedidos de este Gig.',
          variant: 'error',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchPedidos();
  }, [gigId]);

  /** Cambia el estado del pedido a CONFIRMADO y actualiza la lista local. */
  async function confirmarPedido(pedidoId: string) {
    try {
      const pedidoActualizado = await cambiarEstado(pedidoId, EstadoPedido.CONFIRMADO, usuario.id);
      setPedidos((prev) => prev.map((p) => (p.id === pedidoId ? pedidoActualizado : p)));
      setToast({ message: 'Pedido confirmado', variant: 'success' });
    } catch (err) {
      setToast({ message: getApiErrorMessage(err), variant: 'error' });
    }
  }

  /** Cambia el estado del pedido a ENTREGADO y actualiza la lista local. */
  async function entregarPedido(pedidoId: string) {
    try {
      const pedidoActualizado = await cambiarEstado(pedidoId, EstadoPedido.ENTREGADO, usuario.id);
      setPedidos((prev) => prev.map((p) => (p.id === pedidoId ? pedidoActualizado : p)));
      setToast({ message: 'Trabajo entregado', variant: 'success' });
    } catch (err) {
      setToast({ message: getApiErrorMessage(err), variant: 'error' });
    }
  }

  /** Renderiza una tarjeta de pedido con estado, información de entrega y acciones. */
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
                backgroundColor: colors[MAP_ESTADO_COLOR[item.estado] || 'secondary'] + '20',
              },
            ]}
          >
            <CustomText variant="caption" color={MAP_ESTADO_COLOR[item.estado] || 'textSecondary'}>
              {MAP_ESTADO[item.estado] || item.estado}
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
          <CustomText variant="caption" color={infoEntrega.color} style={styles.entregaText}>
            {infoEntrega.texto}
          </CustomText>
        ) : null}

        <View style={styles.pedidoActions}>
          {item.estado === 'PENDIENTE' ? (
            <Button
              title="Confirmar"
              onPress={() => confirmarPedido(item.id)}
              style={styles.actionButton}
            />
          ) : null}
          {item.estado === 'CONFIRMADO' || item.estado === 'EN_REVISION' ? (
            <Button
              title="Entregar"
              onPress={() => entregarPedido(item.id)}
              style={styles.actionButton}
            />
          ) : null}
          <Button
            title="Ir al Chat"
            variant="outline"
            onPress={() =>
              router.push({
                pathname: '/pedido/[id]/chat',
                params: { id: item.id },
              })
            }
            style={styles.actionButton}
          />
        </View>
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
      {pedidos[0]?.gig.puntaje != null ? (
        <CustomText variant="caption" color="textSecondary" style={styles.puntajeText}>
          {pedidos[0].gig.puntaje > 0
            ? `⭐ ${pedidos[0].gig.puntaje.toFixed(1)}`
            : 'Sin calificaciones'}
        </CustomText>
      ) : null}
      <CustomText variant="body" color="textSecondary" style={styles.subtitle}>
        Pedidos recibidos
      </CustomText>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id}
        renderItem={renderPedido}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={async () => {
          setIsLoading(true);
          try {
            const data = await obtenerPedidosGig(gigId);
            setPedidos(data);
          } catch {
            setPedidos([]);
          } finally {
            setIsLoading(false);
          }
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
  pedidoActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  puntajeText: {
    marginBottom: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
});
