import { useState, useRef, useCallback } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Input } from '@/components/ui/Input';
import { colors, spacing, borderRadius } from '@/theme';
import { API_BASE_URL } from '@/api/config';

interface Gig {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: { id: string; nombre: string };
  paquetes: { precio: number; diasEntrega: number }[];
  puntaje: number;
  fechaPublicacion: string;
}

interface CategoriaChip {
  id: string;
  nombre: string;
}

const ORDENAR_OPCIONES: { label: string; value: string }[] = [
  { label: 'Menor Precio', value: 'precio_asc' },
  { label: 'Mayor Precio', value: 'precio_desc' },
  { label: 'Mejor Puntaje', value: 'puntaje_desc' },
  { label: 'Más Recientes', value: 'fecha_desc' },
];

const CATEGORIAS: CategoriaChip[] = [
  { id: 'cat-1', nombre: 'Diseño Gráfico' },
  { id: 'cat-2', nombre: 'Programación' },
  { id: 'cat-3', nombre: 'Marketing Digital' },
  { id: 'cat-4', nombre: 'Redacción' },
  { id: 'cat-5', nombre: 'Video & Animación' },
];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [ordenarPor, setOrdenarPor] = useState<string | null>(null);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetchIdRef = useRef(0);

  async function doFetch(query: string, categoria: string | null, ordenar: string | null) {
    setIsLoading(true);
    const currentFetch = ++fetchIdRef.current;
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('query', query.trim());
      if (categoria) params.set('categoria', categoria);
      if (ordenar) params.set('ordenar', ordenar);

      const queryString = params.toString();
      const url = `${API_BASE_URL}/api/gigs${queryString ? '?' + queryString : ''}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Error al obtener Gigs');
      const data: Gig[] = await response.json();
      if (currentFetch === fetchIdRef.current) setGigs(data);
    } catch {
      if (currentFetch === fetchIdRef.current) setGigs([]);
    } finally {
      if (currentFetch === fetchIdRef.current) setIsLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      doFetch(searchQuery, selectedCategory, ordenarPor);
    }, [searchQuery, selectedCategory, ordenarPor])
  );

  function handleSearchChange(text: string) {
    setSearchQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doFetch(text, selectedCategory, ordenarPor);
    }, 400);
  }

  function toggleCategoria(id: string) {
    const next = selectedCategory === id ? null : id;
    setSelectedCategory(next);
    doFetch(searchQuery, next, ordenarPor);
  }

  function toggleOrdenar(value: string) {
    const next = ordenarPor === value ? null : value;
    setOrdenarPor(next);
    doFetch(searchQuery, selectedCategory, next);
  }

  function precioMinimo(paquetes: { precio: number }[]): number {
    return Math.min(...paquetes.map((p) => p.precio));
  }

  const categoriasConGigs = new Set(gigs.map((g) => g.categoria.id));
  const categoriasVisibles = CATEGORIAS.filter((cat) =>
    categoriasConGigs.has(cat.id)
  );

  function renderGig({ item }: { item: Gig }) {
    return (
      <Pressable
        onPress={() => {
          router.push({ pathname: '/gig/[id]', params: { id: item.id } });
        }}
        style={({ pressed }) => [
          styles.gigCard,
          pressed && styles.gigCardPressed,
        ]}
      >
        <CustomText variant="h3" numberOfLines={1}>
          {item.nombre}
        </CustomText>

        <CustomText
          variant="body"
          color="textSecondary"
          numberOfLines={2}
          style={styles.gigDesc}
        >
          {item.descripcion}
        </CustomText>

        <View style={styles.gigFooter}>
          <View style={styles.categoriaBadge}>
            <CustomText variant="caption" color="primary">
              {item.categoria.nombre}
            </CustomText>
          </View>

          <CustomText variant="bodyBold" color="primary">
            Desde ${precioMinimo(item.paquetes)}
          </CustomText>
        </View>

        <View style={styles.gigMeta}>
          <CustomText variant="caption" color="textSecondary">
            {item.puntaje > 0
              ? `\u2B50 ${item.puntaje.toFixed(1)}`
              : 'Sin calificaciones'}
          </CustomText>
        </View>
      </Pressable>
    );
  }

  function renderFiltros() {
    return (
      <>
        {categoriasVisibles.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContainer}
          >
            {categoriasVisibles.map((cat) => {
              const seleccionada = selectedCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => toggleCategoria(cat.id)}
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
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {ORDENAR_OPCIONES.map((op) => {
            const seleccionada = ordenarPor === op.value;
            return (
              <Pressable
                key={op.value}
                onPress={() => toggleOrdenar(op.value)}
                style={[
                  styles.chip,
                  seleccionada ? styles.chipSelected : styles.chipInactive,
                ]}
              >
                <CustomText
                  variant="caption"
                  color={seleccionada ? 'white' : 'textSecondary'}
                >
                  {op.label}
                </CustomText>
              </Pressable>
            );
          })}
        </ScrollView>
      </>
    );
  }

  function renderEmpty() {
    if (isLoading) return null;
    return (
      <View style={styles.emptyState}>
        <CustomText
          variant="h3"
          color="textSecondary"
          style={styles.emptyTitle}
        >
          No hay Gigs disponibles
        </CustomText>
        <CustomText variant="body" color="textSecondary">
          {searchQuery || selectedCategory
            ? 'Intenta con otros términos de búsqueda o categoría.'
            : 'Aún no se han publicado Gigs.'}
        </CustomText>
      </View>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.searchSection}>
        <CustomText variant="h2" style={styles.title}>
          Explorar Gigs
        </CustomText>

        <Input
          placeholder="Buscar por nombre o descripción..."
          value={searchQuery}
          onChangeText={handleSearchChange}
        />
      </View>

      <FlatList
        data={gigs}
        keyExtractor={(item) => item.id}
        renderItem={renderGig}
        ListHeaderComponent={renderFiltros}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={() => doFetch(searchQuery, selectedCategory, ordenarPor)}
        refreshing={isLoading}
        keyboardShouldPersistTaps="handled"
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: spacing.xxl,
  },
  searchSection: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    marginTop: spacing.sm,
  },
  chipsContainer: {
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
  gigCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  gigCardPressed: {
    opacity: 0.8,
  },
  gigDesc: {
    marginBottom: spacing.xs,
  },
  gigFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoriaBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  gigMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    textAlign: 'center',
  },
});
