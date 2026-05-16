import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from './theme/ThemeProvider';
import { AuthProvider } from './providers/AuthProvider';
import { DietScreen } from './screens/DietScreen';
import { ExerciseScreen } from './screens/ExerciseScreen';
import { SocialScreen } from './screens/SocialScreen';
import { SleepScreen } from './screens/SleepScreen';
import { StressScreen } from './screens/StressScreen';
import { TabBar } from './components/TabBar';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />
          <NavigationContainer>
            <Tab.Navigator
              tabBar={(props) => <TabBar {...props} />}
              screenOptions={{ headerShown: false }}
            >
              <Tab.Screen name="Diet" component={DietScreen} />
              <Tab.Screen name="Exercise" component={ExerciseScreen} />
              <Tab.Screen name="Social" component={SocialScreen} />
              <Tab.Screen name="Sleep" component={SleepScreen} />
              <Tab.Screen name="Stress" component={StressScreen} />
            </Tab.Navigator>
          </NavigationContainer>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
