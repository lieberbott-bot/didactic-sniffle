import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import StatusPill from '../components/StatusPill';
import {
  MOCK_DOGS,
  MOCK_ENROLLMENTS,
  MOCK_PROGRAMS,
  MOCK_SESSIONS,
  formatDateTime,
} from '../data/mock';
import { RootStackParamList } from '../../App';
import { colors, spacing } from '../theme';

type Route = RouteProp<RootStackParamList, 'DogDetail'>;

export default function DogDetailScreen() {
  const { params } = useRoute<Route>();
  const dog = MOCK_DOGS.find((d) => d.id === params.dogId);

  if (!dog) {
    return (
      <ScreenContainer>
        <Text style={styles.missing}>Dog not found.</Text>
      </ScreenContainer>
    );
  }

  const enrollments = MOCK_ENROLLMENTS.filter((e) => e.dogId === dog.id);
  const sessions = MOCK_SESSIONS
    .filter((s) => s.dogId === dog.id)
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Text style={styles.emoji}>{dog.photoEmoji}</Text>
        <Text style={styles.name}>{dog.name}</Text>
        <Text style={styles.meta}>
          {dog.breed} • {dog.ageYears} yr • {dog.weightLbs} lb
        </Text>
      </View>

      {dog.notes && (
        <Card>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.body}>{dog.notes}</Text>
        </Card>
      )}

      <Card>
        <Text style={styles.sectionTitle}>Programs</Text>
        {enrollments.length === 0 ? (
          <Text style={styles.body}>No active programs.</Text>
        ) : (
          enrollments.map((e) => {
            const program = MOCK_PROGRAMS.find((p) => p.id === e.programId);
            return (
              <View key={e.id} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{program?.name}</Text>
                  <Text style={styles.rowMeta}>Started {e.startDate}</Text>
                </View>
                <StatusPill
                  label={e.status}
                  tone={e.status === 'active' ? 'success' : 'muted'}
                />
              </View>
            );
          })
        )}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Recent sessions</Text>
        {sessions.slice(0, 5).map((s) => (
          <View key={s.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{s.programName}</Text>
              <Text style={styles.rowMeta}>{formatDateTime(s.dateISO)}</Text>
            </View>
            <StatusPill
              label={s.status}
              tone={s.status === 'completed' ? 'success' : 'primary'}
            />
          </View>
        ))}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  emoji: { fontSize: 72 },
  name: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 15,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  rowMeta: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  missing: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
