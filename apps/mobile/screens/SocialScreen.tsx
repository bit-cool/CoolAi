import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function SocialScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Social Feed</Text>
      <Text style={styles.subtitle}>Connect with the health community</Text>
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
