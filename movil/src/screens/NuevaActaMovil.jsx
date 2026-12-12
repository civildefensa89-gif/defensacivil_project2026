import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { listarTiposEventoMovil } from '../api/actasMovil';
import { crearActaMovil } from '../api/personal';

// `RF29`. Nueva acta desde el celular reutilizando API de actas. `no inventar`. `canal_registro=MOVIL`. `no datos sensibles personas asistidas`.
// (Personas asistidas NO se guardan en el celular. `no inventar`.) Servidor valida permisos.
export default function NuevaActaMovil({ navigation }) {
  const [tipos, setTipos] = useState([]);
  const [tipoEventoId, setTipoEventoId] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { listarTiposEventoMovil().then(setTipos).catch(() => {}); }, []);

  async function usarUbicacion() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const pos = await Location.getCurrentPositionAsync({});
    setLatitud(pos.coords.latitude.toFixed(6)); setLongitud(pos.coords.longitude.toFixed(6));
  }

  async function onSubmit() {
    setError('');
    if (!tipoEventoId) { setError('Elegí tipo de evento.'); return; }
    if (!descripcion.trim() || !localidad.trim()) { setError('Faltan descripción y localidad.'); return; }
    setEnviando(true);
    try {
      await crearActaMovil({
        fecha_hora: new Date().toISOString(), tipo_evento_id: tipoEventoId, descripcion: descripcion.trim(), localidad: localidad.trim(),
        latitud: latitud === '' ? null : Number(latitud), longitud: longitud === '' ? null : Number(longitud),
      });
      navigation.navigate('Inicio');
    } catch { setError('No pudimos guardar el acta. Servidor valida permisos.'); }
    finally { setEnviando(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.label}>Tipo de evento</Text>
      <View style={styles.chips}>{tipos.map((t) => <Pressable key={t.id} onPress={() => setTipoEventoId(t.id)} style={[styles.chip, tipoEventoId === t.id && styles.chipActivo]}><Text style={tipoEventoId === t.id ? styles.chipTextoActivo : styles.chipTexto}>{t.nombre}</Text></Pressable>)}</View>
      <TextInput value={descripcion} onChangeText={setDescripcion} placeholder="Descripción" multiline style={[styles.input, { minHeight: 70 }]} />
      <TextInput value={localidad} onChangeText={setLocalidad} placeholder="Localidad" style={styles.input} />
      <Pressable onPress={usarUbicacion} style={styles.botonSec}><Text style={styles.botonSecTexto}>Usar mi ubicación</Text></Pressable>
      {error ? <Text style={styles.error} role="alert">{error}</Text> : null}
      <Pressable onPress={onSubmit} disabled={enviando} style={styles.boton}><Text style={styles.botonTexto}>{enviando ? 'Guardando…' : 'Guardar acta'}</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 16, backgroundColor: colores.fondo, gap: 8 },
  label: { fontFamily: tipografias.titulos, fontWeight: '600', color: colores.texto },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colores.primario, borderRadius: radio, paddingHorizontal: 10, paddingVertical: 8, minHeight: tamanoMinimoTactil, justifyContent: 'center' },
  chipActivo: { backgroundColor: colores.primario },
  chipTexto: { color: colores.primario, fontSize: 12 }, chipTextoActivo: { color: colores.blanco, fontSize: 12 },
  input: { borderWidth: 1, borderColor: colores.neutro, borderRadius: radio, padding: 10, minHeight: tamanoMinimoTactil, backgroundColor: colores.superficie, color: colores.texto },
  botonSec: { borderColor: colores.primario, borderWidth: 1, borderRadius: radio, minHeight: tamanoMinimoTactil, justifyContent: 'center', alignItems: 'center' },
  botonSecTexto: { color: colores.primario, fontFamily: tipografias.titulos, fontWeight: '600' },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700' },
  error: { color: colores.error },
});
