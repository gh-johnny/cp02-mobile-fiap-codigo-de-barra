import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Camera, Image as ImageIcon, Package, Pencil, ShoppingCart, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';

import { DS } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useCatalog } from '@/context/catalog';
import { Product } from '@/models/Product';
import { MediaService } from '@/services/MediaService';

export default function HomeScreen() {
  const router = useRouter();
  const { catalog, removeProduct, updateProduct, reorderProducts } = useCatalog();
  const { user } = useAuth();
  const [editTarget, setEditTarget] = useState<Product | null>(null);

  async function handleDragEnd({ data }: { data: Product[] }) {
    await reorderProducts(data.map((p) => p.gtin));
  }

  function openEdit(product: Product) {
    setEditTarget({ ...product });
  }

  function confirmDelete(product: Product) {
    Alert.alert(
      'Remover produto',
      `Deseja remover "${product.description}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => void removeProduct(product.gtin),
        },
      ],
    );
  }

  function handleLongPress(product: Product) {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ['Cancelar', 'Editar', 'Remover'], destructiveButtonIndex: 2, cancelButtonIndex: 0 },
        (idx) => {
          if (idx === 1) openEdit(product);
          if (idx === 2) confirmDelete(product);
        },
      );
    } else {
      Alert.alert(product.description, undefined, [
        { text: 'Editar', onPress: () => openEdit(product) },
        { text: 'Remover', style: 'destructive', onPress: () => void removeProduct(product.gtin) },
        { text: 'Cancelar', style: 'cancel' },
      ]);
    }
  }

  const renderItem = ({ item, drag, isActive }: RenderItemParams<Product>) => (
    <ScaleDecorator>
      <Pressable
        onLongPress={drag}
        onPress={() => openEdit(item)}
        delayLongPress={200}
        style={[styles.cardWrapper, isActive && styles.cardDragging]}
      >
        <ProductCard product={item} onEdit={() => openEdit(item)} onDelete={() => confirmDelete(item)} />
      </Pressable>
    </ScaleDecorator>
  );

  const renderPairItem = ({ item, drag, isActive }: RenderItemParams<Product[]>) => (
    <View style={styles.row}>
      {item.map((product) => (
        <ScaleDecorator key={product.gtin}>
          <Pressable
            onLongPress={drag}
            onPress={() => openEdit(product)}
            delayLongPress={200}
            style={[styles.cardWrapper, isActive && styles.cardDragging]}
          >
            <ProductCard product={product} onEdit={() => openEdit(product)} onDelete={() => confirmDelete(product)} />
          </Pressable>
        </ScaleDecorator>
      ))}
      {item.length === 1 && <View style={styles.cardWrapper} />}
    </View>
  );

  return (
    <LinearGradient colors={DS.gradient.background} locations={[0, 0.3, 1]} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.greeting}>Olá, {user?.displayName ?? 'usuário'} 👋</Text>
          <Text style={styles.subtitle}>Catálogo do supermercado</Text>

          <Pressable onPress={() => router.navigate('/(tabs)/scanner')}>
            <LinearGradient
              colors={DS.gradient.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.scanButton}
            >
              <Text style={styles.scanButtonText}>Escanear produto</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <View style={styles.catalogHeader}>
          <Text style={styles.sectionTitle}>
            Produtos{' '}
            <Text style={styles.catalogCount}>({catalog.length})</Text>
          </Text>
          <Text style={styles.catalogMeta}>Segure para reordenar • Toque para editar</Text>
        </View>

        {catalog.length === 0 ? (
          <View style={styles.emptyState}>
            <ShoppingCart size={48} color={DS.colors.textMuted} strokeWidth={1.2} />
            <Text style={styles.emptyTitle}>Nenhum produto cadastrado</Text>
            <Text style={styles.emptyDescription}>
              Escaneie produtos para adicionar ao catálogo
            </Text>
          </View>
        ) : (
          <DraggableFlatList
            data={catalog}
            keyExtractor={(item) => String(item.gtin)}
            renderItem={renderItem}
            onDragEnd={handleDragEnd}
            scrollEnabled={false}
            contentContainerStyle={styles.grid}
            activationDistance={10}
          />
        )}
      </ScrollView>

      {editTarget && (
        <EditProductModal
          product={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={async (patch) => {
            await updateProduct(editTarget.gtin, patch);
            setEditTarget(null);
          }}
        />
      )}
    </LinearGradient>
  );
}

function ProductCard({
  product,
  onEdit,
  onDelete,
}: {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const imageUri = product.localImage ?? null;

  return (
    <View style={styles.productCard}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.productImage} resizeMode="cover" />
      ) : (
        <View style={styles.productImagePlaceholder}>
          <Package size={36} color={DS.colors.textMuted} strokeWidth={1.2} />
        </View>
      )}
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{product.description}</Text>
        <Text style={styles.productBrand} numberOfLines={1}>{product.brand.name}</Text>
        {product.avg_price != null && (
          <Text style={styles.productPrice}>
            {product.avg_price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </Text>
        )}
      </View>
      <View style={styles.productActions}>
        <Pressable style={styles.actionBtn} onPress={onEdit}>
          <Pencil size={15} color={DS.colors.primary} strokeWidth={2} />
        </Pressable>
        <Pressable style={[styles.actionBtn, styles.actionBtnDanger]} onPress={onDelete}>
          <Trash2 size={15} color={DS.colors.error} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

function EditProductModal({
  product,
  onClose,
  onSave,
}: {
  product: Product;
  onClose: () => void;
  onSave: (patch: Partial<Omit<Product, 'gtin'>>) => Promise<void>;
}) {
  const [description, setDescription] = useState(product.description);
  const [brand, setBrand] = useState(product.brand.name);
  const [avgPrice, setAvgPrice] = useState(product.avg_price?.toString() ?? '');
  const [minPrice, setMinPrice] = useState(product.min_price?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(product.max_price?.toString() ?? '');
  const [localImage, setLocalImage] = useState<string | undefined>(product.localImage);
  const [saving, setSaving] = useState(false);

  async function pickImage() {
    const uri = await MediaService.pickFromLibrary();
    if (uri) setLocalImage(uri);
  }

  async function takePhoto() {
    const uri = await MediaService.takePhoto();
    if (uri) setLocalImage(uri);
  }

  async function handleSave() {
    if (!description.trim()) {
      Alert.alert('Atenção', 'A descrição é obrigatória.');
      return;
    }
    setSaving(true);
    await onSave({
      description: description.trim(),
      brand: { ...product.brand, name: brand.trim() },
      avg_price: avgPrice ? parseFloat(avgPrice.replace(',', '.')) : null,
      min_price: parseFloat((minPrice || '0').replace(',', '.')),
      max_price: parseFloat((maxPrice || '0').replace(',', '.')),
      localImage,
    });
    setSaving(false);
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={modal.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={modal.sheet}>
          <View style={modal.handle} />
          <Text style={modal.title}>Editar produto</Text>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={modal.form}
          >
            <View style={modal.imageRow}>
              {localImage ? (
                <Image source={{ uri: localImage }} style={modal.previewImage} resizeMode="cover" />
              ) : (
                <View style={modal.imagePlaceholder}>
                  <Package size={32} color={DS.colors.textMuted} strokeWidth={1.2} />
                </View>
              )}
              <View style={modal.imageBtns}>
                <Pressable style={modal.imageBtn} onPress={takePhoto}>
                  <Camera size={14} color={DS.colors.primary} strokeWidth={2} />
                  <Text style={modal.imageBtnText}>Câmera</Text>
                </Pressable>
                <Pressable style={modal.imageBtn} onPress={pickImage}>
                  <ImageIcon size={14} color={DS.colors.primary} strokeWidth={2} />
                  <Text style={modal.imageBtnText}>Galeria</Text>
                </Pressable>
                {localImage && (
                  <Pressable style={[modal.imageBtn, modal.imageBtnDanger]} onPress={() => setLocalImage(undefined)}>
                    <Text style={modal.imageBtnText}>Remover foto</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <Text style={modal.label}>Descrição</Text>
            <TextInput
              style={modal.input}
              value={description}
              onChangeText={setDescription}
              placeholder="Descrição do produto"
              placeholderTextColor={DS.colors.textMuted}
            />

            <Text style={modal.label}>Marca</Text>
            <TextInput
              style={modal.input}
              value={brand}
              onChangeText={setBrand}
              placeholder="Nome da marca"
              placeholderTextColor={DS.colors.textMuted}
            />

            <Text style={modal.label}>Preços (R$)</Text>
            <View style={modal.priceRow}>
              {[
                { label: 'Médio', value: avgPrice, set: setAvgPrice },
                { label: 'Mínimo', value: minPrice, set: setMinPrice },
                { label: 'Máximo', value: maxPrice, set: setMaxPrice },
              ].map(({ label, value, set }) => (
                <View key={label} style={modal.priceField}>
                  <Text style={modal.priceLabel}>{label}</Text>
                  <TextInput
                    style={modal.priceInput}
                    value={value}
                    onChangeText={set}
                    placeholder="0,00"
                    placeholderTextColor={DS.colors.textMuted}
                    keyboardType="decimal-pad"
                  />
                </View>
              ))}
            </View>

            <Pressable onPress={handleSave} disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>
              <LinearGradient
                colors={DS.gradient.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={modal.saveBtn}
              >
                <Text style={modal.saveBtnText}>{saving ? 'Salvando...' : 'Salvar'}</Text>
              </LinearGradient>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { paddingTop: 72, paddingHorizontal: 20, paddingBottom: 120, gap: 16 },
  hero: { gap: 6 },
  greeting: { fontSize: 30, fontFamily: DS.font.bold, color: DS.colors.text },
  subtitle: { fontSize: 15, fontFamily: DS.font.regular, color: DS.colors.textMuted, marginBottom: 12 },
  scanButton: { borderRadius: DS.radius.lg, paddingVertical: 16, alignItems: 'center' },
  scanButtonText: { color: '#fff', fontSize: 16, fontFamily: DS.font.semiBold },
  catalogHeader: { gap: 2 },
  sectionTitle: { fontSize: 17, fontFamily: DS.font.bold, color: DS.colors.text },
  catalogMeta: { fontSize: 12, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  catalogCount: { fontSize: 14, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 17, fontFamily: DS.font.semiBold, color: DS.colors.text },
  emptyDescription: { fontSize: 13, fontFamily: DS.font.regular, color: DS.colors.textMuted, textAlign: 'center' },
  grid: { gap: 12 },
  row: { gap: 12, justifyContent: 'space-between' },
  cardWrapper: { flex: 1 },
  cardDragging: { opacity: 0.85, transform: [{ scale: 1.03 }] },
  productCard: {
    backgroundColor: DS.colors.surface,
    borderRadius: DS.radius.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: DS.colors.border,
  },
  productImage: { width: '100%', height: 120 },
  productImagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImageIcon: { fontSize: 36 },
  productInfo: { padding: 10, gap: 3 },
  productName: { fontSize: 12, fontFamily: DS.font.semiBold, color: DS.colors.text, lineHeight: 17 },
  productBrand: { fontSize: 10, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  productPrice: { fontSize: 12, fontFamily: DS.font.bold, color: DS.colors.primary, marginTop: 2 },
  productActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  actionBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  actionBtnDanger: { borderLeftWidth: 1, borderLeftColor: '#F3F4F6' },
  actionBtnText: { fontSize: 14 },
});

const modal = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: DS.colors.surface,
    borderTopLeftRadius: DS.radius.xl,
    borderTopRightRadius: DS.radius.xl,
    maxHeight: '90%',
    paddingTop: 12,
    borderWidth: 1,
    borderColor: DS.colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 20, fontFamily: DS.font.bold, color: DS.colors.text, paddingHorizontal: 24, marginBottom: 4 },
  form: { paddingHorizontal: 24, paddingBottom: 40, gap: 10 },
  label: { fontSize: 13, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, marginTop: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: DS.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: DS.font.regular,
    color: DS.colors.text,
  },
  priceRow: { flexDirection: 'row', gap: 8 },
  priceField: { flex: 1, gap: 4 },
  priceLabel: { fontSize: 11, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, textAlign: 'center' },
  priceInput: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: DS.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: DS.font.regular,
    color: DS.colors.text,
    textAlign: 'center',
  },
  imageRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 4 },
  previewImage: { width: 90, height: 90, borderRadius: DS.radius.md },
  imagePlaceholder: {
    width: 90,
    height: 90,
    borderRadius: DS.radius.md,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: { fontSize: 32 },
  imageBtns: { flex: 1, gap: 8 },
  imageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: DS.colors.primary,
    borderRadius: DS.radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  imageBtnDanger: { borderColor: DS.colors.error },
  imageBtnText: { fontSize: 13, fontFamily: DS.font.semiBold, color: DS.colors.text },
  saveBtn: { borderRadius: DS.radius.md, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#fff', fontSize: 16, fontFamily: DS.font.semiBold },
});
