import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Leaf, MapPin, Truck, Calendar, AlertCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCiudadano } from '../state/CiudadanoContext';
import { listRutas } from '../api/public';
import { Card } from '../components/Card';
import { colors, radii, spacing } from '../theme';

const DIAS_NOMBRE = { 0: 'D', 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S' };

const sanitizeHora = (h) => (h ? h.substring(0, 5) : '');

const nextOccurrence = (ruta) => {
  if (!ruta?.dias_semana) return null;
  const dias = ruta.dias_semana.split(',');
  const now = new Date();
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    if (dias.includes(DIAS_NOMBRE[d.getDay()])) {
      const label = offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : d.toLocaleDateString('es-PE', { weekday: 'long' });
      return {
        date: d,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        ruta,
      };
    }
  }
  return null;
};

export default function InicioScreen({ navigation }) {
  const { ciudadano, loading: loadingCiudadano } = useCiudadano();
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!ciudadano?.zona_id) { setRutas([]); return; }
    setError('');
    try {
      const data = await listRutas(ciudadano.zona_id);
      setRutas(data || []);
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    }
  }, [ciudadano?.zona_id]);

  useEffect(() => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
  }, [cargar]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  }, [cargar]);

  const proxima = useMemo(() => {
    const ocurrencias = rutas.map(nextOccurrence).filter(Boolean);
    if (ocurrencias.length === 0) return null;
    ocurrencias.sort((a, b) => a.date - b.date);
    return ocurrencias[0];
  }, [rutas]);

  const tieneZona = Boolean(ciudadano?.zona_id);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.emerald600} />}
      >
        <View style={styles.brandWrap}>
          <View style={styles.brandLogo}><Leaf color={colors.white} size={24} strokeWidth={2.4} /></View>
          <View>
            <Text style={styles.brandTitle}>EcoCusco</Text>
            <Text style={styles.brandSubtitle}>Gestión inteligente de residuos</Text>
          </View>
        </View>

        {tieneZona ? (
          <Card style={{ marginBottom: spacing.md }}>
            <Text style={styles.greetingLabel}>Hola, vecino de</Text>
            <View style={styles.zoneRow}>
              <MapPin color={colors.emerald600} size={20} />
              <Text style={styles.zoneText}>{ciudadano?.zona_nombre || '—'}</Text>
            </View>
          </Card>
        ) : (
          <Card style={{ marginBottom: spacing.md, backgroundColor: colors.amber100, borderColor: '#fde68a' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <AlertCircle color={colors.amber800} size={20} />
              <Text style={{ color: colors.amber800, flex: 1 }}>
                Aún no has elegido una zona. Ve a <Text style={{ fontWeight: '700' }}>Configuración</Text> para empezar.
              </Text>
            </View>
          </Card>
        )}

        {tieneZona && (
          <>
            <Text style={styles.sectionTitle}>Próxima recolección</Text>
            {loading || loadingCiudadano ? (
              <Card><ActivityIndicator color={colors.emerald600} /></Card>
            ) : proxima ? (
              <Card style={{ marginBottom: spacing.md }}>
                <View style={styles.proxRow}>
                  <View style={styles.proxIcon}><Truck color={colors.emerald700} size={26} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.proxLabel}>{proxima.label}</Text>
                    <Text style={styles.proxRuta}>{proxima.ruta.nombre}</Text>
                    {proxima.ruta.hora_inicio ? (
                      <Text style={styles.proxHora}>
                        {sanitizeHora(proxima.ruta.hora_inicio)}
                        {proxima.ruta.hora_fin ? ` – ${sanitizeHora(proxima.ruta.hora_fin)}` : ''}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Card>
            ) : (
              <Card style={{ marginBottom: spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Calendar color={colors.slate400} size={20} />
                  <Text style={{ color: colors.slate500, flex: 1 }}>
                    {error || 'No hay recolecciones programadas esta semana en tu zona.'}
                  </Text>
                </View>
              </Card>
            )}

            <Text style={styles.sectionTitle}>Datos útiles</Text>
            <Card>
              <Text style={styles.tipTitle}>♻️ Separa antes de sacar</Text>
              <Text style={styles.tipText}>
                Pon orgánicos, reciclables y no reciclables en bolsas distintas. Saca la bolsa solo el día que pasa el compactador.
              </Text>
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate50 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.xl,
  },
  brandLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.emerald600,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.emerald600,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  brandTitle: { fontSize: 22, fontWeight: '700', color: colors.slate900, letterSpacing: -0.3 },
  brandSubtitle: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  greetingLabel: { color: colors.slate500, fontSize: 13 },
  zoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  zoneText: { fontSize: 20, fontWeight: '700', color: colors.slate900, letterSpacing: -0.2 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.slate500,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: spacing.md,
    marginBottom: 8,
  },
  proxRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  proxIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proxLabel: { fontSize: 12, color: colors.emerald700, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  proxRuta: { fontSize: 17, fontWeight: '700', color: colors.slate900, marginTop: 2 },
  proxHora: { fontSize: 14, color: colors.slate600, marginTop: 4 },
  tipTitle: { fontSize: 15, fontWeight: '700', color: colors.slate900 },
  tipText: { fontSize: 13, color: colors.slate600, marginTop: 6, lineHeight: 19 },
});
