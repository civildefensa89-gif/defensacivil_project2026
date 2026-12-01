import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { TELEFONO_DC } from '../api/solicitudes';

// Confirmación con el código de seguimiento. (`IDENTIDAD-MARCA`: "Recibimos tu alerta. Tu código es SOL-XXXXXX.")
export default function Confirmacion({ route, navigation }) {
  const { codigo } = route.params ?? {};
  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Recibimos tu alerta.</Text>
      <Text style={styles.sub}>Tu código es</Text>
      <Text style={styles.codigo}>{codigo ?? '—'}</Text>

      <Pressable onPress={() => navigation.navigate('Seguimiento', { codigo })} style={styles.boton} accessibilityRole="button">
        <Text style={styles.botonTexto}>Ver seguimiento</Text>
      </Pressable>
      <Pressable onPress={() => navigation.navigate('Inicio')} style={styles.botonSecundario} accessibilityRole="button">
        <Text style={styles.botonSecundarioTexto}>Volver al inicio</Text>
      </Pressable>

      <Text style={styles.hint}>Si es una emergencia, llamá al 911. Este sistema NO reemplaza al 911. Defensa Civil: {TELEFONO_DC}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, backgroundColor: colores.fondo, alignItems: 'center', justifyContent: 'center', gap: 12 },
  titulo: { fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 20, color: colores.texto, textAlign: 'center' },
  sub: { color: colores.textoSuave },
  codigo: { fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 28, color: colores.primario },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, marginTop: 8 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '600' },
  botonSecundario: { borderColor: colores.primario, borderWidth: 1, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  botonSecundarioTexto: { color: colores.primario, fontFamily: tipografias.titulos, fontWeight: '600' },
  hint: { color: colores.textoSuave, fontSize: 12, textAlign: 'center', marginTop: 12 },
});
