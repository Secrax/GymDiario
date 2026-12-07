import { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  eliminarRegistroCorporal,
  guardarRegistroCorporal,
  type RegistroCorporal,
} from '@/db/repo';
import { desdeISO, fechaCorta, hoyISO } from '@/utils/fecha';
import { formatoKg, formatoNum, numATexto, parseNum } from '@/utils/numeros';
import { useTema } from '@/theme/TemaContext';
import { Boton, BotonIcono, Entrada, Fila, Stat, Tarjeta, Texto, Vacio } from './ui';
import { GraficoLinea } from './Graficos';

const MS_DIA = 86_400_000;

/** Calcula el promedio móvil real de los últimos 7 días calendario para cada registro. */
function calcularPromedio7d(registros: RegistroCorporal[]): number[] {
  const tiempos = registros.map((r) => desdeISO(r.fecha).getTime());
  return registros.map((_, i) => {
    const tActual = tiempos[i];
    let suma = 0;
    let count = 0;
    for (let j = i; j >= 0; j--) {
      if (tActual - tiempos[j] <= 6 * MS_DIA) {
        suma += registros[j].peso_kg;
        count++;
      } else {
        break;
      }
    }
    return count > 0 ? Math.round((suma / count) * 10) / 10 : registros[i].peso_kg;
  });
}

function parseMedidaOpcional(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  const n = parseNum(t);
  return !Number.isNaN(n) && n > 0 ? n : null;
}

