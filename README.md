# Passwordless Authentication - React Native Expo

A React Native application implementing passwordless authentication using Email + OTP with session tracking.

## 🚀 Quick Start

```bash
cd PasswordlessAuthApp
npx expo start
```

Then:
- **Scan QR code** with Expo Go app (easiest method)
- Press **`a`** for Android emulator
- Press **`w`** for web browser
- Press **`i`** for iOS simulator (macOS only)

## 📱 How to Test

1. **Login Screen**: Enter `test@example.com`
2. **Send OTP**: Tap button → Alert shows 6-digit code
3. **Enter OTP**: Type the code (you have 60 seconds, 3 attempts)
4. **Session Screen**: See live timer counting session duration
5. **Logout**: Return to login screen

## 📁 Project Structure

```
src/
├── screens/
│   ├── LoginScreen.tsx       # Email input screen
│   ├── OtpScreen.tsx         # OTP verification with countdown
│   └── SessionScreen.tsx     # Active session display
├── hooks/
│   └── useSessionTimer.ts    # Custom hook for session duration
├── services/
│   ├── otpManager.ts         # OTP generation and validation
│   └── analytics.ts          # Event logging service
└── types/
    └── auth.ts               # TypeScript interfaces
```

## 🔐 OTP Logic and Expiry Handling

### OTP Generation
- Creates a random 6-digit code using `Math.floor(100000 + Math.random() * 900000)`
- Stores OTP data per email in an email-keyed object
- Sets expiry timestamp as `Date.now() + 60000` (60 seconds from now)
- Initializes attempts counter to 0

### OTP Validation Flow
The validation checks happen in this order:

1. **OTP Exists**: Check if OTP was generated for this email
2. **Not Expired**: Compare `Date.now()` with stored `expiresAt` timestamp
3. **Attempts Available**: Check if `attempts < maxAttempts` (3)
4. **Code Matches**: Compare input with stored code

If any check fails, appropriate error message is returned.

### Expiry Mechanism
- **Timestamp-based**: Stores absolute expiry time, not duration
- **Why?** Prevents issues with paused timers or background state
- **Countdown**: UI polls `getRemainingTime()` every second
- **Cleanup**: Timer interval is cleared on component unmount

### Resend Logic
- Generates completely new OTP
- Invalidates old OTP by replacing it in store
- Resets attempts counter to 0
- Resets expiry to 60 seconds from now

## 📊 Data Structures

### OTPData Interface
```typescript
interface OTPData {
  code: string;          // 6-digit OTP
  expiresAt: number;     // Unix timestamp (milliseconds)
  attempts: number;      // Current attempt count
  maxAttempts: number;   // Maximum allowed (3)
}
```

### OTPStore Structure
```typescript
interface OTPStore {
  [email: string]: OTPData;
}
```

**Example:**
```typescript
{
  "user@example.com": {
    code: "123456",
    expiresAt: 1708000060000,
    attempts: 0,
    maxAttempts: 3
  }
}
```

### Why This Structure?

1. **Email-keyed object**: O(1) lookup, natural user isolation
2. **Timestamp for expiry**: Absolute time prevents drift issues
3. **Attempts in data**: Enables proper validation flow
4. **Immutable replacement**: Resend completely replaces old OTP

## 🔌 External SDK Integration

### Choice: Custom Analytics Service

I implemented a **custom analytics service** instead of Firebase/Sentry because:

1. **No External Dependencies**: Works immediately without API keys
2. **Demonstrates Understanding**: Shows logging pattern implementation
3. **Easy to Swap**: Can replace with any real SDK later
4. **Assignment Focus**: Keeps focus on React Native logic, not SDK setup

### Events Logged

- `OTP_GENERATED` - When OTP is created (includes email, expiry)
- `OTP_VALIDATION_SUCCESS` - Successful login (includes email)
- `OTP_VALIDATION_FAILURE` - Failed validation (includes reason, remaining attempts)
- `LOGOUT` - User logs out (includes email, session duration)

### Implementation

```typescript
class AnalyticsService {
  private logs: Array<{event: string; timestamp: number; data?: any}> = [];

  log(event: string, data?: any) {
    const logEntry = {event, timestamp: Date.now(), data};
    this.logs.push(logEntry);
    console.log('[Analytics]', event, data);
  }
}
```

