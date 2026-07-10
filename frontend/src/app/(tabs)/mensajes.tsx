import { useState, useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import { listarPedidosCliente, listarPedidosVendedor } from '@/api/pedido';
import type { Pedido } from '@/types';
import { MAP_ESTADO, MAP_ESTADO_COLOR } from '@/constants/estados';
import { getApiErrorMessage } from '@/utils/api-error-handler';

export default function MensajesScreen() {
  const { usuario, esCliente } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const fetchPedidos = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = esCliente
        ? await listarPedidosCliente(usuario.id)
        : await listarPedidosVendedor(usuario.id);
      setPedidos(data);
    } catch (err) {
      setPedidos([]);
      setToast({ message: getApiErrorMessage(err), variant: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [usuario.id, esCliente]);

  useFocusEffect(
    useCallback(() => {
      fetchPedidos();
    }, [fetchPedidos])
  );

  const ordenados = [...pedidos].sort((a, b) => {
    const ultimoA = a.mensajes[a.mensajes.length - 1]?.enviado ?? a.fechaCreacion;
    const ultimoB = b.mensajes[b.mensajes.length - 1]?.enviado ?? b.fechaCreacion;
    return new Date(ultimoB).getTime() - new Date(ultimoA).getTime();
  });

  function obtenerContraparte(pedido: Pedido): string {
    return esCliente
      ? `${pedido.gig.vendedor.nombre} ${pedido.gig.vendedor.apellido}`
      : `${pedido.cliente.nombre} ${pedido.cliente.apellido}`;
  }

  function renderItem({ item }: { item: Pedido }) {
    const ultimoMensaje = item.mensajes[item.mensajes.length - 1];

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/pedido/[id]/chat',
            params: { id: item.id },
          })
        }
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.cardHeader}>
          <CustomText variant="h3" numberOfLines={1} style={styles.gigName}>
            {item.gig.nombre}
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

        <CustomText variant="body" color="textSecondary" numberOfLines={1}>
          {obtenerContraparte(item)}
        </CustomText>

        {ultimoMensaje ? (
          <CustomText
            variant="caption"
            color="textTertiary"
            numberOfLines={1}
            style={styles.lastMessage}
          >
            {ultimoMensaje.usuario.nombre}: {ultimoMensaje.mensaje}
          </CustomText>
        ) : (
          <CustomText variant="caption" color="textTertiary" style={styles.lastMessage}>
            Sin mensajes aún
          </CustomText>
        )}
      </Pressable>
    );
  }

  return (
    <ScreenWrapper>
      <CustomText variant="h2" style={styles.pageTitle}>
        Mensajes
      </CustomText>

      <FlatList
        data={ordenados}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={fetchPedidos}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyState}>
              <CustomText variant="body" color="textSecondary">
                No tenés pedidos con mensajes.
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
  cardPressed: {
    opacity: 0.8,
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
  lastMessage: {
    marginTop: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
});
