import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Apple, Recycle, Trash2 } from 'lucide-react-native';
import { Header } from '../components/Header';
import { Card } from '../components/Card';
import { colors, radii, spacing } from '../theme';

const TABS = [
  {
    key: 'organicos',
    label: 'Orgánicos',
    icon: Apple,
    color: '#16a34a',
    bg: '#dcfce7',
    bolsa: 'Verde',
    incluye: [
      'Cáscaras de frutas y verduras',
      'Restos de comida cocinada',
      'Yerba mate, café, té usado',
      'Hojas, ramas pequeñas, pasto',
      'Servilletas de papel usadas (sin grasa)',
    ],
    excluye: [
      'Carnes y huesos crudos (atraen plagas)',
      'Aceite de cocina (depositar en envase aparte)',
    ],
    tip: 'Si tienes jardín, ¡podrías hacer compost con estos restos!',
  },
  {
    key: 'reciclables',
    label: 'Reciclables',
    icon: Recycle,
    color: '#2563eb',
    bg: '#dbeafe',
    bolsa: 'Azul',
    incluye: [
      'Botellas de plástico (PET) limpias y aplastadas',
      'Cartón seco y plegado',
      'Papel limpio',
      'Latas de aluminio (gaseosa, conservas)',
      'Vidrio (botellas, frascos)',
    ],
    excluye: [
      'Papel mojado o engrasado',
      'Pañales, papel higiénico',
      'Plásticos sucios con comida',
    ],
    tip: 'Enjuaga los envases antes de sacarlos. Un papel sucio contamina toda la bolsa.',
  },
  {
    key: 'no_reciclables',
    label: 'No reciclables',
    icon: Trash2,
    color: '#dc2626',
    bg: '#fee2e2',
    bolsa: 'Negra',
    incluye: [
      'Pañales y toallas higiénicas',
      'Papel higiénico usado',
      'Colillas de cigarro',
      'Empaques de chicles',
      'Polvo de barrido',
    ],
    excluye: [
      'Pilas, baterías, electrónicos (residuos peligrosos)',
      'Medicinas vencidas (llevar a farmacia)',
      'Aceite usado (envase aparte)',
    ],
    tip: 'Estos van directo al relleno sanitario. Reducir su cantidad es clave.',
  },
];

export default function AprendeScreen() {
  const [activeKey, setActiveKey] = useState('organicos');
  const active = TABS.find((t) => t.key === activeKey);
  const Icon = active.icon;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Aprende a segregar" subtitle="Tres tipos básicos de residuos" />

      <View style={styles.tabsWrap}>
        {TABS.map((t) => {
          const TIcon = t.icon;
          const isActive = t.key === activeKey;
          return (
            <Pressable
              key={t.key}
              onPress={() => setActiveKey(t.key)}
              style={[styles.tab, isActive && { backgroundColor: t.bg, borderColor: t.color }]}
            >
              <TIcon color={isActive ? t.color : colors.slate500} size={18} />
              <Text style={[styles.tabLabel, isActive && { color: t.color, fontWeight: '700' }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, paddingBottom: spacing.xxl }}>
        <Card style={{ marginBottom: spacing.md, borderColor: active.color + '40' }}>
          <View style={styles.hero}>
            <View style={[styles.heroIcon, { backgroundColor: active.bg }]}>
              <Icon color={active.color} size={32} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroLabel}>BOLSA RECOMENDADA</Text>
              <Text style={[styles.heroBolsa, { color: active.color }]}>{active.bolsa}</Text>
            </View>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>✅ Sí va aquí</Text>
        <Card style={{ marginBottom: spacing.md }}>
          {active.incluye.map((it, i) => (
            <View key={i} style={[styles.itemRow, i > 0 && styles.itemRowBorder]}>
              <View style={[styles.bullet, { backgroundColor: active.color }]} />
              <Text style={styles.itemText}>{it}</Text>
            </View>
          ))}
        </Card>

        <Text style={styles.sectionTitle}>❌ Aquí no</Text>
        <Card style={{ marginBottom: spacing.md }}>
          {active.excluye.map((it, i) => (
            <View key={i} style={[styles.itemRow, i > 0 && styles.itemRowBorder]}>
              <View style={[styles.bullet, { backgroundColor: colors.slate300 }]} />
              <Text style={[styles.itemText, { color: colors.slate600 }]}>{it}</Text>
            </View>
          ))}
        </Card>

        <Card style={{ backgroundColor: colors.emerald50, borderColor: colors.emerald300 }}>
          <Text style={styles.tipTitle}>💡 Tip</Text>
          <Text style={styles.tipText}>{active.tip}</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate50 },
  tabsWrap: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.slate200,
  },
  tabLabel: { color: colors.slate600, fontSize: 13, fontWeight: '500' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroIcon: {
    width: 64, height: 64,
    borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  heroLabel: { color: colors.slate500, fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  heroBolsa: { fontSize: 24, fontWeight: '700', marginTop: 4, letterSpacing: -0.3 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: colors.slate600,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 8, marginTop: spacing.sm,
  },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  itemRowBorder: { borderTopWidth: 1, borderTopColor: colors.slate100 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  itemText: { flex: 1, color: colors.slate800, fontSize: 14, lineHeight: 20 },
  tipTitle: { fontSize: 14, fontWeight: '700', color: colors.emerald800 },
  tipText: { fontSize: 13, color: colors.emerald800, marginTop: 6, lineHeight: 19 },
});
