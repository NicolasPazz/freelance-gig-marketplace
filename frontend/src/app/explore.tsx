import { useState, useEffect, useRef } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
} from 'react-native';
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
}

interface CategoriaChip {
  id: string;
  nombre: string;
}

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
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  async function doFetch(query: string, categoria: string | null) {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('query', query.trim());
      if (categoria) params.set('categoria', categoria);

      const queryString = params.toString();
      const url = `${API_BASE_URL}/api/gigs${queryString ? '?' + queryString : ''}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Error al obtener Gigs');
      const data: Gig[] = await response.json();
      setGigs(data);
    } catch {
      setGigs([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      doFetch('', null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doFetch(searchQuery, selectedCategory);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, selectedCategory]);

  function toggleCategoria(id: string) {
    setSelectedCategory((prev) => (prev === id ? null : id));
  }

  function precioMinimo(paquetes: { precio: number }[]): number {
    return Math.min(...paquetes.map((p) => p.precio));
  }

  function renderGig({ item }: { item: Gig }) {
    return (
      <View style={styles.gigCard}>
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
      </View>
    );
  }

  function renderListHeader() {
    return (
      <View style={styles.headerContainer}>
        <CustomText variant="h2" style={styles.title}>
          Explorar Gigs
        </CustomText>

        <Input
          placeholder="Buscar por nombre o descripción..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriasContainer}
        >
          {CATEGORIAS.map((cat) => {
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
      </View>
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
      <FlatList
        data={gigs}
        keyExtractor={(item) => item.id}
        renderItem={renderGig}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={() => doFetch(searchQuery, selectedCategory)}
        refreshing={isLoading}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: spacing.xxl,
  },
  headerContainer: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    marginTop: spacing.sm,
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
  gigCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    textAlign: 'center',
  },
});
