import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DS } from '@/constants/theme';
import { useCatalog } from '@/context/catalog';
import { CosmosProduct, CosmosService } from '@/services/CosmosService';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<CosmosProduct | null>(null);
  const { addProduct, isInCatalog } = useCatalog();

  async function handleBarcode({ data }: { data: string }) {
    if (scanning) return;
    setScanning(true);
    setLoading(true);
    try {
      const p = await CosmosService.fetchProduct(data);
      setProduct(p);
    } catch (e) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Erro ao buscar produto');
      setScanning(false);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setProduct(null);
    setScanning(false);
  }

  function handleAdd() {
    if (!product || isInCatalog(product.gtin)) return;
    void addProduct(product);
  }

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: DS.colors.background }]}>
        <Text style={styles.permissionText}>Permissão de câmera necessária</Text>
        <Pressable onPress={requestPermission}>
          <LinearGradient colors={DS.gradient.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.button}>
            <Text style={styles.buttonText}>Conceder permissão</Text>
          </LinearGradient>
        </Pressable>
      </View>
    );
  }

  const inCatalog = product ? isInCatalog(product.gtin) : false;

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        onBarcodeScanned={handleBarcode}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
        }}
      />

      <View style={styles.overlay}>
        <LinearGradient
          colors={['rgba(16,185,129,0.3)', 'transparent', 'transparent', 'rgba(6,182,212,0.3)']}
          locations={[0, 0.3, 0.7, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.scanFrame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
        <Text style={styles.hint}>Aponte para um código de barras</Text>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={DS.colors.primary} />
          <Text style={styles.loadingText}>Buscando produto...</Text>
        </View>
      )}

      <Modal visible={!!product} transparent animationType="slide" onRequestClose={handleClose}>
        <Pressable style={styles.backdrop} onPress={handleClose} />
        <View style={styles.sheet}>
          {product && (
            <>
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeaderLeft}>
                  <Text style={styles.sheetTag}>Produto encontrado</Text>
                  <Text style={styles.sheetGtin}>GTIN {product.gtin}</Text>
                </View>
                <Pressable
                  style={[styles.addButton, inCatalog && styles.addButtonDone]}
                  onPress={handleAdd}
                  disabled={inCatalog}
                >
                  {inCatalog ? (
                    <LinearGradient colors={DS.gradient.primary} style={styles.addButtonGradient}>
                      <Text style={styles.addButtonIcon}>✓</Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.addButtonOutline}>
                      <Text style={styles.addButtonIconDark}>+</Text>
                    </View>
                  )}
                </Pressable>
              </View>

              <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={3}>{product.description}</Text>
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

                  <Text style={styles.pricesLabel}>Preços</Text>
                  <View style={styles.pricesRow}>
                    <PriceBadge label="Médio" value={product.avg_price} highlight />
                    <PriceBadge label="Mínimo" value={product.min_price} />
                    <PriceBadge label="Máximo" value={product.max_price} />
                  </View>

                  <Pressable onPress={handleClose} style={styles.closeButtonWrapper}>
                    <LinearGradient
                      colors={DS.gradient.primary}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.button}
                    >
                      <Text style={styles.buttonText}>Fechar</Text>
                    </LinearGradient>
                  </Pressable>
                </View>
              </ScrollView>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

function PriceBadge({ label, value, highlight = false }: { label: string; value: number | null; highlight?: boolean }) {
  const formatted = value != null ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—';
  return (
    <View style={[badgeStyles.container, highlight && badgeStyles.highlight]}>
      <Text style={[badgeStyles.label, highlight && badgeStyles.labelHighlight]}>{label}</Text>
      <Text style={[badgeStyles.value, highlight && badgeStyles.valueHighlight]}>{formatted}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: DS.radius.md, paddingVertical: 12, gap: 4 },
  highlight: { backgroundColor: '#E8FFF6', borderWidth: 1.5, borderColor: DS.colors.primary },
  label: { fontSize: 11, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  labelHighlight: { color: DS.colors.primary, fontFamily: DS.font.semiBold },
  value: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.text },
  valueHighlight: { color: DS.colors.primary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 32 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32 },
  scanFrame: { width: 260, height: 160, position: 'relative' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#fff', borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 6 },
  hint: { color: '#fff', fontSize: 13, fontFamily: DS.font.regular, backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: DS.radius.pill, overflow: 'hidden' },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 15, fontFamily: DS.font.semiBold, color: DS.colors.primary },
  backdrop: { flex: 1 },
  sheet: { backgroundColor: DS.colors.surface, borderTopLeftRadius: DS.radius.xl, borderTopRightRadius: DS.radius.xl, maxHeight: '80%', borderWidth: 1, borderColor: '#E5E7EB' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8 },
  sheetHeaderLeft: { gap: 2 },
  sheetTag: { fontSize: 11, fontFamily: DS.font.bold, color: DS.colors.primary, textTransform: 'uppercase', letterSpacing: 0.8 },
  sheetGtin: { fontSize: 12, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  addButton: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  addButtonDone: {},
  addButtonGradient: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  addButtonOutline: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: DS.colors.primary, backgroundColor: DS.colors.surface },
  addButtonIcon: { color: '#fff', fontSize: 20, fontWeight: '700' },
  addButtonIconDark: { color: DS.colors.primary, fontSize: 24, fontWeight: '700' },
  thumbnail: { width: '100%', height: 200, borderTopLeftRadius: DS.radius.xl, borderTopRightRadius: DS.radius.xl, backgroundColor: '#F9FAFB' },
  thumbnailPlaceholder: { width: '100%', height: 200, borderTopLeftRadius: DS.radius.xl, borderTopRightRadius: DS.radius.xl, alignItems: 'center', justifyContent: 'center' },
  thumbnailPlaceholderText: { color: '#fff', fontFamily: DS.font.semiBold },
  productInfo: { padding: 24, gap: 12, paddingBottom: 40 },
  productName: { fontSize: 20, fontFamily: DS.font.bold, color: DS.colors.text, lineHeight: 28 },
  brandRow: { flexDirection: 'row' },
  brandBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: DS.radius.pill },
  brandText: { color: '#fff', fontSize: 12, fontFamily: DS.font.semiBold },
  pricesLabel: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, marginTop: 4 },
  pricesRow: { flexDirection: 'row', gap: 8 },
  closeButtonWrapper: { marginTop: 8 },
  permissionText: { fontSize: 16, fontFamily: DS.font.regular, color: DS.colors.text, textAlign: 'center' },
  button: { borderRadius: DS.radius.md, paddingVertical: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontFamily: DS.font.semiBold },
});
