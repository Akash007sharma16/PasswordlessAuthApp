import React, {useState, useEffect, useMemo} from 'react';
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import {otpManager} from '../services/otpManager';

interface OtpScreenProps {
  email: string;
  onLoginSuccess: () => void;
  onBack: () => void;
}

export const OtpScreen: React.FC<OtpScreenProps> = ({email, onLoginSuccess, onBack}) => {
  const [otp, setOtp] = useState('');
  const [remainingTime, setRemainingTime] = useState(60);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = otpManager.getRemainingTime(email);
      setRemainingTime(time);
      
      if (time === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [email]);

  const otpData = useMemo(() => otpManager.getOTPData(email), [email, remainingTime]);

  const handleVerifyOTP = () => {
    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter a 6-digit OTP');
      return;
    }

    const result = otpManager.validateOTP(email, otp);
    
    if (result.success) {
      onLoginSuccess();
    } else {
      Alert.alert('Verification Failed', result.message);
      setOtp('');
    }
  };

  const handleResendOTP = () => {
    const newOtp = otpManager.generateOTP(email);
    setOtp('');
    setRemainingTime(60);
    Alert.alert('OTP Resent', `Your new OTP is: ${newOtp}\n(For demo purposes only)`);
  };

  const isExpired = remainingTime === 0;
  const attemptsRemaining = otpData ? otpData.maxAttempts - otpData.attempts : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter OTP</Text>
      <Text style={styles.subtitle}>
        We've sent a 6-digit code to{'\n'}{email}
      </Text>

      <View style={styles.timerContainer}>
        <Text style={[styles.timer, isExpired && styles.timerExpired]}>
          {isExpired ? 'Expired' : `${remainingTime}s`}
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Enter 6-digit OTP"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
        editable={!isExpired && attemptsRemaining > 0}
      />

      {otpData && (
        <Text style={styles.attemptsText}>
          Attempts remaining: {attemptsRemaining}
        </Text>
      )}

      <TouchableOpacity
        style={[styles.button, (isExpired || attemptsRemaining === 0) && styles.buttonDisabled]}
        onPress={handleVerifyOTP}
        disabled={isExpired || attemptsRemaining === 0}>
        <Text style={styles.buttonText}>Verify OTP</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.resendButton} onPress={handleResendOTP}>
        <Text style={styles.resendText}>Resend OTP</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backText}>Back to Login</Text>
      </TouchableOpacity>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    color: '#666',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timer: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  timerExpired: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    fontSize: 24,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    textAlign: 'center',
    letterSpacing: 8,
  },
  attemptsText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resendButton: {
    padding: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  resendText: {
    color: '#007AFF',
    fontSize: 16,
  },
  backButton: {
    padding: 10,
    alignItems: 'center',
  },
  backText: {
    color: '#666',
    fontSize: 14,
  },
});