export function SeccionPesoCorporal({
  registros,
  onRecargar,
}: {
  registros: RegistroCorporal[];
  onRecargar: () => void;
}) {
  const db = useSQLiteContext();
  const { c } = useTema();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 16) + 8;

  const [modal, setModal] = useState(false);
  const [verTodos, setVerTodos] = useState(false);
  const [mostrarMedidas, setMostrarMedidas] = useState(false);

  const [editId, setEditId] = useState<number | null>(null);
  const [fecha, setFecha] = useState(hoyISO());
  const [pesoTxt, setPesoTxt] = useState('');
  const [cinturaTxt, setCinturaTxt] = useState('');
  const [brazoTxt, setBrazoTxt] = useState('');
  const [piernaTxt, setPiernaTxt] = useState('');
  const [pechoTxt, setPechoTxt] = useState('');
  const [notas, setNotas] = useState('');

  const { datosGrafico, tendencia, ultimo, promedioActual, deltaTexto } = useMemo(() => {
    const rec = registros.slice(-30);
    const proms = calcularPromedio7d(rec);
    const ult = rec.length > 0 ? rec[rec.length - 1] : null;
    const promUlt = proms.length > 0 ? proms[proms.length - 1] : null;

    let delta = '—';
    if (proms.length >= 2) {
      const diff = Math.round((proms[proms.length - 1] - proms[0]) * 10) / 10;
      const signo = diff > 0 ? '+' : '';
      delta = `${signo}${formatoNum(diff, 1)} kg`;
    }

    return {
      datosGrafico: rec.map((r) => ({
        etiqueta: fechaCorta(r.fecha).slice(0, 5),
        valor: r.peso_kg,
      })),
      tendencia: proms,
      ultimo: ult,
      promedioActual: promUlt,
      deltaTexto: delta,
    };
  }, [registros]);

  const abrirNuevo = () => {
    setEditId(null);
    setFecha(hoyISO());
    setPesoTxt(ultimo ? numATexto(ultimo.peso_kg) : '');
    setCinturaTxt('');
    setBrazoTxt('');
    setPiernaTxt('');
    setPechoTxt('');
    setNotas('');
    setMostrarMedidas(false);
    setModal(true);
  };

  const abrirEditar = (r: RegistroCorporal) => {
    setEditId(r.id);
    setFecha(r.fecha);
    setPesoTxt(numATexto(r.peso_kg));
    setCinturaTxt(r.cintura_cm ? numATexto(r.cintura_cm) : '');
    setBrazoTxt(r.brazo_cm ? numATexto(r.brazo_cm) : '');
    setPiernaTxt(r.pierna_cm ? numATexto(r.pierna_cm) : '');
    setPechoTxt(r.pecho_cm ? numATexto(r.pecho_cm) : '');
    setNotas(r.notas || '');
    setMostrarMedidas(!!(r.cintura_cm || r.brazo_cm || r.pierna_cm || r.pecho_cm));
    setModal(true);
  };

  const onGuardar = async () => {
    const peso = parseNum(pesoTxt);
    if (Number.isNaN(peso) || peso <= 0 || peso > 400) {
      Alert.alert('Peso inválido', 'Ingresa tu peso corporal en kilogramos (ej: 74,5).');
      return;
    }
    await guardarRegistroCorporal(db, {
      id: editId,
      fecha,
      pesoKg: Math.round(peso * 10) / 10,
      cinturaCm: parseMedidaOpcional(cinturaTxt),
      brazoCm: parseMedidaOpcional(brazoTxt),
      piernaCm: parseMedidaOpcional(piernaTxt),
      pechoCm: parseMedidaOpcional(pechoTxt),
      notas,
    });
    setModal(false);
    onRecargar();
  };

  const onEliminar = (r: RegistroCorporal) => {
    Alert.alert(
      'Eliminar registro',
      `¿Eliminar el registro del ${fechaCorta(r.fecha)} (${formatoKg(r.peso_kg)})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await eliminarRegistroCorporal(db, r.id);
            onRecargar();
          },
        },
      ]
    );
  };

  const recientes = useMemo(() => {
    const rev = [...registros].reverse();
    return verTodos ? rev : rev.slice(0, 4);
  }, [registros, verTodos]);

  return (
    <View style={{ gap: 10 }}>
      {registros.length === 0 ? (
        <Vacio
          icono="body-outline"
          titulo="Sin registros de peso"
          texto="Anota tu peso corporal (y medidas opcionales) para ver tu tendencia semanal sin ruido diario."
        />
      ) : (
        <>
          <Fila>
            <Stat valor={ultimo ? formatoKg(ultimo.peso_kg) : '—'} etiqueta="Último peso" />
            <Stat
              valor={promedioActual ? formatoKg(promedioActual) : '—'}
              etiqueta="Promedio 7d"
            />
            <Stat valor={deltaTexto} etiqueta="Tendencia" />
          </Fila>

          <GraficoLinea
            datos={datosGrafico}
            tendencia={tendencia}
            etiquetaTendencia="Promedio 7d"
            unidad="kg"
            alto={175}
          />

          <View style={{ gap: 6 }}>
            {recientes.map((r) => {
              const medidas: string[] = [];
              if (r.cintura_cm) medidas.push(`Cintura ${numATexto(r.cintura_cm)} cm`);
              if (r.brazo_cm) medidas.push(`Brazo ${numATexto(r.brazo_cm)} cm`);
              if (r.pierna_cm) medidas.push(`Pierna ${numATexto(r.pierna_cm)} cm`);
              if (r.pecho_cm) medidas.push(`Pecho ${numATexto(r.pecho_cm)} cm`);
              return (
                <Tarjeta
                  key={r.id}
                  onPress={() => abrirEditar(r)}
                  style={{ paddingVertical: 10, paddingHorizontal: 12 }}
                >
                  <Fila style={{ justifyContent: 'space-between' }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Fila gap={8}>
                        <Texto negrita color={c.acento}>
                          {formatoKg(r.peso_kg)}
                        </Texto>
                        <Texto v="pequeno">{fechaCorta(r.fecha)}</Texto>
                      </Fila>
                      {medidas.length > 0 && (
                        <Texto v="pequeno">{medidas.join(' · ')}</Texto>
                      )}
                      {r.notas ? <Texto v="pequeno">{r.notas}</Texto> : null}
                    </View>
                    <BotonIcono
                      icono="trash-outline"
                      etiqueta="Eliminar registro"
                      tam={18}
                      color={c.peligro}
                      onPress={() => onEliminar(r)}
                    />
                  </Fila>
                </Tarjeta>
              );
            })}

            {registros.length > 4 && (
              <Pressable onPress={() => setVerTodos((v) => !v)} style={{ alignSelf: 'center', padding: 4 }}>
                <Texto v="pequeno" negrita color={c.acento}>
                  {verTodos ? 'Ver menos' : `Ver todos los registros (${registros.length})`}
                </Texto>
              </Pressable>
            )}
          </View>
        </>
      )}

      <Boton
        titulo="Registrar peso / medidas"
        icono="add-circle-outline"
        tipo="secundario"
        compacto
        onPress={abrirNuevo}
      />

      <Modal visible={modal} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <Pressable
          onPress={() => setModal(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.superficie,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: 18,
              paddingBottom: bottomPad,
              maxHeight: '86%',
              gap: 12,
              borderTopWidth: 1,
              borderColor: c.borde,
            }}
          >
            <Fila style={{ justifyContent: 'space-between' }}>
              <View>
                <Texto v="subtitulo">
                  {editId ? 'Editar registro corporal' : 'Registrar peso corporal'}
                </Texto>
                <Texto v="pequeno">Fecha: {fechaCorta(fecha)}</Texto>
              </View>
              <Pressable onPress={() => setModal(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={c.texto} />
              </Pressable>
            </Fila>

            <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
              <Entrada
                etiqueta="Peso corporal (kg)"
                value={pesoTxt}
                onChangeText={setPesoTxt}
                keyboardType="decimal-pad"
                placeholder="Ej: 74,5"
                autoFocus
              />

              <Pressable
                onPress={() => setMostrarMedidas((v) => !v)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: c.superficie2,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Texto v="sec" negrita color={c.acento}>
                  Medidas corporales (opcionales)
                </Texto>
                <Ionicons
                  name={mostrarMedidas ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={c.acento}
                />
              </Pressable>

              {mostrarMedidas && (
                <View style={{ gap: 10 }}>
                  <Fila gap={10}>
                    <View style={{ flex: 1 }}>
                      <Entrada
                        etiqueta="Cintura (cm)"
                        value={cinturaTxt}
                        onChangeText={setCinturaTxt}
                        keyboardType="decimal-pad"
                        placeholder="Ej: 82"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Entrada
                        etiqueta="Brazo (cm)"
                        value={brazoTxt}
                        onChangeText={setBrazoTxt}
                        keyboardType="decimal-pad"
                        placeholder="Ej: 37,5"
                      />
                    </View>
                  </Fila>
                  <Fila gap={10}>
                    <View style={{ flex: 1 }}>
                      <Entrada
                        etiqueta="Pierna (cm)"
                        value={piernaTxt}
                        onChangeText={setPiernaTxt}
                        keyboardType="decimal-pad"
                        placeholder="Ej: 58"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Entrada
                        etiqueta="Pecho (cm)"
                        value={pechoTxt}
                        onChangeText={setPechoTxt}
                        keyboardType="decimal-pad"
                        placeholder="Ej: 102"
                      />
                    </View>
                  </Fila>
                </View>
              )}

              <Entrada
                etiqueta="Notas (opcional)"
                value={notas}
                onChangeText={setNotas}
                placeholder="Ej: En ayunas, post entrenamiento..."
              />
            </ScrollView>

            <Fila gap={10} style={{ marginTop: 4 }}>
              <Boton
                titulo="Cancelar"
                tipo="secundario"
                onPress={() => setModal(false)}
                style={{ flex: 1 }}
              />
              <Boton titulo="Guardar" icono="checkmark" onPress={onGuardar} style={{ flex: 1.4 }} />
            </Fila>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
