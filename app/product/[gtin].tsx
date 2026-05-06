import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DS } from '@/constants/theme';
import { useCatalog } from '@/context/catalog';

export default function ProductDetailScreen() {
  const { gtin } = useLocalSearchParams<{ gtin: string }>();
  const { catalog, removeProduct } = useCatalog();
  const router = useRouter();

  const product = catalog.find((p) => p.gtin.toString() === gtin);

  if (!product) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Produto não encontrado</Text>
      </View>
    );
  }

  function handleRemove() {
    Alert.alert(
      'Remover produto',
      `Remover "${product!.description}" do catálogo?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            removeProduct(product!.gtin);
            router.back();
          },
        },
      ]
    );
  }

  const addedDate = new Date(product.addedAt).toLocaleDateString('pt-BR');

  return (
    <>
      <Stack.Screen options={{ title: product.brand.name }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          <Text style={styles.name}>{product.description}</Text>

          <View style={styles.brandRow}>
            <LinearGradient
              colors={DS.gradient.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.brandBadge}
            >
              <Text style={styles.brandText}>{product.brand.name}</Text>
            </LinearGradient>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Preços</Text>
          <View style={styles.pricesRow}>
            <PriceCard label="Médio" value={product.avg_price} highlight />
            <PriceCard label="Mínimo" value={product.min_price} />
            <PriceCard label="Máximo" value={product.max_price} />
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Detalhes</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>GTIN</Text>
            <Text style={styles.detailValue}>{product.gtin}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Adicionado em</Text>
            <Text style={styles.detailValue}>{addedDate}</Text>
          </View>

          <Pressable onPress={handleRemove} style={styles.removeButton}>
            <Text style={styles.removeButtonText}>Remover do catálogo</Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

function PriceCard({ label, value, highlight = false }: { label: string; value: number | null; highlight?: boolean }) {
  const formatted = value != null ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—';
  return (
    <View style={[priceStyles.card, highlight && priceStyles.highlight]}>
      <Text style={[priceStyles.label, highlight && priceStyles.labelHL]}>{label}</Text>
      <Text style={[priceStyles.value, highlight && priceStyles.valueHL]}>{formatted}</Text>
    </View>
  );
}

const priceStyles = StyleSheet.create({
  card: { flex: 1, alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: DS.radius.md, paddingVertical: 14, gap: 4 },
  highlight: { backgroundColor: '#E8FFF6', borderWidth: 1.5, borderColor: DS.colors.primary },
  label: { fontSize: 11, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  labelHL: { color: DS.colors.primary, fontFamily: DS.font.semiBold },
  value: { fontSize: 15, fontFamily: DS.font.bold, color: DS.colors.text },
  valueHL: { color: DS.colors.primary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: DS.colors.background },
  content: { paddingBottom: 48 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { fontFamily: DS.font.regular, color: DS.colors.textMuted },
  body: { padding: 24, gap: 12 },
  name: { fontSize: 22, fontFamily: DS.font.bold, color: DS.colors.text, lineHeight: 30 },
  brandRow: { flexDirection: 'row' },
  brandBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: DS.radius.pill },
  brandText: { color: '#fff', fontSize: 13, fontFamily: DS.font.semiBold },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 4 },
  sectionLabel: { fontSize: 13, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  pricesRow: { flexDirection: 'row', gap: 8 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  detailKey: { fontSize: 14, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  detailValue: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.text },
  removeButton: { marginTop: 16, borderWidth: 1.5, borderColor: '#EF4444', borderRadius: DS.radius.md, paddingVertical: 14, alignItems: 'center' },
  removeButtonText: { color: '#EF4444', fontSize: 15, fontFamily: DS.font.semiBold },
});
