import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { colores, tipografias, radio, tamanoMinimoTactil } from '../theme';
import { loginPersonal } from '../api/personal';
import { guardarToken } from '../storage/sesionPersonal';

// `RF29`. Ingreso discreto del personal. `no inventar`. token `expo-secure-store`. `no clave_hash`. Servidor valida.
export default function PersonalLogin({ navigation }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit() {
    setError(''); setEnviando(true);
    try {
      const { token } = await loginPersonal(usuario.trim(), clave);
      await guardarToken(token);
      navigation.navigate('NuevaActaMovil');
    } catch { setError('Usuario o contraseña incorrectos.'); }
    finally { setEnviando(false); }
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Ingreso del personal</Text>
      <TextInput value={usuario} onChangeText={setUsuario} placeholder="Usuario" autoCapitalize="none" style={styles.input} />
      <TextInput value={clave} onChangeText={setClave} placeholder="Contraseña" secureTextEntry style={styles.input} />
      {error ? <Text style={styles.error} role="alert">{error}</Text> : null}
      <Pressable onPress={onSubmit} disabled={enviando} style={styles.boton} accessibilityRole="button"><Text style={styles.botonTexto}>{enviando ? 'Entrando…' : 'Entrar'}</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, backgroundColor: colores.fondo, justifyContent: 'center', gap: 10 },
  titulo: { fontFamily: tipografias.titulos, fontWeight: '700', fontSize: 18, color: colores.texto, textAlign: 'center', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: colores.neutro, borderRadius: radio, padding: 10, minHeight: tamanoMinimoTactil, backgroundColor: colores.superficie, color: colores.texto },
  boton: { backgroundColor: colores.primario, borderRadius: radio, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  botonTexto: { color: colores.blanco, fontFamily: tipografias.titulos, fontWeight: '700' },
  error: { color: colores.error, textAlign: 'center' },
});
