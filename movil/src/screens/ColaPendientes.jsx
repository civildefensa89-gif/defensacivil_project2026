import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, FlatList } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { leerCola, quitarDeCola } from '../storage/colaEnvio';
import { enviarAlerta } from '../api/solicitudes';

// Cola de envío pendiente (RF20). "pendiente, no recibida". Envía sola al volver la señal; borra al enviar. 
// Mínimo de datos; NO datos sensibles personas asistidas. `no inventar`.
export default function ColaPendientes() {
  const [cola, setCola] = useState([]);

  const recargar = useCallback(async () => setCola(await leerCola()), []);
  useEffect(() => { recargar(); }, [recargar]);

  const flush = useCallback(async () => {
    const items = await leerCola();
    for (const item of items) {
      try {
        await enviarAlerta(item.payload); // reenvío
        await quitarDeCola(item.id); // borrar al enviarla
      } catch { /* sigue pendiente */ }
    }
    await recargar();
  }, [recargar]);

  // al volver la señal, enviar sola
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) flush();
    });
    return () => unsub();
  }, [flush]);

  return (
    <View style={styles.contenedor}>
      <Pressable onPress={flush} style={styles.boton} accessibilityRole="button"><Text style={styles.botonTexto}>Enviar pendientes</Text></Pressable>
      <FlatList
        data={cola}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.texto}>No hay alertas pendientes.</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.estado}>pendiente, no recibida</Text>
            <Text style={styles.texto}>{item.payload?.tipo_emergencia} · {item.payload?.descripcion}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, backgroundColor: colores.fondo },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '600' },
  item: { backgroundColor: colores.arena, borderRadius: radio, padding: 12, marginBottom: 8 },
  estado: { fontFamily: tipografias.titulos, fontWeight: '700', color: colores.error },
  texto: { color: colores.texto, marginTop: 4 },
});
