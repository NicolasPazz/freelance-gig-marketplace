import { useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface PaqueteForm {
  nombre: string;
  descripcion: string;
  precio: string;
  diasEntrega: string;
}

interface PaqueteErrores {
  nombre?: string;
  precio?: string;
  diasEntrega?: string;
}

interface ErroresForm {
  nombre?: string;
  descripcion?: string;
  paquetes: PaqueteErrores[];
}

interface CategoriaOption {
  id: string;
  nombre: string;
}

const CATEGORIAS: CategoriaOption[] = [
  { id: 'cat-1', nombre: 'Diseño Gráfico' },
  { id: 'cat-2', nombre: 'Programación' },
  { id: 'cat-3', nombre: 'Marketing Digital' },
  { id: 'cat-4', nombre: 'Redacción' },
  { id: 'cat-5', nombre: 'Video & Animación' },
];

function validarNombre(v: string): string | undefined {
  if (!v.trim()) return 'El título es obligatorio';
  if (v.trim().length < 3) return 'Mínimo 3 caracteres';
  return undefined;
}

function validarDescripcion(v: string): string | undefined {
  if (!v.trim()) return 'La descripción es obligatoria';
  if (v.trim().length < 10) return 'Mínimo 10 caracteres';
  return undefined;
}

function validarPaqueteNombre(v: string): string | undefined {
  if (!v.trim()) return 'El nombre es obligatorio';
  return undefined;
}

function validarPaquetePrecio(v: string): string | undefined {
  if (!v) return 'El precio es obligatorio';
  const n = Number(v);
  if (Number.isNaN(n) || n <= 0) return 'Debe ser mayor a 0';
  return undefined;
}

function validarPaqueteDias(v: string): string | undefined {
  if (!v) return 'Los días son obligatorios';
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) return 'Debe ser un entero > 0';
  return undefined;
}

function soloNumeros(v: string): string {
  return v.replace(/[^0-9]/g, '');
}

function soloDecimal(v: string): string {
  const cleaned = v.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('');
  return cleaned;
}

function inicializarErrores(cantidad: number): ErroresForm {
  return { paquetes: Array.from({ length: cantidad }, () => ({})) };
}

