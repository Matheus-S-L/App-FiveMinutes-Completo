import NavigationStack from './url/navigation/NavigationStack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationStack />
    </SafeAreaProvider>
  );
}
