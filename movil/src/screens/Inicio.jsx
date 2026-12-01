import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { colores, tipografias, radio, ALTO_BOTON_ALERTA, tamanoMinimoTactil } from '../theme';
import { TELEFONO_DC } from '../api/solicitudes';

// Inicio. Botón grande «Enviar alerta» (rojo, ancho completo, alto mínimo 56px) + teléfonos de emergencia. `06`.
export default function Inicio({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <View style={styles.header}>
        <Text style={styles.titulo}>SIG-DC · Defensa Civil Tinogasta</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate('NuevaAlerta')}
        accessibilityRole="button"
        accessibilityLabel="Enviar alerta"
        style={({ pressed }) => [styles.botonAlerta, pressed && styles.pressed]}
      >
        <Text style={styles.botonAlertaTexto}>ENVIAR ALERTA</Text>
      </Pressable>

      {/* visible `no reemplaza al 911` + teléfonos de emergencia (`01-CONTEXTO`, `10-SEGURIDAD`, `no inventar`) */}
      <View style={styles.aviso}>
        <Text style={styles.avisoTitulo}>Si es una emergencia, llamá al 911.</Text>
        <Text style={styles.avisoTexto}>Este sistema NO reemplaza al 911 ni a otros servicios.</Text>
        <Text style={styles.avisoTexto}>Defensa Civil Tinogasta: {TELEFONO_DC}</Text>
      </View>

      <Pressable onPress={() => navigation.navigate('Seguimiento')} style={styles.botonSecundario} accessibilityRole="button">
        <Text style={styles.botonSecundarioTexto}>Consultar seguimiento</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flexGrow: 1, padding: 16, backgroundColor: colores.fondo, gap: 16 },
  header: { alignItems: 'center', paddingVertical: 8 },
  titulo: { fontFamily: tipografias.titulos, fontWeight: '700', color: colores.texto, fontSize: 18, textAlign: 'center' },
  botonAlerta: { backgroundColor: colores.error, borderRadius: radio, minHeight: ALTO_BOTON_ALERTA, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  botonAlertaTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 18 },
  pressed: { opacity: 0.85 },
  aviso: { backgroundColor: colores.arena, borderRadius: radio, padding: 12 },
  avisoTitulo: { fontFamily: tipografias.titulos, fontWeight: '700', color: colores.texto },
  avisoTexto: { color: colores.texto, marginTop: 4 },
  botonSecundario: { borderColor: colores.primario, borderWidth: 1, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  botonSecundarioTexto: { color: colores.primario, fontFamily: tipografias.titulos, fontWeight: '600' },
});
