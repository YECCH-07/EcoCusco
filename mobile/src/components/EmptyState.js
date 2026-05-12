import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii, spacing } from '../theme';

export const EmptyState = ({ icon, title, description }) => (
  <View style={styles.wrap}>
    {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
    <Text style={styles.title}>{title}</Text>
    {description ? <Text style={styles.desc}>{description}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.slate200,
    borderStyle: 'dashed',
    padding: 32,
    alignItems: 'center',
    margin: spacing.lg,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.slate900,
    textAlign: 'center',
  },
  desc: {
    marginTop: 6,
    fontSize: 13,
    color: colors.slate500,
    textAlign: 'center',
  },
});