export default function CrearGigScreen() {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [idCategoria, setIdCategoria] = useState('cat-1');
  const [paquetes, setPaquetes] = useState<PaqueteForm[]>([
    { nombre: '', descripcion: '', precio: '', diasEntrega: '' },
  ]);
  const [errores, setErrores] = useState<ErroresForm>(() =>
    inicializarErrores(1)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  function handleNombreChange(v: string) {
    setNombre(v);
    setErrores((prev) => ({ ...prev, nombre: validarNombre(v) }));
  }

  function handleDescripcionChange(v: string) {
    setDescripcion(v);
    setErrores((prev) => ({ ...prev, descripcion: validarDescripcion(v) }));
  }

  function actualizarPaquete(
    index: number,
    campo: keyof PaqueteForm,
    valor: string
  ) {
    const nuevos = paquetes.map((p, i) =>
      i === index ? { ...p, [campo]: valor } : p
    );
    setPaquetes(nuevos);

    const nuevoError = { ...errores.paquetes[index] };
    if (campo === 'nombre') nuevoError.nombre = validarPaqueteNombre(valor);
    if (campo === 'precio') nuevoError.precio = validarPaquetePrecio(valor);
    if (campo === 'diasEntrega')
      nuevoError.diasEntrega = validarPaqueteDias(valor);

    const nuevosErrores = [...errores.paquetes];
    nuevosErrores[index] = nuevoError;
    setErrores((prev) => ({ ...prev, paquetes: nuevosErrores }));
  }

  function handlePrecioChange(index: number, v: string) {
    actualizarPaquete(index, 'precio', soloDecimal(v));
  }

  function handleDiasChange(index: number, v: string) {
    actualizarPaquete(index, 'diasEntrega', soloNumeros(v));
  }

  function agregarPaquete() {
    setPaquetes([
      ...paquetes,
      { nombre: '', descripcion: '', precio: '', diasEntrega: '' },
    ]);
    setErrores((prev) => ({
      ...prev,
      paquetes: [...prev.paquetes, {}],
    }));
  }

  function eliminarPaquete(index: number) {
    setPaquetes(paquetes.filter((_, i) => i !== index));
    setErrores((prev) => ({
      ...prev,
      paquetes: prev.paquetes.filter((_, i) => i !== index),
    }));
  }

  function hayErrores(): boolean {
    const e = errores;
    if (e.nombre || e.descripcion) return true;
    if (e.paquetes.some((p) => p.nombre || p.precio || p.diasEntrega))
      return true;
    return false;
  }

  function hayCamposVacios(): boolean {
    if (!nombre.trim() || !descripcion.trim()) return true;
    if (paquetes.length === 0) return true;
    return paquetes.some(
      (p) => !p.nombre.trim() || !p.precio || !p.diasEntrega
    );
  }

  async function handleSubmit() {
    if (hayErrores() || hayCamposVacios()) return;

    setIsLoading(true);
    try {
      const body = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        idCategoria,
        idVendedor: 'user-1',
        paquetes: paquetes.map((p) => ({
          nombre: p.nombre.trim(),
          descripcion: p.descripcion.trim(),
          precio: Number(p.precio),
          diasEntrega: Number(p.diasEntrega),
        })),
      };

      const response = await fetch(`${API_BASE_URL}/api/gigs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Error ${response.status}`);
      }

      setToast({ message: '¡Gig publicado!', variant: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      Alert.alert('Error al publicar', message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ScreenWrapper>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <CustomText variant="h2" style={styles.title}>
          Crear Nuevo Gig
        </CustomText>

        <Input
          label="Título del Gig"
          placeholder="Ej: Diseño de Logo Profesional"
          value={nombre}
          onChangeText={handleNombreChange}
          error={errores.nombre}
        />

        <CustomText
          variant="caption"
          color="textSecondary"
          style={styles.categoriaLabel}
        >
          Categoría
        </CustomText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriasContainer}
        >
          {CATEGORIAS.map((cat) => {
            const seleccionada = idCategoria === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setIdCategoria(cat.id)}
                style={[
                  styles.chip,
                  seleccionada ? styles.chipSelected : styles.chipInactive,
                ]}
              >
                <CustomText
                  variant="caption"
                  color={seleccionada ? 'white' : 'textSecondary'}
                >
                  {cat.nombre}
                </CustomText>
              </Pressable>
            );
          })}
        </ScrollView>

        <Input
          label="Descripción"
          placeholder="Describe tu servicio en detalle..."
          value={descripcion}
          onChangeText={handleDescripcionChange}
          multiline
          numberOfLines={4}
          style={styles.textArea}
          error={errores.descripcion}
        />

        <View style={styles.paquetesSection}>
          <CustomText variant="h3" style={styles.sectionTitle}>
            Paquetes
          </CustomText>

          {paquetes.map((paquete, index) => (
            <View key={index} style={styles.paqueteCard}>
              <View style={styles.paqueteHeader}>
                <CustomText variant="bodyBold">Paquete {index + 1}</CustomText>
                {paquetes.length > 1 && (
                  <Pressable onPress={() => eliminarPaquete(index)} hitSlop={8}>
                    <CustomText color="error" variant="caption">
                      Eliminar
                    </CustomText>
                  </Pressable>
                )}
              </View>

              <Input
                label="Nombre del paquete"
                placeholder="Ej: Básico, Estándar, Premium"
                value={paquete.nombre}
                onChangeText={(v) => actualizarPaquete(index, 'nombre', v)}
                error={errores.paquetes[index]?.nombre}
              />

              <Input
                label="Descripción"
                placeholder="Qué incluye este paquete"
                value={paquete.descripcion}
                onChangeText={(v) =>
                  actualizarPaquete(index, 'descripcion', v)
                }
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Input
                    label="Precio ($)"
                    placeholder="5000"
                    value={paquete.precio}
                    onChangeText={(v) => handlePrecioChange(index, v)}
                    keyboardType="decimal-pad"
                    error={errores.paquetes[index]?.precio}
                  />
                </View>
                <View style={styles.halfField}>
                  <Input
                    label="Días de entrega"
                    placeholder="3"
                    value={paquete.diasEntrega}
                    onChangeText={(v) => handleDiasChange(index, v)}
                    keyboardType="number-pad"
                    error={errores.paquetes[index]?.diasEntrega}
                  />
                </View>
              </View>
            </View>
          ))}

          <Button
            title="+ Agregar Paquete"
            variant="outline"
            onPress={agregarPaquete}
            style={styles.addButton}
          />
        </View>

        <Button
          title="Publicar Gig"
          isLoading={isLoading}
          onPress={handleSubmit}
          disabled={hayErrores() || hayCamposVacios()}
          style={styles.submitButton}
        />
      </ScrollView>

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onHide={() => {
          setToast(null);
          if (toast?.variant === 'success') router.back();
        }}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  title: {
    marginBottom: spacing.xs,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoriaLabel: {
    marginBottom: -spacing.sm,
  },
  categoriasContainer: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  paquetesSection: {
    gap: spacing.md,
  },
  sectionTitle: {
    marginTop: spacing.sm,
  },
  paqueteCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paqueteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfField: {
    flex: 1,
  },
  addButton: {
    marginTop: spacing.xs,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});
