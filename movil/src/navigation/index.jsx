import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colores, tipografias } from '../theme';
import Inicio from '../screens/Inicio.jsx';
import NuevaAlerta from '../screens/NuevaAlerta.jsx';
import Confirmacion from '../screens/Confirmacion.jsx';
import Seguimiento from '../screens/Seguimiento.jsx';
import SinConexion from '../screens/SinConexion.jsx';

const Stack = createNativeStackNavigator();

// React Navigation. `no inventar`. Ingreso del personal / Nueva acta = Inc3 (Prompt 17). Sin cola/SMS.
export function Navegacion() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colores.acento }, // encabezado app; texto oscuro, nunca blanco sobre naranja
          headerTintColor: colores.texto,
          headerTitleStyle: { fontFamily: tipografias.titulos, fontWeight: '700' },
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        <Stack.Screen name="Inicio" component={Inicio} options={{ title: 'SIG-DC' }} />
        <Stack.Screen name="NuevaAlerta" component={NuevaAlerta} options={{ title: 'Nueva alerta' }} />
        <Stack.Screen name="Confirmacion" component={Confirmacion} options={{ title: 'Alerta enviada' }} />
        <Stack.Screen name="Seguimiento" component={Seguimiento} options={{ title: 'Seguimiento' }} />
        <Stack.Screen name="SinConexion" component={SinConexion} options={{ title: 'Sin conexión' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default Navegacion;
