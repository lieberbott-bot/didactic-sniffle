import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusPill from '../components/StatusPill';
import { MOCK_DOGS, MOCK_SESSIONS, formatDateTime } from '../data/mock';
import { RootStackParamList } from '../../App';
import { colors, spacing } from '../theme';

type Route = RouteProp<RootStackParamList, 'SessionDetail'>;

export default function SessionDetailScreen() {
  const { params } = useRoute<Route>();
  const session = MOCK_SESSIONS.find((s) => s.id === params.sessionId);

  if (!session) {
    return (
      <ScreenContainer>
        <Text style={styles.missing}>Session not found.</Text>
      </ScreenContainer>
    );
  }

  const dog = MOCK_DOGS.find((d) => d.id === session.dogId);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>{session.programName}</Text>
        <StatusPill
          label={session.status}
          tone={session.status === 'scheduled' ? 'primary' : 'success'}
        />
      </View>
      <Text style={styles.when}>{formatDateTime(session.dateISO)}</Text>

      <Card>
        <Row label="Dog" value={dog?.name ?? '—'} />
        <Row label="Duration" value={`${session.durationMinutes} min`} />
        <Row label="Location" value={session.location} />
        <Row label="Trainer" value={session.trainer} />
      </Card>

      {session.notes && (
        <Card>
          <Text style={styles.sectionTitle}>Trainer notes</Text>
          <Text style={styles.notes}>{session.notes}</Text>
        </Card>
      )}

      {session.status === 'scheduled' && (
        <View style={{ gap: spacing.sm }}>
          <Button title="Reschedule" variant="ghost" onPress={() => {}} />
          <Button title="Cancel session" variant="danger" onPress={() => {}} />
        </View>
      )}
    </ScreenContainer>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    flex: 1,
    marginRight: spacing.sm,
  },
  when: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  notes: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {
    color: colors.textMuted,
    fontSize: 15,
  },
  rowValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  missing: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
