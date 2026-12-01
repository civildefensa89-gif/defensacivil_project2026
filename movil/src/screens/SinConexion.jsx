import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { TELEFONO_DC } from '../api/solicitudes';

// `RF19` aviso sin conexión. CLARO que la alerta NO se envió + teléfonos de emergencia.
// NO cola de envío, NO SMS prearmado (Inc3 Prompt 17). `no inventar`.
export default function SinConexion({ navigation }) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Tu alerta NO se envió.</Text>
      <Text style={styles.texto}>No hay conexión o no pudimos contactar a Defensa Civil. No guardamos tu alerta para enviarla después.</Text>

      <View style={styles.aviso}>
        <Text style={styles.avisoTitulo}>Si es una emergencia, llamá ahora:</Text>
        <Text style={styles.linea}>911</Text>
        <Text style={styles.linea}>Defensa Civil Tinogasta: {TELEFONO_DC}</Text>
      </View>

      <Pressable onPress={() => navigation.goBack()} style={styles.boton} accessibilityRole="button">
        <Text style={styles.botonTexto}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, backgroundColor: colores.fondo, justifyContent: 'center', gap: 12 },
  titulo: { fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 22, color: colores.error, textAlign: 'center' },
  texto: { color: colores.texto, textAlign: 'center' },
  aviso: { backgroundColor: colores.arena, borderRadius: radio, padding: 12 },
  avisoTitulo: { fontFamily: tipografias.titulos, fontWeight: '700', color: colores.texto },
  linea: { color: colores.texto, marginTop: 4, fontFamily: tipografias.titulos, fontWeight: '600' },
  boton: { backgroundColor: colores.error, borderRadius: radio, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700' },
});
