import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'muted';

const TONE_BG: Record<Tone, string> = {
  primary: 'rgba(56, 189, 248, 0.15)',
  success: 'rgba(52, 211, 153, 0.15)',
  warning: 'rgba(251, 191, 36, 0.15)',
  danger: 'rgba(248, 113, 113, 0.15)',
  muted: 'rgba(148, 163, 184, 0.15)',
};

const TONE_FG: Record<Tone, string> = {
  primary: colors.primary,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  muted: colors.textMuted,
};

export default function StatusPill({ label, tone = 'muted' }: { label: string; tone?: Tone }) {
  return (
    <View style={[styles.pill, { backgroundColor: TONE_BG[tone] }]}>
      <Text style={[styles.label, { color: TONE_FG[tone] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
