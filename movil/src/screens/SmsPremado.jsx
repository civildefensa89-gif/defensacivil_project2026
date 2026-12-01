import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import { useState } from 'react';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { TELEFONO_DC } from '../api/solicitudes';

// `RF21`. SMS prearmado con `expo-sms`: tipo de emergencia + coordenadas, cuando no hay datos móviles. `no inventar`. `no reemplaza al 911`.
export default function SmsPremado({ route }) {
  const tipo = route.params?.tipo ?? 'OTRO';
  const [lat, setLat] = useState(route.params?.latitud ?? '');
  const [lng, setLng] = useState(route.params?.longitud ?? '');

  async function abrirSMS() {
    try {
      if (lat === '' || lng === '') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') { const p = await Location.getCurrentPositionAsync({}); setLat(p.coords.latitude.toFixed(6)); setLng(p.coords.longitude.toFixed(6)); }
      }
      const disponible = await SMS.isAvailableAsync();
      if (!disponible) return;
      const mensaje = `[SIG-DC] ${tipo} · ubicación ${lat || '?'},${lng || '?'}`;
      await SMS.sendSMSAsync([TELEFONO_DC], mensaje); // tipo + coordenadas; `no inventar`
    } catch { /* no rompe */ }
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>SMS prearmado</Text>
      <Text style={styles.texto}>Si no hay datos móviles, abrí el SMS con el tipo de emergencia y tus coordenadas. `NO reemplaza al 911`. Defensa Civil: {TELEFONO_DC}</Text>
      <Pressable onPress={abrirSMS} style={styles.boton} accessibilityRole="button"><Text style={styles.botonTexto}>Abrir SMS</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, backgroundColor: colores.fondo, justifyContent: 'center', gap: 12 },
  titulo: { fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 18, color: colores.texto, textAlign: 'center' },
  texto: { color: colores.texto, textAlign: 'center' },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: 56, justifyContent: 'center', alignItems: 'center' },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700' },
});
