import { Stack } from 'expo-router';
import "expo-router/entry";

const Layout = () => {
  return (
    <Stack>
        <Stack.Screen
            name="index"
            options={{
                headerShown: false
            }}
        />
        <Stack.Screen
            name="home/index"
            options={{
                headerShown: false
            }}
        />
    </Stack>
  )
}

export default Layout