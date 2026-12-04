import { useCallback, useMemo, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  guardarDia,
  guardarPerfilEntrenamiento,
  leerPerfilEntrenamiento,
  listarDias,
  listarTodaRutina,
  type DiaRutina,
  type RutinaEjercicio,
} from '@/db/repo';
import { DIAS } from '@/utils/fecha';
import {
  FUNDAMENTOS_CIENTIFICOS,
  PERFIL_DEFECTO,
  analizarRutinaSemanal,
  type NivelUsuario,
  type ObjetivoUsuario,
  type PerfilEntrenamiento,
} from '@/utils/analisisRutina';
import { useTema } from '@/theme/TemaContext';
import { Chip, Etiqueta, Fila, Pantalla, Tarjeta, Texto } from '@/components/ui';
import { TextoEnriquecido } from '@/components/TextoEnriquecido';

const NIVELES: { valor: NivelUsuario; etiqueta: string }[] = [
  { valor: 'principiante', etiqueta: 'Principiante' },
  { valor: 'intermedio', etiqueta: 'Intermedio' },
  { valor: 'avanzado', etiqueta: 'Avanzado' },
];

const OBJETIVOS: { valor: ObjetivoUsuario; etiqueta: string }[] = [
  { valor: 'hipertrofia', etiqueta: 'Hipertrofia' },
  { valor: 'fuerza', etiqueta: 'Fuerza' },
  { valor: 'salud', etiqueta: 'Salud' },
];

