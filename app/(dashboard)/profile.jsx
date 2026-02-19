import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import ThemedView from '../../components/ThemedView';
import ThemedText from '../../components/ThemedText';
import ThemedCard from '../../components/ThemedCard';
import Spacer from '../../components/Spacer';
import useUser from '../../hooks/useUser';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

const ProfileScreen = () => {
  const { logout, user } = useUser();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;

  const initial = user?.name
    ? user.name[0].toUpperCase()
    : user?.email
      ? user.email[0].toUpperCase()
      : '?';

  return (
    <ThemedView style={styles.container} safe>
      <ThemedText title style={styles.screenTitle}>Profile</ThemedText>

      <Spacer height={24} />

      {/* Avatar + Info Card */}
      <ThemedCard style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: Colors.primary }]}>
          <ThemedText style={styles.avatarText}>{initial}</ThemedText>
        </View>
        <View style={styles.userInfo}>
          {user?.name && (
            <ThemedText style={styles.userName}>{user.name}</ThemedText>
          )}
          <ThemedText style={styles.userEmail}>{user?.email}</ThemedText>
        </View>
      </ThemedCard>

      <Spacer height={32} />

      {/* Logout Button */}
      <TouchableOpacity
        style={[styles.logoutBtn, { borderColor: Colors.warning }]}
        onPress={logout}
        activeOpacity={0.75}
      >
        <Ionicons name="log-out-outline" size={20} color={Colors.warning} />
        <ThemedText style={[styles.logoutText, { color: Colors.warning }]}>
          Logout
        </ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 14,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 3,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.55,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});