import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, MapPin, AlertCircle } from 'lucide-react-native';
import { useCiudadano } from '../state/CiudadanoContext';
import { listRutas } from '../api/public';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { colors, radii, spacing } from '../theme';

const DIA_MAP = { 0: 'D', 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S' };
const DIA_LABEL = { L: 'Lunes', M: 'Martes', X: 'Miércoles', J: 'Jueves', V: 'Viernes', S: 'Sábado', D: 'Domingo' };

const sanitizeHora = (h) => (h ? h.substring(0, 5) : '');

const buildAgenda = (rutas) => {
  const dias = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const code = DIA_MAP[d.getDay()];
    const matching = rutas.filter((r) => r.dias_semana && r.dias_semana.split(',').includes(code));
    dias.push({
      key: d.toISOString().slice(0, 10),
      date: d,
      isToday: i === 0,
      isTomorrow: i === 1,
      diaCode: code,
      rutas: matching,
    });
  }
  return dias;
};

export default function HorariosScreen() {
  const { ciudadano } = useCiudadano();
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!ciudadano?.zona_id) return;
    setError('');
    try {
      const data = await listRutas(ciudadano.zona_id);
      setRutas(data || []);
    } catch {
      setError('No se pudieron cargar los horarios. Mostrando datos cacheados.');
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

  const agenda = useMemo(() => buildAgenda(rutas), [rutas]);

  if (!ciudadano?.zona_id) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="Horarios" subtitle="Próximos 7 días de recolección" />
        <EmptyState
          icon={<MapPin color={colors.emerald600} size={28} />}
          title="Elige una zona primero"
          description="Ve a Configuración y selecciona tu zona para ver el calendario."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Horarios"
        subtitle={`Próximos 7 días · ${ciudadano.zona_nombre}`}
        right={<View style={styles.zonePill}><MapPin color={colors.emerald700} size={12} /><Text style={styles.zonePillText}>{ciudadano.zona_nombre}</Text></View>}
      />

      {error ? (
        <View style={styles.warnBanner}>
          <AlertCircle color={colors.amber800} size={14} />
          <Text style={styles.warnText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={{ paddingTop: 40 }}><ActivityIndicator color={colors.emerald600} /></View>
      ) : (
        <FlatList
          data={agenda}
          keyExtractor={(d) => d.key}
          contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.emerald600} />}
          renderItem={({ item }) => (
            <Card style={[styles.dayCard, item.isToday && styles.dayCardToday]} padding={spacing.md}>
              <View style={styles.dayRow}>
                <View style={[styles.dayBadge, item.isToday && { backgroundColor: colors.emerald600 }]}>
                  <Text style={[styles.dayBadgeNum, item.isToday && { color: colors.white }]}>
                    {item.date.getDate()}
                  </Text>
                  <Text style={[styles.dayBadgeMonth, item.isToday && { color: colors.white }]}>
                    {item.date.toLocaleDateString('es-PE', { month: 'short' }).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dayName}>
                    {item.isToday ? 'Hoy' : item.isTomorrow ? 'Mañana' : DIA_LABEL[item.diaCode]}
                  </Text>
                  {item.rutas.length === 0 ? (
                    <Text style={styles.daySin}>Sin recolección programada</Text>
                  ) : (
                    <View style={{ marginTop: 6, gap: 6 }}>
                      {item.rutas.map((r) => (
                        <View key={r.id} style={styles.rutaRow}>
                          <Calendar color={colors.emerald600} size={14} />
                          <Text style={styles.rutaText}>
                            {r.nombre}
                            {r.hora_inicio ? (
                              <Text style={{ color: colors.slate500 }}>
                                {'  ·  '}
                                {sanitizeHora(r.hora_inicio)}
                                {r.hora_fin ? ` – ${sanitizeHora(r.hora_fin)}` : ''}
                              </Text>
                            ) : null}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </Card>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={null}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate50 },
  zonePill: {
    backgroundColor: colors.emerald50,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  zonePillText: { color: colors.emerald800, fontSize: 11, fontWeight: '700' },
  warnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.amber100,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: spacing.lg,
    borderRadius: radii.sm,
  },
  warnText: { color: colors.amber800, fontSize: 12, flex: 1 },
  dayCard: {
    borderColor: colors.slate200,
  },
  dayCardToday: {
    borderColor: colors.emerald300,
    backgroundColor: colors.emerald50,
  },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dayBadge: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.slate100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeNum: { fontSize: 20, fontWeight: '700', color: colors.slate900, lineHeight: 22 },
  dayBadgeMonth: { fontSize: 10, fontWeight: '700', color: colors.slate500, letterSpacing: 0.5 },
  dayName: { fontSize: 15, fontWeight: '700', color: colors.slate900 },
  daySin: { fontSize: 13, color: colors.slate400, marginTop: 4 },
  rutaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rutaText: { fontSize: 13.5, color: colors.slate700, flex: 1 },
});
