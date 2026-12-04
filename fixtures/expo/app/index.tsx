import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
export default function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [signedIn, setSignedIn] = useState(false);
  if (signedIn) return <View><Text>Welcome back, {email}</Text></View>;
  return (<View>
    <Text accessibilityRole="header">Log in</Text>
    <TextInput accessibilityLabel="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
    <TextInput accessibilityLabel="Password" value={password} onChangeText={setPassword} secureTextEntry />
    <Pressable accessibilityRole="button" onPress={() => email && password.length >= 8 && setSignedIn(true)}><Text>Log in</Text></Pressable>
  </View>);
}
