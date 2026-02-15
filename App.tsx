import React, {useState} from 'react';
import {SafeAreaView, StatusBar, StyleSheet} from 'react-native';
import {LoginScreen} from './src/screens/LoginScreen';
import {OtpScreen} from './src/screens/OtpScreen';
import {SessionScreen} from './src/screens/SessionScreen';
import {SessionData} from './src/types/auth';

type Screen = 'login' | 'otp' | 'session';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [email, setEmail] = useState('');
  const [session, setSession] = useState<SessionData | null>(null);

  const handleOTPSent = (userEmail: string) => {
    setEmail(userEmail);
    setCurrentScreen('otp');
  };

  const handleLoginSuccess = () => {
    setSession({
      email,
      startTime: Date.now(),
    });
    setCurrentScreen('session');
  };

  const handleLogout = () => {
    setSession(null);
    setEmail('');
    setCurrentScreen('login');
  };

  const handleBack = () => {
    setCurrentScreen('login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {currentScreen === 'login' && <LoginScreen onOTPSent={handleOTPSent} />}
      {currentScreen === 'otp' && (
        <OtpScreen
          email={email}
          onLoginSuccess={handleLoginSuccess}
          onBack={handleBack}
        />
      )}
      {currentScreen === 'session' && session && (
        <SessionScreen session={session} onLogout={handleLogout} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
