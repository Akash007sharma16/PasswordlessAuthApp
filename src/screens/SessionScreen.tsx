import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {useSessionTimer} from '../hooks/useSessionTimer';
import {SessionData} from '../types/auth';
import {analytics} from '../services/analytics';

interface SessionScreenProps {
  session: SessionData;
  onLogout: () => void;
}

export const SessionScreen: React.FC<SessionScreenProps> = ({session, onLogout}) => {
  const {formattedDuration} = useSessionTimer(session.startTime);

  const handleLogout = () => {
    analytics.log('LOGOUT', {email: session.email, duration: formattedDuration});
    onLogout();
  };

  const formatStartTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Session Active</Text>
        
        <View style={styles.infoContainer}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{session.email}</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.label}>Session Started</Text>
          <Text style={styles.value}>{formatStartTime(session.startTime)}</Text>
        </View>

        <View style={styles.durationContainer}>
          <Text style={styles.durationLabel}>Session Duration</Text>
          <Text style={styles.duration}>{formattedDuration}</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: '#333',
  },
  infoContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  durationContainer: {
    alignItems: 'center',
    marginVertical: 30,
    padding: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  durationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  duration: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
