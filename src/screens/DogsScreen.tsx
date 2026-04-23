import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import { RootStackParamList } from '../../App';
import { MOCK_DOGS } from '../data/mock';
import { colors, spacing } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function DogsScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <ScreenContainer scroll={false}>
      <Text style={styles.title}>My dogs</Text>
      <FlatList
        data={MOCK_DOGS}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('DogDetail', { dogId: item.id })}>
            <Card>
              <View style={styles.row}>
                <Text style={styles.emoji}>{item.photoEmoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>{item.breed}</Text>
                  <Text style={styles.meta}>
                    {item.ageYears} yr • {item.weightLbs} lb
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
              </View>
            </Card>
          </Pressable>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emoji: { fontSize: 44 },
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
