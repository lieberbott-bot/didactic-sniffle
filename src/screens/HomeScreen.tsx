import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import StatusPill from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../../App';
import {
  MOCK_DOGS,
  MOCK_INVOICES,
  MOCK_SESSIONS,
  formatCurrency,
  formatDateTime,
} from '../data/mock';
import { colors, spacing } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<Nav>();

  const now = Date.now();
  const upcoming = MOCK_SESSIONS
    .filter((s) => new Date(s.dateISO).getTime() >= now && s.status === 'scheduled')
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const next = upcoming[0];
  const unpaid = MOCK_INVOICES.filter((i) => !i.paid);

  return (
    <ScreenContainer>
      <View>
        <Text style={styles.greeting}>Hi {user?.name?.split(' ')[0] ?? 'there'} 👋</Text>
        <Text style={styles.subgreeting}>Here's what's happening this week.</Text>
      </View>

      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Next session</Text>
          {next && <StatusPill label="Scheduled" tone="primary" />}
        </View>
        {next ? (
          <Pressable
            onPress={() => navigation.navigate('SessionDetail', { sessionId: next.id })}
            style={styles.nextRow}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.nextTitle}>{next.programName}</Text>
              <Text style={styles.nextMeta}>{formatDateTime(next.dateISO)}</Text>
              <Text style={styles.nextMeta}>
                {next.location} • with {next.trainer}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
          </Pressable>
        ) : (
          <Text style={styles.empty}>No upcoming sessions. Book one with your trainer!</Text>
        )}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>My dogs</Text>
        <View style={styles.dogRow}>
          {MOCK_DOGS.map((dog) => (
            <Pressable
              key={dog.id}
              onPress={() => navigation.navigate('DogDetail', { dogId: dog.id })}
              style={styles.dogChip}
            >
              <Text style={styles.dogEmoji}>{dog.photoEmoji}</Text>
              <Text style={styles.dogName}>{dog.name}</Text>
              <Text style={styles.dogBreed}>{dog.breed}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Billing</Text>
          {unpaid.length > 0 ? (
            <StatusPill label={`${unpaid.length} due`} tone="warning" />
          ) : (
            <StatusPill label="All paid" tone="success" />
          )}
        </View>
        {unpaid.length > 0 ? (
          <Text style={styles.empty}>
            {formatCurrency(unpaid.reduce((sum, i) => sum + i.amountCents, 0))} due across{' '}
            {unpaid.length} invoice{unpaid.length > 1 ? 's' : ''}.
          </Text>
        ) : (
          <Text style={styles.empty}>You're all caught up. Thanks!</Text>
        )}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subgreeting: {
    color: colors.textMuted,
    fontSize: 15,
    marginTop: spacing.xs,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nextTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  nextMeta: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 2,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 14,
  },
  dogRow: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  dogChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    minWidth: 110,
  },
  dogEmoji: { fontSize: 36 },
  dogName: {
    color: colors.text,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  dogBreed: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
