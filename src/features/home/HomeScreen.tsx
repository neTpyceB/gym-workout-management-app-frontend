import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AuthenticatedUser } from '../auth/auth-store';

type HomeScreenProps = {
  onSignOut: () => void;
  user: AuthenticatedUser;
};

export function HomeScreen({ onSignOut, user }: HomeScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.panel}>
        <Text style={styles.eyebrow}>Authenticated</Text>
        <Text style={styles.title}>Welcome, {user.name}</Text>
        <Text style={styles.copy}>
          Signed in as {user.email} with the {user.role} role.
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={onSignOut}
          style={styles.button}
          testID="sign-out-button"
        >
          <Text style={styles.buttonLabel}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#18332c',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  copy: {
    color: '#476157',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  eyebrow: {
    color: '#375347',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    maxWidth: 420,
    padding: 28,
    width: '100%',
  },
  screen: {
    alignItems: 'center',
    backgroundColor: '#f6f1e8',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#132822',
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 38,
    marginBottom: 12,
  },
});
