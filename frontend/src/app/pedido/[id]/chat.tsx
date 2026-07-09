import {
  cambiarEstado,
  enviarMensaje,
  evaluarPedido,
  listarPedidosCliente,
  listarPedidosVendedor,
} from '@/api/pedido';
import { Button } from '@/components/ui/Button';
import { CustomText } from '@/components/ui/CustomText';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Toast } from '@/components/ui/Toast';
import { MAP_ESTADO, MAP_ESTADO_COLOR } from '@/constants/estados';
import {
  CHAT_MAX_LENGTH,
  PUNTUACION_MAX,
  PUNTUACION_MIN,
} from '@/constants/pedido';
import { useAuth } from '@/context/AuthContext';
import { borderRadius, colors, spacing } from '@/theme';
import { EstadoPedido, type Mensaje, type Pedido } from '@/types';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useAuth();
  const [pedido, setPedido] = useState<Pedido | null | undefined>(undefined);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [accionando, setAccionando] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const [modalEvaluar, setModalEvaluar] = useState(false);
  const [puntuacion, setPuntuacion] = useState(0);
  const [detalle, setDetalle] = useState('');
  const [enviandoEval, setEnviandoEval] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await listarPedidosCliente(usuario.id);
        const encontrado = data.find((p) => p.id === id);
        if (encontrado) {
          setPedido(encontrado);
        } else {
          const vendedorData = await listarPedidosVendedor(usuario.id);
          setPedido(vendedorData.find((p) => p.id === id) ?? null);
        }
      } catch {
        setPedido(null);
        setToast({
          message: 'No se pudo cargar el pedido.',
          variant: 'error',
        });
      }
    })();
  }, [id, usuario.id]);

  const esCliente = pedido?.cliente.id === usuario.id;
  const esFreelancer = pedido?.gig.vendedor.id === usuario.id;
  const contraparte = esCliente
    ? `${pedido?.gig.vendedor.nombre} ${pedido?.gig.vendedor.apellido}`
    : `${pedido?.cliente.nombre} ${pedido?.cliente.apellido}`;

  async function handleEnviar() {
    if (!texto.trim() || !pedido) return;
    setEnviando(true);
    try {
      const actualizado = await enviarMensaje(
        pedido.id,
        usuario.id,
        texto.trim()
      );
      setPedido(actualizado);
      setTexto('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setToast({ message, variant: 'error' });
    } finally {
      setEnviando(false);
    }
  }

  async function handleCambiarEstado(nuevoEstado: string) {
    if (!pedido) return;
    setAccionando(nuevoEstado);
    try {
      const actualizado = await cambiarEstado(
        pedido.id,
        nuevoEstado as unknown as EstadoPedido,
        usuario.id
      );
      setPedido(actualizado);
      setToast({
        message: `Pedido ${MAP_ESTADO[nuevoEstado] || nuevoEstado}`,
        variant: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setToast({ message, variant: 'error' });
    } finally {
      setAccionando(null);
    }
  }

  function handleCancelar() {
    Alert.alert(
      'Cancelar pedido',
      '¿Estás seguro de que deseas cancelar este pedido?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () => handleCambiarEstado('CANCELADO'),
        },
      ]
    );
  }

  function handleRechazar() {
    Alert.alert(
      'Rechazar pedido',
      '¿Estás seguro de que deseas rechazar este pedido?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, rechazar',
          style: 'destructive',
          onPress: () => handleCambiarEstado('CANCELADO'),
        },
      ]
    );
  }

  function handleAbrirEvaluar() {
    setPuntuacion(0);
    setDetalle('');
    setModalEvaluar(true);
  }

  function handleEnviarEvaluacion() {
    if (
      !pedido ||
      puntuacion < PUNTUACION_MIN ||
      puntuacion > PUNTUACION_MAX ||
      !detalle.trim()
    )
      return;

    Alert.alert(
      'Enviar evaluación',
      'Al enviarla, el pedido quedará cerrado para nuevas solicitudes de revisión.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar',
          onPress: () => {
            void confirmarEnvioEvaluacion();
          },
        },
      ]
    );
  }

  async function confirmarEnvioEvaluacion() {
    if (!pedido) return;

    setEnviandoEval(true);
    try {
      const actualizado = await evaluarPedido(
        pedido.id,
        usuario.id,
        puntuacion,
        detalle.trim()
      );
      setPedido(actualizado);
      setModalEvaluar(false);
      setToast({
        message: 'Evaluación enviada. Ya no se puede solicitar revisión.',
        variant: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setToast({ message, variant: 'error' });
    } finally {
      setEnviandoEval(false);
    }
  }

  function renderAcciones() {
    if (!pedido) return null;
    const est = pedido._estado;

    if (esFreelancer) {
      if (est === 'PENDIENTE') {
        return (
          <View style={styles.accionesRow}>
            <Button
              title="Confirmar"
              onPress={() => handleCambiarEstado('CONFIRMADO')}
              isLoading={accionando === 'CONFIRMADO'}
              style={styles.accionBoton}
            />
            <Button
              title="Rechazar"
              variant="outline"
              onPress={handleRechazar}
              isLoading={accionando === 'CANCELADO'}
              style={[styles.accionBoton, styles.botonCancelar]}
            />
          </View>
        );
      }
      if (est === 'CONFIRMADO') {
        return (
          <View style={styles.accionesRow}>
            <Button
              title="Entregar"
              onPress={() => handleCambiarEstado('ENTREGADO')}
              isLoading={accionando === 'ENTREGADO'}
              style={styles.accionBoton}
            />
            <Button
              title="Cancelar"
              variant="outline"
              onPress={handleCancelar}
              isLoading={accionando === 'CANCELADO'}
              style={[styles.accionBoton, styles.botonCancelar]}
            />
          </View>
        );
      }
      if (est === 'EN_REVISION') {
        return (
          <View style={styles.accionesRow}>
            <Button
              title="Entregar"
              onPress={() => handleCambiarEstado('ENTREGADO')}
              isLoading={accionando === 'ENTREGADO'}
              style={styles.accionBoton}
            />
          </View>
        );
      }
      return null;
    }

    if (esCliente) {
      if (est === 'PENDIENTE' || est === 'CONFIRMADO') {
        return (
          <View style={styles.accionesRow}>
            <Button
              title="Cancelar"
              variant="outline"
              onPress={handleCancelar}
              isLoading={accionando === 'CANCELADO'}
              style={[styles.accionBoton, styles.botonCancelar]}
            />
          </View>
        );
      }
      if (est === 'ENTREGADO') {
        return (
          <View style={styles.accionesRow}>
            {!pedido.opinion && (
              <Button
                title="Solicitar Revisión"
                variant="outline"
                onPress={() => handleCambiarEstado('EN_REVISION')}
                isLoading={accionando === 'EN_REVISION'}
                style={styles.accionBoton}
              />
            )}
            {!pedido.opinion && (
              <Button
                title="Evaluar"
                onPress={handleAbrirEvaluar}
                style={styles.accionBoton}
              />
            )}
          </View>
        );
      }
      return null;
    }

    return null;
  }

  function renderMensaje({ item }: { item: Mensaje }) {
    const esMio = item.usuario.id === usuario.id;
    return (
      <View
        style={[
          styles.burbujaContainer,
          esMio ? styles.burbujaMia : styles.burbujaOtro,
        ]}
      >
        <View
          style={[
            styles.burbuja,
            esMio ? styles.burbujaMiaInner : styles.burbujaOtroInner,
          ]}
        >
          {!esMio && (
            <CustomText
              variant="small"
              color="textTertiary"
              style={styles.remitente}
            >
              {item.usuario.nombre}
            </CustomText>
          )}
          <CustomText variant="body" color={esMio ? 'white' : 'text'}>
            {item.mensaje}
          </CustomText>
        </View>
      </View>
    );
  }

  function renderHeader() {
    if (!pedido) return null;
    return (
      <View style={styles.header}>
        <Button
          title="← Volver"
          variant="outline"
          onPress={() => router.back()}
          style={styles.backButton}
        />

        <CustomText variant="h3" numberOfLines={1} style={styles.gigNombre}>
          {pedido.gig.nombre}
        </CustomText>

        <CustomText variant="body" color="textSecondary">
          {contraparte} · {pedido.paquete.nombre} — ${pedido.total}
        </CustomText>

        <View style={styles.headerEstado}>
          <View
            style={[
              styles.estadoBadge,
              {
                backgroundColor:
                  colors[MAP_ESTADO_COLOR[pedido._estado] || 'secondary'] +
                  '20',
              },
            ]}
          >
            <CustomText
              variant="caption"
              color={MAP_ESTADO_COLOR[pedido._estado] || 'textSecondary'}
            >
              {MAP_ESTADO[pedido._estado] || pedido._estado}
            </CustomText>
          </View>

          {pedido.opinion && (
            <CustomText variant="caption" color="success">
              ⭐ {pedido.opinion.puntuacion} · Evaluado
            </CustomText>
          )}
        </View>

        {pedido.requerimientos ? (
          <View style={styles.requerimientosBox}>
            <CustomText
              variant="small"
              color="textTertiary"
              style={styles.reqLabel}
            >
              Requerimientos
            </CustomText>
            <CustomText variant="caption" color="textSecondary">
              {pedido.requerimientos}
            </CustomText>
          </View>
        ) : null}

        {renderAcciones()}

        {pedido.mensajes.length > 0 ? (
          <CustomText
            variant="small"
            color="textTertiary"
            style={styles.chatLabel}
          >
            Chat
          </CustomText>
        ) : null}
      </View>
    );
  }

  if (pedido === undefined) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <CustomText variant="body">Cargando...</CustomText>
        </View>
      </ScreenWrapper>
    );
  }

  if (!pedido) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <CustomText variant="h3" color="textSecondary">
            Pedido no encontrado
          </CustomText>
          <Button
            title="Volver"
            variant="outline"
            onPress={() => router.back()}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={pedido.mensajes}
          keyExtractor={(item) => item.id}
          renderItem={renderMensaje}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Escribí un mensaje..."
            placeholderTextColor={colors.textTertiary}
            value={texto}
            onChangeText={setTexto}
            multiline
            maxLength={CHAT_MAX_LENGTH}
          />
          <Pressable
            onPress={handleEnviar}
            disabled={!texto.trim() || enviando}
            style={({ pressed }) => [
              styles.sendButton,
              (!texto.trim() || enviando) && styles.sendButtonDisabled,
              pressed && texto.trim() && styles.sendButtonPressed,
            ]}
          >
            <CustomText variant="bodyBold" color="white">
              {enviando ? '...' : 'Enviar'}
            </CustomText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={modalEvaluar}
        transparent
        animationType="fade"
        onRequestClose={() => setModalEvaluar(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <CustomText variant="h2" style={styles.modalTitle}>
              Evaluar Trabajo
            </CustomText>

            <CustomText
              variant="body"
              color="textSecondary"
              style={styles.modalLabel}
            >
              Puntuación
            </CustomText>
            <View style={styles.estrellasRow}>
              {Array.from({ length: PUNTUACION_MAX }, (_, i) => i + 1).map(
                (n) => (
                  <Pressable
                    key={n}
                    onPress={() => setPuntuacion(n)}
                    style={styles.estrellaBoton}
                  >
                    <CustomText
                      variant="h1"
                      color={n <= puntuacion ? 'warning' : 'textTertiary'}
                    >
                      ★
                    </CustomText>
                  </Pressable>
                )
              )}
            </View>

            <CustomText
              variant="body"
              color="textSecondary"
              style={styles.modalLabel}
            >
              Comentario
            </CustomText>
            <TextInput
              style={styles.modalInput}
              placeholder="Contá tu experiencia..."
              placeholderTextColor={colors.textTertiary}
              value={detalle}
              onChangeText={setDetalle}
              multiline
              numberOfLines={4}
            />

            <CustomText
              variant="caption"
              color="warning"
              style={styles.warningEvaluacion}
            >
              Al enviar esta evaluación, el pedido quedará sin opción de
              revisión.
            </CustomText>

            <View style={styles.modalBotones}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => setModalEvaluar(false)}
                style={styles.modalBoton}
              />
              <Button
                title="Enviar Reseña"
                onPress={handleEnviarEvaluacion}
                isLoading={enviandoEval}
                disabled={puntuacion < 1 || !detalle.trim()}
                style={styles.modalBoton}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onHide={() => setToast(null)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.sm,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  gigNombre: {
    marginTop: spacing.xs,
  },
  headerEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    marginTop: spacing.xs,
  },
  reqLabel: {
    marginBottom: 2,
  },
  accionesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  accionBoton: {
    flex: 1,
  },
  botonCancelar: {
    borderColor: colors.error,
  },
  chatLabel: {
    marginTop: spacing.md,
    fontWeight: '600',
  },
  burbujaContainer: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  burbujaMia: {
    justifyContent: 'flex-end',
  },
  burbujaOtro: {
    justifyContent: 'flex-start',
  },
  burbuja: {
    maxWidth: '80%',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  burbujaMiaInner: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  burbujaOtroInner: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
  },
  remitente: {
    marginBottom: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
  },
  sendButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonPressed: {
    backgroundColor: colors.primaryDark,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
    gap: spacing.md,
  },
  modalTitle: {
    textAlign: 'center',
  },
  modalLabel: {
    marginTop: spacing.xs,
  },
  estrellasRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  estrellaBoton: {
    padding: spacing.xs,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  warningEvaluacion: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  modalBotones: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  modalBoton: {
    flex: 1,
  },
});
