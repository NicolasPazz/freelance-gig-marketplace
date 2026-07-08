import { useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface PaqueteForm {
  nombre: string;
  descripcion: string;
  precio: string;
  diasEntrega: string;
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

export default function CrearGigScreen() {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [idCategoria, setIdCategoria] = useState('cat-1');
  const [paquetes, setPaquetes] = useState<PaqueteForm[]>([
    { nombre: '', descripcion: '', precio: '', diasEntrega: '' },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  function agregarPaquete() {
    setPaquetes([
      ...paquetes,
      { nombre: '', descripcion: '', precio: '', diasEntrega: '' },
    ]);
  }

  function eliminarPaquete(index: number) {
    setPaquetes(paquetes.filter((_, i) => i !== index));
  }

  function actualizarPaquete(
    index: number,
    campo: keyof PaqueteForm,
    valor: string
  ) {
    setPaquetes(
      paquetes.map((p, i) => (i === index ? { ...p, [campo]: valor } : p))
    );
  }

  function validar(): string | null {
    if (!nombre.trim()) return 'El título del Gig es obligatorio';
    if (!descripcion.trim()) return 'La descripción del Gig es obligatoria';
    if (paquetes.length === 0) return 'Debe haber al menos un paquete';

    for (let i = 0; i < paquetes.length; i++) {
      const p = paquetes[i];
      if (!p.nombre.trim()) return `El paquete ${i + 1} debe tener un nombre`;
      if (!p.precio || Number(p.precio) <= 0)
        return `El paquete ${i + 1} debe tener un precio válido mayor a 0`;
      if (!p.diasEntrega || Number(p.diasEntrega) <= 0)
        return `El paquete ${i + 1} debe tener días de entrega válidos`;
    }
    return null;
  }

  async function handleSubmit() {
    const error = validar();
    if (error) {
      Alert.alert('Error de validación', error);
      return;
    }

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

      Alert.alert('¡Gig publicado!', 'Tu Gig se ha creado correctamente.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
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
          onChangeText={setNombre}
        />

        <CustomText variant="caption" color="textSecondary" style={styles.categoriaLabel}>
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
          onChangeText={setDescripcion}
          multiline
          numberOfLines={4}
          style={styles.textArea}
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
              />

              <Input
                label="Descripción"
                placeholder="Qué incluye este paquete"
                value={paquete.descripcion}
                onChangeText={(v) => actualizarPaquete(index, 'descripcion', v)}
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Input
                    label="Precio ($)"
                    placeholder="5000"
                    value={paquete.precio}
                    onChangeText={(v) => actualizarPaquete(index, 'precio', v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.halfField}>
                  <Input
                    label="Días de entrega"
                    placeholder="3"
                    value={paquete.diasEntrega}
                    onChangeText={(v) =>
                      actualizarPaquete(index, 'diasEntrega', v)
                    }
                    keyboardType="numeric"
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
          style={styles.submitButton}
        />
      </ScrollView>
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
