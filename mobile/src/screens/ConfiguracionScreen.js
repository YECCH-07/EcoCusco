import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Bell, Smartphone, Save, Check } from 'lucide-react-native';
import { useCiudadano } from '../state/CiudadanoContext';
import { listZonas } from '../api/public';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors, radii, spacing } from '../theme';

export default function ConfiguracionScreen() {
  const { deviceId, ciudadano, save } = useCiudadano();
  const [zonas, setZonas] = useState([]);
  const [loadingZonas, setLoadingZonas] = useState(true);
  const [zonaId, setZonaId] = useState(ciudadano?.zona_id || null);
  const [acepta, setAcepta] = useState(ciudadano?.acepta_alertas !== 0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setZonaId(ciudadano?.zona_id || null);
    setAcepta(ciudadano?.acepta_alertas !== 0);
  }, [ciudadano?.zona_id, ciudadano?.acepta_alertas]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await listZonas();
        if (mounted) setZonas(data || []);
      } catch {
        if (mounted) Alert.alert('Sin conexión', 'No se pudieron cargar las zonas. Verifica tu internet.');
      } finally {
        if (mounted) setLoadingZonas(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleSave = useCallback(async () => {
    if (!zonaId) {
      Alert.alert('Falta zona', 'Elige una zona antes de guardar.');
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      await save({ zona_id: zonaId, acepta_alertas: acepta });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }, [zonaId, acepta, save]);

  const dirty =
    zonaId !== (ciudadano?.zona_id || null) ||
    acepta !== (ciudadano?.acepta_alertas !== 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Configuración" subtitle="Personaliza tu experiencia" />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, paddingBottom: spacing.xxl }}>
        <Text style={styles.sectionTitle}>Tu zona</Text>
        <Card style={{ marginBottom: spacing.md }} padding={0}>
          {loadingZonas ? (
            <View style={{ padding: spacing.lg }}>
              <ActivityIndicator color={colors.emerald600} />
            </View>
          ) : zonas.length === 0 ? (
            <View style={{ padding: spacing.lg }}>
              <Text style={{ color: colors.slate500, textAlign: 'center' }}>
                No hay zonas disponibles. Intenta más tarde.
              </Text>
            </View>
          ) : (
            zonas.map((z, idx) => {
              const isSelected = zonaId === z.id;
              return (
                <Pressable
                  key={z.id}
                  onPress={() => setZonaId(z.id)}
                  style={({ pressed }) => [
                    styles.zoneRow,
                    idx > 0 && styles.zoneRowBorder,
                    pressed && { backgroundColor: colors.slate50 },
                  ]}
                >
                  <View style={[styles.radio, isSelected && styles.radioActive]}>
                    {isSelected ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.zoneName, isSelected && { color: colors.emerald800 }]}>{z.nombre}</Text>
                    {z.descripcion ? (
                      <Text style={styles.zoneDesc} numberOfLines={2}>{z.descripcion}</Text>
                    ) : null}
                  </View>
                  {isSelected ? <Check color={colors.emerald600} size={18} /> : null}
                </Pressable>
              );
            })
          )}
        </Card>

        <Text style={styles.sectionTitle}>Notificaciones</Text>
        <Card style={{ marginBottom: spacing.md }}>
          <View style={styles.switchRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <View style={styles.switchIcon}><Bell color={colors.emerald700} size={18} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Avisos de recolección</Text>
                <Text style={styles.switchDesc}>Recibirás un aviso cuando el compactador esté cerca.</Text>
              </View>
            </View>
            <Switch
              value={acepta}
              onValueChange={setAcepta}
              trackColor={{ false: colors.slate300, true: colors.emerald400 }}
              thumbColor={acepta ? colors.emerald700 : colors.slate100}
            />
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Acerca de</Text>
        <Card>
          <View style={styles.aboutRow}>
            <Smartphone color={colors.slate500} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.aboutLabel}>ID de dispositivo</Text>
              <Text style={styles.aboutValue}>{deviceId || '—'}</Text>
            </View>
          </View>
        </Card>

        <Button
          label={saved ? '✓ Guardado' : 'Guardar cambios'}
          icon={!saved ? <Save color={colors.white} size={16} /> : null}
          onPress={handleSave}
          loading={saving}
          disabled={!dirty && !saved}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate50 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: colors.slate600,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 8, marginTop: spacing.sm,
  },
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
  },
  zoneRowBorder: { borderTopWidth: 1, borderTopColor: colors.slate100 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.slate300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: colors.emerald600 },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.emerald600 },
  zoneName: { fontSize: 15, fontWeight: '600', color: colors.slate900 },
  zoneDesc: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  switchIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.emerald50,
    alignItems: 'center', justifyContent: 'center',
  },
  switchTitle: { fontSize: 14, fontWeight: '600', color: colors.slate900 },
  switchDesc: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  aboutRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aboutLabel: { fontSize: 11, color: colors.slate500, textTransform: 'uppercase', letterSpacing: 0.5 },
  aboutValue: { fontSize: 12, color: colors.slate700, marginTop: 2, fontFamily: 'monospace' },
});
