import { useAuth, useUser } from '@clerk/expo';
import { AuthView, UserButton } from '@clerk/expo/native-components';
import { View, Text } from 'react-native';
export default function Home() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  if (!isSignedIn) return <AuthView />;
  return (
    <View>
      <Text>Welcome, {user?.primaryEmailAddress?.emailAddress}</Text>
      <UserButton />
    </View>
  );
}
