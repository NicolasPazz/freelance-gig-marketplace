import { useState, useRef, useCallback } from 'react';
import { FlatList, ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { CustomText } from '@/components/ui/CustomText';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { colors, spacing, borderRadius } from '@/theme';
import { listarGigs } from '@/api/gig';
import { CATEGORIAS } from '@/constants/categorias';
import type { Gig } from '@/types';
import { SEARCH_DEBOUNCE_MS } from '@/constants/ui';
import { getApiErrorMessage } from '@/utils/api-error-handler';

const ORDENAR_OPCIONES: { label: string; value: string }[] = [
  { label: 'Menor Precio', value: 'precio_asc' },
  { label: 'Mayor Precio', value: 'precio_desc' },
  { label: 'Mejor Puntaje', value: 'puntaje_desc' },
  { label: 'Más Recientes', value: 'fecha_desc' },
];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [ordenarPor, setOrdenarPor] = useState<string | null>(null);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetchIdRef = useRef(0);

  async function doFetch(query: string, categoria: string | null, ordenar: string | null) {
    setIsLoading(true);
    const currentFetch = ++fetchIdRef.current;
    try {
      const data = await listarGigs({
        query: query.trim() || undefined,
        categoria: categoria ?? undefined,
        ordenar: ordenar ?? undefined,
      });
      if (currentFetch === fetchIdRef.current) setGigs(data);
    } catch (err) {
      if (currentFetch === fetchIdRef.current) {
        setGigs([]);
        setToast({ message: getApiErrorMessage(err), variant: 'error' });
      }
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
    }, SEARCH_DEBOUNCE_MS);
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

  const categoriasVisibles = CATEGORIAS;

  function renderGig({ item }: { item: Gig }) {
    return (
      <Pressable
        onPress={() => {
          router.push({ pathname: '/gig/[id]', params: { id: item.id } });
        }}
        style={({ pressed }) => [styles.gigCard, pressed && styles.gigCardPressed]}
      >
        <CustomText variant="h3" numberOfLines={1}>
          {item.nombre}
        </CustomText>

        <CustomText variant="body" color="textSecondary" numberOfLines={2} style={styles.gigDesc}>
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
            {item.puntaje > 0 ? `\u2B50 ${item.puntaje.toFixed(1)}` : 'Sin calificaciones'}
          </CustomText>
        </View>
      </Pressable>
    );
  }

  function renderFiltros() {
    return (
      <>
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
                style={[styles.chip, seleccionada ? styles.chipSelected : styles.chipInactive]}
              >
                <CustomText variant="caption" color={seleccionada ? 'white' : 'textSecondary'}>
                  {cat.nombre}
                </CustomText>
              </Pressable>
            );
          })}
        </ScrollView>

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
                style={[styles.chip, seleccionada ? styles.chipSelected : styles.chipInactive]}
              >
                <CustomText variant="caption" color={seleccionada ? 'white' : 'textSecondary'}>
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
        <CustomText variant="h3" color="textSecondary" style={styles.emptyTitle}>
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

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onHide={() => setToast(null)}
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
