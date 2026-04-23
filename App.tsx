import React, { useMemo, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthContext, AuthUser } from './src/context/AuthContext';
import { navTheme } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import MainTabs from './src/navigation/MainTabs';
import SessionDetailScreen from './src/screens/SessionDetailScreen';
import DogDetailScreen from './src/screens/DogDetailScreen';

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  SessionDetail: { sessionId: string };
  DogDetail: { dogId: string };
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);

  const authValue = useMemo(
    () => ({
      user,
      signIn: (u: AuthUser) => setUser(u),
      signOut: () => setUser(null),
    }),
    [user],
  );

  return (
    <SafeAreaProvider>
      <AuthContext.Provider value={authValue}>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="light" />
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              <>
                <RootStack.Screen name="Main" component={MainTabs} />
                <RootStack.Screen
                  name="SessionDetail"
                  component={SessionDetailScreen}
                  options={{ headerShown: true, title: 'Session' }}
                />
                <RootStack.Screen
                  name="DogDetail"
                  component={DogDetailScreen}
                  options={{ headerShown: true, title: 'Dog' }}
                />
              </>
            ) : (
              <RootStack.Screen name="Login" component={LoginScreen} />
            )}
          </RootStack.Navigator>
        </NavigationContainer>
      </AuthContext.Provider>
    </SafeAreaProvider>
  );
}
