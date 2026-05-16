import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function ExerciseScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exercise & Workouts</Text>
      <Text style={styles.subtitle}>Track your physical activity</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});