export default function RutinaScreen() {
  const db = useSQLiteContext();
  const { c, oscuro } = useTema();
  const colorAdv = oscuro ? '#FFB74D' : '#E65100';
  const colorSug = oscuro ? '#64B5F6' : '#1565C0';

  const [dias, setDias] = useState<DiaRutina[]>([]);
  const [rutinaPorDia, setRutinaPorDia] = useState<Record<number, RutinaEjercicio[]>>({});
  const [perfil, setPerfil] = useState<PerfilEntrenamiento>(PERFIL_DEFECTO);
  const [editarPerfil, setEditarPerfil] = useState(false);
  const [verAnalisis, setVerAnalisis] = useState(true);
  const [verFundamentos, setVerFundamentos] = useState(false);

  const cargar = useCallback(async () => {
    const [d, rut, perf] = await Promise.all([
      listarDias(db),
      listarTodaRutina(db),
      leerPerfilEntrenamiento(db),
    ]);
    setDias(d);
    setRutinaPorDia(rut);
    setPerfil(perf);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const toggleDia = async (d: DiaRutina, activo: boolean) => {
    await guardarDia(db, d.dia, d.nombre, activo);
    setDias((prev) => prev.map((x) => (x.dia === d.dia ? { ...x, activo: activo ? 1 : 0 } : x)));
  };

  const cambiarPerfil = async (parcial: Partial<PerfilEntrenamiento>) => {
    setPerfil((prev) => ({ ...prev, ...parcial }));
    await guardarPerfilEntrenamiento(db, parcial);
  };

  const analisis = useMemo(
    () => analizarRutinaSemanal(dias, rutinaPorDia, perfil),
    [dias, rutinaPorDia, perfil]
  );

  const activos = dias.filter((d) => d.activo === 1).length;
  const numAdvertencias = analisis.avisos.filter((a) => a.severidad === 'advertencia').length;

  return (
    <Pantalla>
      <Tarjeta style={{ gap: 6 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto v="subtitulo">Tu semana de gimnasio</Texto>
          <Etiqueta texto={`${activos}/7 días`} />
        </Fila>
        <Texto v="sec">
          Activa los días fijos que vas al gimnasio y toca cada día para armar o editar su rutina.
        </Texto>
      </Tarjeta>

      {perfil.mostrarRecomendaciones && (
        <Tarjeta style={{ gap: 10 }}>
          <Fila style={{ justifyContent: 'space-between' }}>
            <Pressable
              onPress={() => setVerAnalisis((v) => !v)}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <Ionicons
                name={numAdvertencias > 0 ? 'warning-outline' : 'analytics-outline'}
                size={20}
                color={numAdvertencias > 0 ? colorAdv : c.acento}
              />
              <Texto v="subtitulo">Análisis de tu rutina</Texto>
            </Pressable>
            <Fila gap={8}>
              {analisis.musculos.length > 0 && (
                <Etiqueta
                  texto={
                    numAdvertencias > 0
                      ? `${numAdvertencias} ${numAdvertencias === 1 ? 'aviso' : 'avisos'}`
                      : 'Equilibrada'
                  }
                  color={numAdvertencias > 0 ? colorAdv : c.exito}
                />
              )}
              <Pressable onPress={() => setVerAnalisis((v) => !v)} hitSlop={10}>
                <Ionicons name={verAnalisis ? 'chevron-up' : 'chevron-down'} size={20} color={c.textoSec} />
              </Pressable>
            </Fila>
          </Fila>

          {verAnalisis && (
            <View style={{ gap: 10 }}>
              <Fila style={{ justifyContent: 'space-between' }}>
                <Texto v="pequeno">
                  Perfil:{' '}
                  <Texto v="pequeno" negrita color={c.texto}>
                    {NIVELES.find((n) => n.valor === perfil.nivel)?.etiqueta} ·{' '}
                    {OBJETIVOS.find((o) => o.valor === perfil.objetivo)?.etiqueta}
                  </Texto>
                </Texto>
                <Pressable onPress={() => setEditarPerfil((v) => !v)} hitSlop={8}>
                  <Texto v="pequeno" negrita color={c.acento}>
                    {editarPerfil ? 'Listo' : 'Cambiar perfil'}
                  </Texto>
                </Pressable>
              </Fila>

              {editarPerfil && (
                <View
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 12,
                    padding: 10,
                    gap: 8,
                  }}
                >
                  <Texto v="pequeno" negrita>
                    Nivel de experiencia
                  </Texto>
                  <Fila style={{ flexWrap: 'wrap' }}>
                    {NIVELES.map((n) => (
                      <Chip
                        key={n.valor}
                        texto={n.etiqueta}
                        activo={perfil.nivel === n.valor}
                        onPress={() => cambiarPerfil({ nivel: n.valor })}
                      />
                    ))}
                  </Fila>
                  <Texto v="pequeno" negrita>
                    Objetivo principal
                  </Texto>
                  <Fila style={{ flexWrap: 'wrap' }}>
                    {OBJETIVOS.map((o) => (
                      <Chip
                        key={o.valor}
                        texto={o.etiqueta}
                        activo={perfil.objetivo === o.valor}
                        onPress={() => cambiarPerfil({ objetivo: o.valor })}
                      />
                    ))}
                  </Fila>
                </View>
              )}

              {analisis.musculos.length === 0 ? (
                <Texto v="sec">
                  Activa tus días de gimnasio y agrega ejercicios para recibir un análisis de frecuencia,
                  series semanales y descansos basado en evidencia.
                </Texto>
              ) : (
                <>
                  {/* Resumen por grupo muscular */}
                  <View style={{ gap: 6 }}>
                    <Texto v="pequeno" negrita>
                      SERIES DIRECTAS Y FRECUENCIA SEMANAL
                    </Texto>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {analisis.musculos.map((m) => {
                        const col =
                          m.estado === 'optimo' ? c.exito : m.estado === 'alto' ? colorAdv : colorSug;
                        return (
                          <View
                            key={m.clave}
                            style={{
                              backgroundColor: col + '1F',
                              borderRadius: 10,
                              paddingHorizontal: 9,
                              paddingVertical: 5,
                              borderWidth: 1,
                              borderColor: col + '44',
                            }}
                          >
                            <Texto v="pequeno" negrita color={col}>
                              {m.nombre}: {m.seriesSemanales} ser. · Frec. {m.frecuencia}
                            </Texto>
                          </View>
                        );
                      })}
                    </View>
                  </View>

                  {/* Advertencias y sugerencias */}
                  {analisis.avisos.length === 0 ? (
                    <View
                      style={{
                        backgroundColor: c.exito + '1A',
                        borderRadius: 10,
                        padding: 10,
                      }}
                    >
                      <Texto v="pequeno" negrita color={c.exito}>
                        ¡Tu rutina se ve muy bien balanceada!
                      </Texto>
                      <Texto v="pequeno">
                        Buena frecuencia, series dentro de rangos efectivos y descansos adecuados para tu
                        perfil.
                      </Texto>
                    </View>
                  ) : (
                    <View style={{ gap: 8 }}>
                      {analisis.avisos.slice(0, 6).map((av) => {
                        const col = av.severidad === 'advertencia' ? colorAdv : colorSug;
                        return (
                          <View
                            key={av.id}
                            style={{
                              backgroundColor: col + '18',
                              borderRadius: 10,
                              padding: 10,
                              borderLeftWidth: 3,
                              borderLeftColor: col,
                              gap: 4,
                            }}
                          >
                            <Fila gap={6}>
                              <Ionicons
                                name={
                                  av.severidad === 'advertencia'
                                    ? 'alert-circle-outline'
                                    : 'bulb-outline'
                                }
                                size={17}
                                color={col}
                              />
                              <Texto v="pequeno" negrita color={col} style={{ flex: 1 }}>
                                {av.titulo}
                              </Texto>
                            </Fila>
                            <TextoEnriquecido texto={av.detalle} colorVinieta={col} />
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {/* Estímulo indirecto mencionado aparte */}
                  {analisis.indirectos.length > 0 && (
                    <View
                      style={{
                        backgroundColor: c.superficie2,
                        borderRadius: 10,
                        padding: 10,
                        gap: 6,
                      }}
                    >
                      <Texto v="pequeno" negrita color={c.acento}>
                        ESTÍMULO INDIRECTO A TENER EN CUENTA
                      </Texto>
                      <TextoEnriquecido texto={analisis.indirectos.join('\n')} />
                    </View>
                  )}
                </>
              )}

              <Pressable
                onPress={() => setVerFundamentos((v) => !v)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 }}
              >
                <Ionicons name="book-outline" size={16} color={c.acento} />
                <Texto v="pequeno" negrita color={c.acento}>
                  {verFundamentos
                    ? 'Ocultar fundamentos científicos'
                    : '¿En qué se basan estas recomendaciones? (papers)'}
                </Texto>
              </Pressable>

              {verFundamentos && (
                <View
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 10,
                    padding: 12,
                    gap: 6,
                  }}
                >
                  <TextoEnriquecido texto={FUNDAMENTOS_CIENTIFICOS} />
                </View>
              )}
            </View>
          )}
        </Tarjeta>
      )}

      {dias.map((d) => {
        const cant = rutinaPorDia[d.dia]?.length ?? 0;
        const activo = d.activo === 1;
        return (
          <Tarjeta key={d.dia} onPress={() => router.push(`/dia/${d.dia}`)}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Fila gap={8}>
                  <Texto v="subtitulo">{DIAS[d.dia - 1]}</Texto>
                  {activo ? <Etiqueta texto="Día de entreno" /> : <Texto v="pequeno">Descanso</Texto>}
                </Fila>
                <Texto v="sec">
                  {d.nombre ? d.nombre : activo ? 'Sin nombre de rutina' : 'Toca para configurar'}
                </Texto>
                <Texto v="pequeno">
                  {cant === 0
                    ? 'Sin ejercicios'
                    : cant === 1
                      ? '1 ejercicio'
                      : `${cant} ejercicios`}
                </Texto>
              </View>

              <Fila gap={4}>
                <Switch
                  value={activo}
                  onValueChange={(v) => toggleDia(d, v)}
                  trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                  thumbColor={activo ? c.acento : c.textoSec}
                />
                <Ionicons name="chevron-forward" size={20} color={c.textoSec} />
              </Fila>
            </Fila>
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}
