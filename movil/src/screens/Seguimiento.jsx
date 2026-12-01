import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { consultarEstado } from '../api/solicitudes';

// Pantalla de seguimiento. `GET /api/publico/solicitudes/:codigo` SOLO estado + fecha. `no inventar`.
export default function Seguimiento({ route }) {
  const [codigo, setCodigo] = useState(route.params?.codigo ?? '');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function onConsultar() {
    setError(''); setResultado(null); setCargando(true);
    try { setResultado(await consultarEstado(codigo.trim())); }
    catch { setError('No encontramos ese código.'); }
    finally { setCargando(false); }
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.label}>Código de seguimiento</Text>
      <TextInput value={codigo} onChangeText={setCodigo} placeholder="SOL-XXXXXX" autoCapitalize="characters" style={styles.input} />
      <Pressable onPress={onConsultar} disabled={cargando} style={styles.boton} accessibilityRole="button">
        {cargando ? <ActivityIndicator color={colores.blanco} /> : <Text style={styles.botonTexto}>Consultar</Text>}
      </Pressable>
      {error ? <Text style={styles.error} role="alert">{error}</Text> : null}
      {resultado ? (
        <View style={styles.resultado}>
          <Text style={styles.estado}>{resultado.estado}</Text>
          <Text style={styles.fecha}>{new Date(resultado.fecha).toLocaleString('es-AR')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, backgroundColor: colores.fondo },
  label: { fontFamily: tipografias.titulos, fontWeight: '600', color: colores.texto, marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colores.neutro, borderRadius: radio, padding: 10, minHeight: tamanoMinimoTactil, backgroundColor: colores.superficie, color: colores.texto },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '600' },
  error: { color: colores.error, marginTop: 8 },
  resultado: { marginTop: 16, backgroundColor: colores.superficie, borderRadius: radio, padding: 12 },
  estado: { fontFamily: tipografias.titulos, fontWeight: '700', color: colores.texto, fontSize: 18 },
  fecha: { color: colores.textoSuave, marginTop: 4 },
});
