import { LogManager } from '@maplibre/maplibre-react-native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TrajectoryAppContainer } from './src/container/TrajectoryAppContainer';

// Tile requests cancelled by panning / zooming are logged as warnings; they are
// expected and only clutter the dev overlay.
LogManager.setLogLevel('error');

const App = () => (
  <SafeAreaProvider>
    {/* Edge-to-edge: the screens pad themselves with the safe-area insets. */}
    <StatusBar barStyle="dark-content" />
    <TrajectoryAppContainer />
  </SafeAreaProvider>
);

export default App;
