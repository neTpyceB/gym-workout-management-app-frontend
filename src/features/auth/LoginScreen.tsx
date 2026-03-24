import { Pressable, StyleSheet, Text, View } from 'react-native';

type LoginScreenProps = {
  errorMessage: string | null;
  isSubmitting: boolean;
  onGooglePress: () => void | Promise<void>;
};

export function LoginScreen({ errorMessage, isSubmitting, onGooglePress }: LoginScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.device}>
        <Text style={styles.kicker}>Gym Sign-up</Text>
        <View style={styles.panel}>
          <Text accessibilityElementsHidden style={styles.backArrow}>
            ←
          </Text>
          <Text style={styles.title}>Sign Up</Text>
          <View style={styles.content}>
            <Text style={styles.copy}>
              Welcome! Manage, Track{'\n'}and Grow your Gym with{'\n'}WellVantage.
            </Text>
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={onGooglePress}
              style={[styles.button, isSubmitting ? styles.buttonDisabled : null]}
              testID="google-sign-in-button"
            >
              <Text style={styles.googleMark}>G</Text>
              <Text style={styles.buttonLabel}>
                {isSubmitting ? 'Continue with Google...' : 'Continue with Google'}
              </Text>
            </Pressable>
          </View>

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backArrow: {
    color: '#414141',
    fontSize: 28,
    fontWeight: '400',
    left: 18,
    lineHeight: 28,
    position: 'absolute',
    top: 18,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d8d8d8',
    borderRadius: 10,
    borderWidth: 1,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
    flexDirection: 'row',
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 18,
    width: 276,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonLabel: {
    color: '#333333',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  buttonRow: {
    alignItems: 'center',
    marginTop: 24,
  },
  content: {
    alignItems: 'center',
    marginTop: 188,
  },
  copy: {
    color: '#343434',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 31,
    textAlign: 'center',
  },
  device: {
    height: 844,
    position: 'relative',
    width: 390,
  },
  error: {
    color: '#c73f2f',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
    textAlign: 'center',
  },
  googleMark: {
    color: '#4285f4',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
    marginRight: 12,
  },
  kicker: {
    color: '#beb9b7',
    fontSize: 21,
    fontWeight: '400',
    left: 1,
    lineHeight: 28,
    position: 'absolute',
    top: 20,
  },
  panel: {
    backgroundColor: '#ffffff',
    height: 749,
    left: 0,
    position: 'absolute',
    top: 59,
    width: 390,
  },
  screen: {
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    flex: 1,
    justifyContent: 'flex-start',
    paddingVertical: 20,
  },
  title: {
    color: '#333333',
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 28,
    marginTop: 72,
    textAlign: 'center',
  },
});
