import { useState, useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import type { ColorKey } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Mensaje {
  id: string;
  usuario: { id: string; nombre: string; apellido: string };
  mensaje: string;
  enviado: string;
}

interface Pedido {
  id: string;
  _estado: string;
  total: number;
  fechaCreacion: string;
  mensajes: Mensaje[];
  gig: {
    id: string;
    nombre: string;
    vendedor: { id: string; nombre: string; apellido: string };
  };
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

export default function MensajesScreen() {
  const { usuario, esCliente } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPedidos = useCallback(async () => {
    setIsLoading(true);
    try {
      const endpoint = esCliente
        ? `${API_BASE_URL}/api/pedidos/cliente/${usuario.id}`
        : `${API_BASE_URL}/api/pedidos/vendedor/${usuario.id}`;
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error('Error');
      const data: Pedido[] = await response.json();
      setPedidos(data);
    } catch {
      setPedidos([]);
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
    const ultimoA =
      a.mensajes[a.mensajes.length - 1]?.enviado ?? a.fechaCreacion;
    const ultimoB =
      b.mensajes[b.mensajes.length - 1]?.enviado ?? b.fechaCreacion;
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
          <CustomText
            variant="caption"
            color="textTertiary"
            style={styles.lastMessage}
          >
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