All events are logged to console for debugging and stored in memory.

## ⚛️ React Hooks Usage

### useState
- Component-local state (email, OTP input, countdown)
- Screen navigation state in App.tsx

### useEffect
- OTP countdown timer (polls every second)
- Session duration timer (updates every second)
- **Cleanup**: All intervals cleared on unmount

### useRef
- Stores interval reference without causing re-renders
- Prevents interval recreation on component updates

### useMemo
- Caches OTP data lookup
- Re-computes only when email or remaining time changes

### Custom Hook: useSessionTimer
```typescript
export const useSessionTimer = (startTime: number) => {
  const [duration, setDuration] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setDuration(elapsed);
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startTime]);

  return {duration, formattedDuration: formatDuration(duration)};
};
```

**Key Features:**
- useRef prevents interval recreation
- Cleanup function prevents memory leaks
- Dependency array `[startTime]` allows timer reset
- Calculates from startTime to prevent drift

## 🎯 Edge Cases Handled

- ✅ **Expired OTP**: Timer shows "Expired", verify button disabled
- ✅ **Incorrect OTP**: Shows remaining attempts, clears input
- ✅ **Max Attempts**: Disables verify button, prompts resend
- ✅ **Resend OTP**: Invalidates old, resets attempts and timer
- ✅ **Email Validation**: Regex check before sending OTP
- ✅ **Empty Inputs**: Validation alerts before processing
- ✅ **Background/Foreground**: Timer continues correctly

## 🧠 What GPT Helped With vs What I Understood

### GPT Assisted With:
- Expo project setup command
- TypeScript interface boilerplate
- StyleSheet suggestions for UI
- README structure and formatting

### I Understood and Implemented:
- **OTP Logic**: Complete validation flow with expiry and attempts
- **Data Architecture**: Email-keyed storage with timestamp-based expiry
- **Timer Implementation**: useRef + useEffect with proper cleanup
- **State Management**: Component state flow and prop drilling
- **Edge Cases**: All validation scenarios and error handling
- **Analytics Pattern**: Event logging abstraction
- **React Hooks**: Proper usage with correct dependencies
- **TypeScript**: Interface design and type safety

## 🏗️ Architecture Decisions

### 1. Service Layer Pattern
- **OTPManager**: Singleton class encapsulating OTP logic
- **Analytics**: Centralized logging service
- **Why?** Separates business logic from UI

### 2. No Redux
- App is small (3 screens)
- State is mostly local
- Service layer handles shared state
- Simpler to understand

### 3. Timestamp-Based Expiry
- Stores absolute time, not duration
- Validation: `Date.now() > expiresAt`
- No issues with paused timers

### 4. Custom Hook for Timer
- Encapsulates timer logic
- Reusable across components
- Proper cleanup built-in

## 🧪 Testing Checklist

- [ ] Email validation works
- [ ] OTP generates and displays
- [ ] Countdown timer works (60s → 0s)
- [ ] Wrong OTP shows remaining attempts
- [ ] 3 wrong attempts disables button
- [ ] Resend OTP resets everything
- [ ] Correct OTP logs in
- [ ] Session timer updates every second
- [ ] Logout returns to login
- [ ] No console errors
- [ ] No memory leaks

## 📦 Tech Stack

- React Native (Expo)
- TypeScript
- Functional components only
- Hooks: useState, useEffect, useRef, useMemo
- No Redux (simple state management)

## 🚀 Deployment

This is a demo app. For production:
- Add backend API for OTP delivery
- Integrate real analytics (Firebase/Sentry)
- Add AsyncStorage for session persistence
- Implement rate limiting
- Add biometric authentication
- Use secure storage for tokens

## 📝 Notes

- OTP shown in alert (no backend required)
- Analytics logs to console
- All validation is client-side
- Session doesn't persist on app restart
- Production-ready architecture, demo-level implementation

## 🎓 Key Learnings

1. **Memory Management**: Proper useEffect cleanup prevents leaks
2. **Timer Patterns**: useRef + setInterval + cleanup
3. **Data Structures**: Email-keyed objects for O(1) lookup
4. **Validation Flow**: Sequential checks with early returns
5. **State Management**: When to use local vs shared state

---

**Built with React Native, TypeScript, and best practices** 🎉
