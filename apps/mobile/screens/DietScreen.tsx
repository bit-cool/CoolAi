import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function DietScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Diet & Nutrition</Text>
      <Text style={styles.subtitle}>Track your meals and nutrition</Text>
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
