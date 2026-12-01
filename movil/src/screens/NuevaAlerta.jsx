import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Switch, ActivityIndicator } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import * as Location from 'expo-location';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { enviarAlerta, TELEFONO_DC } from '../api/solicitudes';

const TIPOS = ['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO'];

// Nueva alerta (RF11): tipo, ubicación expo-location (+manual), descripción, nombre, teléfono, "hay personas en riesgo".
// `RF19`: si no hay conexión, NO se envía -> aviso claro + teléfonos. NO cola, NO SMS (Inc3). `no inventar`.
export default function NuevaAlerta({ navigation }) {
  const [tipo, setTipo] = useState('OTRO');
  const [descripcion, setDescripcion] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [direccion, setDireccion] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [hayPersonas, setHayPersonas] = useState(false);
  const [ubicando, setUbicando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function usarUbicacion() {
    setError('');
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { setError('No diste permiso de ubicación. Escribí la dirección manual.'); return; }
    setUbicando(true);
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLatitud(pos.coords.latitude.toFixed(6));
      setLongitud(pos.coords.longitude.toFixed(6));
    } catch { setError('No pudimos obtener tu ubicación. Escribí la dirección manual.'); }
    finally { setUbicando(false); }
  }

  async function onEnviar() {
    setError('');
    if (!descripcion.trim()) { setError('Falta indicar la emergencia.'); return; }
    if (!nombre.trim() || !telefono.trim()) { setError('Faltan nombre y teléfono.'); return; }

    // RF19: detectar falta de conexión. Si no hay internet, NO se envía. NO cola. NO SMS.
    const net = await NetInfo.fetch();
    const conectado = net.isConnected === true && net.isInternetReachable !== false;
    if (!conectado) {
      navigation.navigate('SinConexion'); // aviso claro "NO se envió" + teléfonos
      return;
    }

    setEnviando(true);
    try {
      const r = await enviarAlerta({
        tipo_emergencia: tipo, descripcion: descripcion.trim(), localidad: localidad.trim() || null, direccion: direccion.trim() || null,
        latitud: latitud === '' ? null : Number(latitud), longitud: longitud === '' ? null : Number(longitud),
        nombre: nombre.trim(), telefono: telefono.trim(), hay_personas_en_riesgo: hayPersonas,
      });
      navigation.navigate('Confirmacion', { codigo: r.codigo_seguimiento });
    } catch {
      // si falla el envío, NO se dice que se envió; NO cola
      navigation.navigate('SinConexion');
    } finally { setEnviando(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      {/* tipo de emergencia */}
      <Text style={styles.label}>Tipo de emergencia</Text>
      <View style={styles.chips}>
        {TIPOS.map((t) => (
          <Pressable key={t} onPress={() => setTipo(t)} style={[styles.chip, tipo === t && styles.chipActivo]} accessibilityRole="button">
            <Text style={[styles.chipTexto, tipo === t && styles.chipTextoActivo]}>{t}</Text>
          </Pressable>
        ))}
      </View>

      {/* ubicación expo-location + manual */}
      <Pressable onPress={usarUbicacion} style={styles.botonSecundario} accessibilityRole="button">
        <Text style={styles.botonSecundarioTexto}>{ubicando ? 'Obteniendo ubicación…' : 'Usar mi ubicación'}</Text>
      </Pressable>
      <Text style={styles.hint}>o escribí la dirección manual:</Text>
      <Campo label="Dirección o referencia" value={direccion} onChangeText={setDireccion} />
      <Campo label="Localidad" value={localidad} onChangeText={setLocalidad} />
      <Campo label="Latitud" value={latitud} onChangeText={setLatitud} keyboardType="numeric" />
      <Campo label="Longitud" value={longitud} onChangeText={setLongitud} keyboardType="numeric" />

      <Campo label="¿Qué está pasando?" value={descripcion} onChangeText={setDescripcion} multiline />
      <Campo label="Tu nombre" value={nombre} onChangeText={setNombre} />
      <Campo label="Tu teléfono" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" />

      <View style={styles.switchRow}>
        <Text style={styles.label}>Hay personas en riesgo</Text>
        <Switch value={hayPersonas} onValueChange={setHayPersonas} trackColor={{ true: colores.error, false: colores.neutro }} />
      </View>

      {error ? <Text style={styles.error} role="alert">{error}</Text> : null}

      <Pressable onPress={onEnviar} disabled={enviando} style={styles.botonAlerta} accessibilityRole="button">
        {enviando ? <ActivityIndicator color={colores.blanco} /> : <Text style={styles.botonAlertaTexto}>Enviar alerta</Text>}
      </Pressable>

      <Text style={styles.hint}>Si es una emergencia, llamá al 911. Este sistema NO reemplaza al 911. Defensa Civil: {TELEFONO_DC}</Text>
    </ScrollView>
  );
}

function Campo(props) {
  return (
    <View style={styles.campo}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        {...props}
        label={undefined}
        style={[styles.input, props.multiline && styles.inputMulti]}
        placeholderTextColor={colores.textoSuave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 16, backgroundColor: colores.fondo, gap: 8 },
  label: { fontFamily: tipografias.titulos, fontWeight: '600', color: colores.texto, marginTop: 8 },
  hint: { color: colores.textoSuave, fontSize: 12 },
  campo: { marginTop: 4 },
  input: { borderWidth: 1, borderColor: colores.neutro, borderRadius: radio, padding: 10, minHeight: tamanoMinimoTactil, backgroundColor: colores.superficie, color: colores.texto },
  inputMulti: { minHeight: 80, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colores.primario, borderRadius: radio, paddingHorizontal: 10, paddingVertical: 8, minHeight: tamanoMinimoTactil, justifyContent: 'center' },
  chipActivo: { backgroundColor: colores.primario },
  chipTexto: { color: colores.primario, fontSize: 12 },
  chipTextoActivo: { color: colores.blanco },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  botonSecundario: { borderColor: colores.primario, borderWidth: 1, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  botonSecundarioTexto: { color: colores.primario, fontFamily: tipografias.titulos, fontWeight: '600' },
  botonAlerta: { backgroundColor: colores.error, borderRadius: radio, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  botonAlertaTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 16 },
  error: { color: colores.error, marginTop: 8 },
});
