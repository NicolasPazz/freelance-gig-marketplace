import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Paquete {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  diasEntrega: number;
}

interface Opinion {
  id: string;
  cliente: { id: string; nombre: string; apellido: string };
  detalle: string;
  puntuacion: number;
  fecha: string;
}

interface GigDetalle {
  id: string;
  nombre: string;
  descripcion: string;
  puntaje: number;
  categoria: { id: string; nombre: string };
  paquetes: Paquete[];
  vendedor: { id: string; nombre: string; apellido: string };
  opiniones: Opinion[];
}

export default function GigDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useAuth();
  const [gig, setGig] = useState<GigDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPaqueteId, setSelectedPaqueteId] = useState<string | null>(
    null
  );
  const [requerimientos, setRequerimientos] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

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

  useEffect(() => {
    if (toast?.variant === 'success') {
      const timer = setTimeout(() => router.push('/(tabs)/mis-pedidos'), 2000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  async function handleRealizarPedido() {
    if (!selectedPaqueteId) {
      setToast({
        message: 'Seleccioná un paquete para continuar.',
        variant: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteId: usuario.id,
          gigId: id,
          paqueteId: selectedPaqueteId,
          requerimientos: requerimientos.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Error ${response.status}`);
      }

      setToast({ message: 'Pedido realizado', variant: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setToast({ message, variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  }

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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Button
          title="← Volver"
          variant="outline"
          onPress={() => router.back()}
          style={styles.backButton}
        />

        <CustomText variant="h1" style={styles.title}>
          {gig.nombre}
        </CustomText>

        <View style={styles.metaRow}>
          <View style={styles.categoriaBadge}>
            <CustomText variant="caption" color="primary">
              {gig.categoria.nombre}
            </CustomText>
          </View>
          {gig.puntaje > 0 && (
            <CustomText variant="caption" color="textSecondary">
              ⭐ {gig.puntaje.toFixed(1)}
            </CustomText>
          )}
        </View>

        <CustomText variant="body" color="textSecondary" style={styles.desc}>
          {gig.descripcion}
        </CustomText>

        <CustomText variant="body" color="textSecondary">
          Vendido por {gig.vendedor.nombre} {gig.vendedor.apellido}
        </CustomText>

        <CustomText variant="h2" style={styles.sectionTitle}>
          Elegí un paquete
        </CustomText>

        {gig.paquetes.map((paquete) => {
          const seleccionado = selectedPaqueteId === paquete.id;
          return (
            <Pressable
              key={paquete.id}
              onPress={() => setSelectedPaqueteId(paquete.id)}
              style={[
                styles.paqueteCard,
                seleccionado && styles.paqueteCardSelected,
              ]}
            >
              <View style={styles.paqueteHeader}>
                <View style={styles.paqueteInfo}>
                  <CustomText variant="h3">{paquete.nombre}</CustomText>
                  {seleccionado && (
                    <View style={styles.selectedBadge}>
                      <CustomText variant="small" color="white">
                        Seleccionado
                      </CustomText>
                    </View>
                  )}
                </View>
                <CustomText variant="h2" color="primary">
                  ${paquete.precio}
                </CustomText>
              </View>

              {paquete.descripcion ? (
                <CustomText variant="body" color="textSecondary">
                  {paquete.descripcion}
                </CustomText>
              ) : null}

              <CustomText variant="caption" color="textSecondary">
                Entrega en {paquete.diasEntrega}{' '}
                {paquete.diasEntrega === 1 ? 'día' : 'días'}
              </CustomText>
            </Pressable>
          );
        })}

        <CustomText variant="h2" style={styles.sectionTitle}>
          Opiniones ({gig.opiniones.length})
        </CustomText>

        {gig.opiniones.length === 0 ? (
          <CustomText variant="body" color="textSecondary">
            Aún no hay opiniones.
          </CustomText>
        ) : (
          gig.opiniones.map((op) => (
            <View key={op.id} style={styles.opinionCard}>
              <View style={styles.opinionHeader}>
                <CustomText variant="bodyBold">
                  {op.cliente.nombre} {op.cliente.apellido}
                </CustomText>
                <CustomText variant="caption" color="warning">
                  {'★'.repeat(op.puntuacion)}
                  {'☆'.repeat(5 - op.puntuacion)} {op.puntuacion.toFixed(1)}
                </CustomText>
              </View>
              <CustomText variant="body" color="textSecondary">
                {op.detalle}
              </CustomText>
              <CustomText variant="small" color="textTertiary">
                {new Date(op.fecha).toLocaleDateString()}
              </CustomText>
            </View>
          ))
        )}

        <CustomText variant="h2" style={styles.sectionTitle}>
          Requerimientos
        </CustomText>

        <Input
          placeholder="Contame los detalles de lo que necesitas..."
          value={requerimientos}
          onChangeText={setRequerimientos}
          multiline
          numberOfLines={4}
          style={styles.textArea}
        />

        <Button
          title="Realizar Pedido"
          isLoading={isSubmitting}
          onPress={handleRealizarPedido}
          style={styles.submitButton}
        />
      </ScrollView>

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onHide={() => setToast(null)}
      />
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
  sectionTitle: {
    marginTop: spacing.sm,
  },
  paqueteCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  paqueteCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#F5F0FF',
  },
  paqueteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paqueteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  selectedBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  opinionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  opinionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: spacing.md,
  },
});
