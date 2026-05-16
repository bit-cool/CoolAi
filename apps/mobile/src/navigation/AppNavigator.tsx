import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { DietScreen } from '../screens/DietScreen';
import { ExerciseScreen } from '../screens/ExerciseScreen';
import { SocialScreen } from '../screens/SocialScreen';
import { SleepScreen } from '../screens/SleepScreen';
import { StressScreen } from '../screens/StressScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
      }}
    >
      <Tab.Screen 
        name="Diet" 
        component={DietScreen}
        options={{
          title: 'Diet',
          tabBarIcon: ({ color }) => <TabIcon name="🍎" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Exercise" 
        component={ExerciseScreen}
        options={{
          title: 'Exercise',
          tabBarIcon: ({ color }) => <TabIcon name="💪" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Social" 
        component={SocialScreen}
        options={{
          title: 'Social',
          tabBarIcon: ({ color }) => <TabIcon name="💬" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Sleep" 
        component={SleepScreen}
        options={{
          title: 'Sleep',
          tabBarIcon: ({ color }) => <TabIcon name="😴" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Stress" 
        component={StressScreen}
        options={{
          title: 'Stress',
          tabBarIcon: ({ color }) => <TabIcon name="🧘" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({ name, color }: { name: string; color: string }) {
  return (
    <React.Fragment>
      <Text style={{ fontSize: 24 }}>{name}</Text>
    </React.Fragment>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Main" 
          component={TabNavigator}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
