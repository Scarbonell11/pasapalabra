import { useState, useEffect } from 'react';
import Rosco from './components/Rosco';
import PreguntaPanel from './components/PreguntaPanel';
import Cronometro from './components/Cronometro';
import Turnos from './components/Turnos';
import preguntasOriginales from './data/preguntas';
import preguntasOriginales2 from './data/preguntas2';
import EditorPreguntas from './components/EditorPreguntas';
import './App.css';

function App() {
  // Estados para el editor de preguntas
  const [mostrarEditor, setMostrarEditor] = useState(false);
  const [conjuntoActual, setConjuntoActual] = useState(1); // 1 o 2 para indicar qué conjunto se está editando
  
  // Cargar preguntas desde localStorage o usar las originales
  const cargarPreguntas = () => {
    const preguntasGuardadas1 = localStorage.getItem('preguntas1');
    const preguntasGuardadas2 = localStorage.getItem('preguntas2');
    
    return {
      preguntas1: preguntasGuardadas1 ? JSON.parse(preguntasGuardadas1) : preguntasOriginales,
      preguntas2: preguntasGuardadas2 ? JSON.parse(preguntasGuardadas2) : preguntasOriginales2
    };
  };
  
  // Inicializar preguntas
  const [preguntas, setPreguntas] = useState(() => cargarPreguntas().preguntas1);
  const [preguntas2, setPreguntas2] = useState(() => cargarPreguntas().preguntas2);
  
  // Estados del juego
  const [jugadorActual, setJugadorActual] = useState(1);
  const [juegoIniciado, setJuegoIniciado] = useState(false);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [ganadorManual, setGanadorManual] = useState(null);
  
  // Estados para configuración inicial
  const [tiempoJugador1, setTiempoJugador1] = useState(300); // 5 minutos por defecto
  const [tiempoJugador2, setTiempoJugador2] = useState(300); // 5 minutos por defecto
  
  // Estados para cada jugador
  const [estadosJugadores, setEstadosJugadores] = useState({
    1: {
      letraActual: preguntas[0].letra,
      preguntaActual: preguntas[0],
      estadosLetras: {},
      cronometroActivo: false,
      tiempo: 300, // Se actualizará con tiempoJugador1
      correctas: 0,
      incorrectas: 0,
      pasadas: 0,
      completado: false,
      respuestaIncorrecta: null,
      primeraVueltaCompletada: false
    },
    2: {
      letraActual: preguntas2[0].letra,
      preguntaActual: preguntas2[0],
      estadosLetras: {},
      cronometroActivo: false,
      tiempo: 300, // Se actualizará con tiempoJugador2
      correctas: 0,
      incorrectas: 0,
      pasadas: 0,
      completado: false,
      respuestaIncorrecta: null,
      primeraVueltaCompletada: false
    }
  });

  // Función para guardar preguntas en localStorage
  const guardarPreguntas = (preguntasEditadas) => {
    if (conjuntoActual === 1) {
      localStorage.setItem('preguntas1', JSON.stringify(preguntasEditadas));
      setPreguntas(preguntasEditadas);
    } else {
      localStorage.setItem('preguntas2', JSON.stringify(preguntasEditadas));
      setPreguntas2(preguntasEditadas);
    }
    setMostrarEditor(false);
  };
  
  // Función para mostrar el editor con el conjunto seleccionado
  const mostrarEditorConjunto = (conjunto) => {
    setConjuntoActual(conjunto);
    setMostrarEditor(true);
  };
  
  // Función para restablecer preguntas originales
  const restablecerPreguntas = () => {
    if (window.confirm('¿Estás seguro de que quieres restablecer todas las preguntas a sus valores originales?')) {
      localStorage.removeItem('preguntas1');
      localStorage.removeItem('preguntas2');
      setPreguntas(preguntasOriginales);
      setPreguntas2(preguntasOriginales2);
      alert('Preguntas restablecidas correctamente');
    }
  };

  // Verificar si el juego ha terminado
  useEffect(() => {
    if (estadosJugadores[1].completado && estadosJugadores[2].completado) {
      setJuegoTerminado(true);
    }
  }, [estadosJugadores]);

  // Iniciar juego con los tiempos configurados
  const iniciarJuego = () => {
    setEstadosJugadores(prev => ({
      ...prev,
      1: {
        ...prev[1],
        tiempo: tiempoJugador1,
        cronometroActivo: true
      },
      2: {
        ...prev[2],
        tiempo: tiempoJugador2
      }
    }));
    setJuegoIniciado(true);
  };

  // Buscar la siguiente letra disponible para un jugador
  // Modificar la función buscarSiguienteLetra para usar las preguntas actualizadas
  const buscarSiguienteLetra = (jugador) => {
    const estadosLetras = estadosJugadores[jugador].estadosLetras;
    const letraActual = estadosJugadores[jugador].letraActual;
    const primeraVueltaCompletada = estadosJugadores[jugador].primeraVueltaCompletada;
    
    // Seleccionar el conjunto de preguntas según el jugador
    const preguntasJugador = jugador === 1 ? preguntas : preguntas2;
    
    // Primero buscamos letras sin responder
    const letrasDisponibles = preguntasJugador.filter(p => !estadosLetras[p.letra]);
    
    // Si no hay letras sin responder, verificamos si es la primera vuelta
    if (letrasDisponibles.length === 0 && !primeraVueltaCompletada) {
      // Marcar primera vuelta como completada
      setEstadosJugadores(prev => ({
        ...prev,
        [jugador]: {
          ...prev[jugador],
          primeraVueltaCompletada: true
        }
      }));
      
      // Buscar letras pasadas para la segunda vuelta
      const letrasPasadas = preguntasJugador.filter(p => estadosLetras[p.letra] === 'pasada');
      
      if (letrasPasadas.length > 0) {
        // Si hay letras pasadas, comenzamos con la primera
        return letrasPasadas[0];
      } else {
        // Si no hay letras pasadas, el jugador ha completado el rosco
        setEstadosJugadores(prev => ({
          ...prev,
          [jugador]: {
            ...prev[jugador],
            completado: true
          }
        }));
        return null;
      }
    } else if (primeraVueltaCompletada) {
      // Si ya estamos en la segunda vuelta, buscamos solo letras pasadas
      const letrasPasadas = preguntasJugador.filter(p => estadosLetras[p.letra] === 'pasada');
      
      if (letrasPasadas.length === 0) {
        // Si no quedan letras pasadas, el jugador ha completado el rosco
        setEstadosJugadores(prev => ({
          ...prev,
          [jugador]: {
            ...prev[jugador],
            completado: true
          }
        }));
        return null;
      }
      
      // Buscar la siguiente letra pasada a partir de la actual
      const indiceActual = preguntasJugador.findIndex(p => p.letra === letraActual);
      for (let i = 1; i <= preguntasJugador.length; i++) {
        const indice = (indiceActual + i) % preguntasJugador.length;
        if (estadosLetras[preguntasJugador[indice].letra] === 'pasada') {
          return preguntasJugador[indice];
        }
      }
      
      // Si no encontramos ninguna después de la actual, tomamos la primera
      return letrasPasadas[0];
    }
    
    // Si estamos en la primera vuelta y hay letras disponibles
    // Buscar la siguiente letra a partir de la actual
    const indiceActual = preguntasJugador.findIndex(p => p.letra === letraActual);
    for (let i = 1; i <= preguntasJugador.length; i++) {
      const indice = (indiceActual + i) % preguntasJugador.length;
      if (!estadosLetras[preguntasJugador[indice].letra]) {
        return preguntasJugador[indice];
      }
    }
    
    return letrasDisponibles[0];
  };

  // Manejar respuesta
  const handleResponder = (respuesta) => {
    const jugador = jugadorActual;
    const preguntaActual = estadosJugadores[jugador].preguntaActual;
    const letraActual = estadosJugadores[jugador].letraActual;
    
    const esCorrecta = respuesta.toLowerCase() === preguntaActual.respuesta.toLowerCase();
    const nuevoEstado = esCorrecta ? 'correcta' : 'incorrecta';
    
    // Actualizar estado de la letra y puntajes
    setEstadosJugadores(prev => {
      const nuevosEstados = {
        ...prev,
        [jugador]: {
          ...prev[jugador],
          estadosLetras: {
            ...prev[jugador].estadosLetras,
            [letraActual]: nuevoEstado
          },
          [esCorrecta ? 'correctas' : 'incorrectas']: prev[jugador][esCorrecta ? 'correctas' : 'incorrectas'] + 1,
          respuestaIncorrecta: !esCorrecta ? preguntaActual.respuesta : null
        }
      };
      
      if (esCorrecta) {
        // Seleccionar el conjunto de preguntas según el jugador
        const preguntasJugador = jugador === 1 ? preguntas : preguntas2;
        
        // Verificar si esta es la última letra disponible de la primera vuelta
        const letrasDisponibles = preguntasJugador.filter(p => !nuevosEstados[jugador].estadosLetras[p.letra]);
        
        if (letrasDisponibles.length === 0 && !prev[jugador].primeraVueltaCompletada) {
          // Si no quedan letras disponibles y no se ha completado la primera vuelta,
          // marcar la primera vuelta como completada
          nuevosEstados[jugador].primeraVueltaCompletada = true;
          
          // Buscar letras pasadas para la segunda vuelta
          const letrasPasadas = preguntasJugador.filter(p => nuevosEstados[jugador].estadosLetras[p.letra] === 'pasada');
          
          if (letrasPasadas.length > 0) {
            // Si hay letras pasadas, comenzamos con la primera
            nuevosEstados[jugador].letraActual = letrasPasadas[0].letra;
            nuevosEstados[jugador].preguntaActual = letrasPasadas[0];
          } else {
            // Si no hay letras pasadas, el jugador ha completado el rosco
            nuevosEstados[jugador].completado = true;
            nuevosEstados[jugador].cronometroActivo = false;
            
            // Verificar si el otro jugador aún no ha completado su rosco
            const otroJugador = jugador === 1 ? 2 : 1;
            if (!prev[otroJugador].completado) {
              // Cambiar al otro jugador si aún no ha completado
              setJugadorActual(otroJugador);
              nuevosEstados[otroJugador].cronometroActivo = true;
            }
          }
        } else {
          // Si no es la última letra o ya estamos en la segunda vuelta,
          // buscar la siguiente letra normalmente
          const siguientePregunta = buscarSiguienteLetra(jugador);
          if (siguientePregunta) {
            nuevosEstados[jugador].letraActual = siguientePregunta.letra;
            nuevosEstados[jugador].preguntaActual = siguientePregunta;
          } else {
            nuevosEstados[jugador].cronometroActivo = false;
            nuevosEstados[jugador].completado = true;
            
            // Verificar si el otro jugador aún no ha completado su rosco
            const otroJugador = jugador === 1 ? 2 : 1;
            if (!prev[otroJugador].completado) {
              // Cambiar al otro jugador si aún no ha completado
              setJugadorActual(otroJugador);
              nuevosEstados[otroJugador].cronometroActivo = true;
            }
          }
        }
      } else {
        // Si es incorrecta, se detiene el cronómetro
        nuevosEstados[jugador].cronometroActivo = false;
      }
      
      return nuevosEstados;
    });
  };

  // Manejar pasar palabra
  const handlePasar = () => {
    const jugador = jugadorActual;
    const letraActual = estadosJugadores[jugador].letraActual;
    
    // Actualizar estado de la letra y puntajes
    setEstadosJugadores(prev => ({
      ...prev,
      [jugador]: {
        ...prev[jugador],
        estadosLetras: {
          ...prev[jugador].estadosLetras,
          [letraActual]: 'pasada'
        },
        pasadas: prev[jugador].pasadas + 1,
        cronometroActivo: false
      }
    }));
  };

  // Continuar juego después de respuesta incorrecta o pasar
  const handleContinuar = () => {
    const jugadorAnterior = jugadorActual;
    const nuevoJugador = jugadorActual === 1 ? 2 : 1;
    
    // Cambiar jugador
    setJugadorActual(nuevoJugador);
    
    // Actualizar estados de los jugadores
    setEstadosJugadores(prev => {
      const nuevosEstados = { ...prev };
      
      // Desactivar cronómetro del jugador anterior
      nuevosEstados[jugadorAnterior] = {
        ...prev[jugadorAnterior],
        cronometroActivo: false
      };
      
      // Si el nuevo jugador no ha completado su rosco, buscar siguiente letra y activar cronómetro
      if (!prev[nuevoJugador].completado) {
        const siguientePregunta = buscarSiguienteLetra(nuevoJugador);
        if (siguientePregunta) {
          nuevosEstados[nuevoJugador] = {
            ...prev[nuevoJugador],
            letraActual: siguientePregunta.letra,
            preguntaActual: siguientePregunta,
            cronometroActivo: true,
            respuestaIncorrecta: null // Limpiar la respuesta incorrecta al cambiar de turno
          };
        } else {
          nuevosEstados[nuevoJugador] = {
            ...prev[nuevoJugador],
            completado: true
          };
        }
      }
      
      return nuevosEstados;
    });
  };

  // Manejar clic en letra del rosco
  const handleLetraClick = (letra, jugador) => {
    if (jugador === jugadorActual && estadosJugadores[jugador].cronometroActivo) {
      const estadosLetras = estadosJugadores[jugador].estadosLetras;
      
      if (!estadosLetras[letra]) {
        // Seleccionar el conjunto de preguntas según el jugador
        const preguntasJugador = jugador === 1 ? preguntas : preguntas2;
        const pregunta = preguntasJugador.find(p => p.letra === letra);
        
        if (pregunta) {
          setEstadosJugadores(prev => ({
            ...prev,
            [jugador]: {
              ...prev[jugador],
              letraActual: letra,
              preguntaActual: pregunta
            }
          }));
        }
      }
    }
  };

  // Actualizar tiempo del cronómetro
  const actualizarTiempo = (jugador, nuevoTiempo) => {
    // Si el tiempo llega a 0, terminar el turno del jugador
    if (nuevoTiempo === 0) {
      setEstadosJugadores(prev => {
        // Solo proceder si el jugador tiene el cronómetro activo
        if (!prev[jugador].cronometroActivo) return prev;
        
        const nuevosEstados = { ...prev };
        
        // Marcar al jugador como completado
        nuevosEstados[jugador] = {
          ...prev[jugador],
          tiempo: 0,
          cronometroActivo: false,
          completado: true
        };
        
        // Verificar si el otro jugador aún no ha completado su rosco
        const otroJugador = jugador === 1 ? 2 : 1;
        if (!prev[otroJugador].completado) {
          // Cambiar al otro jugador si aún no ha completado
          setJugadorActual(otroJugador);
          nuevosEstados[otroJugador].cronometroActivo = true;
        }
        
        return nuevosEstados;
      });
    } else {
      // Actualización normal del tiempo
      setEstadosJugadores(prev => ({
        ...prev,
        [jugador]: {
          ...prev[jugador],
          tiempo: nuevoTiempo
        }
      }));
    }
  };

  // Elegir ganador manualmente
  const elegirGanador = (jugador) => {
    setGanadorManual(jugador);
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-4 sm:mb-6">Juego del Rosco</h1>
      
      {mostrarEditor ? (
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4 text-center">
            Editando preguntas para Jugador {conjuntoActual}
          </h2>
          <EditorPreguntas 
            preguntas={conjuntoActual === 1 ? preguntas : preguntas2} 
            onGuardar={guardarPreguntas} 
          />
          <div className="mt-4 text-center">
            <button 
              onClick={() => setMostrarEditor(false)}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 mr-4"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : !juegoIniciado ? (
        <div className="text-center bg-white p-4 sm:p-6 rounded-lg shadow-md max-w-md mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">Configuración del Juego</h2>
          
          <div className="mb-4">
            <label htmlFor="tiempoJugador1" className="block text-sm font-medium text-gray-700 mb-1">
              Tiempo Jugador 1 (segundos):
            </label>
            <input
              type="number"
              id="tiempoJugador1"
              value={tiempoJugador1}
              onChange={(e) => setTiempoJugador1(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="tiempoJugador2" className="block text-sm font-medium text-gray-700 mb-1">
              Tiempo Jugador 2 (segundos):
            </label>
            <input
              type="number"
              id="tiempoJugador2"
              value={tiempoJugador2}
              onChange={(e) => setTiempoJugador2(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-2">Editar Preguntas:</h3>
            <div className="flex flex-col sm:flex-row justify-center space-y-2 sm:space-y-0 sm:space-x-4">
              <button 
                onClick={() => mostrarEditorConjunto(1)}
                className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 w-full sm:w-auto"
              >
                Editar Preguntas Jugador 1
              </button>
              <button 
                onClick={() => mostrarEditorConjunto(2)}
                className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 w-full sm:w-auto"
              >
                Editar Preguntas Jugador 2
              </button>
            </div>
            <button 
              onClick={restablecerPreguntas}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 w-full sm:w-auto"
            >
              Restablecer Preguntas Originales
            </button>
          </div>
          
          <button 
            onClick={iniciarJuego}
            className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
          >
            Iniciar Juego
          </button>
        </div>
      ) : juegoTerminado ? (
        <div className="text-center bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
          <h2 className="text-2xl font-bold mb-4">¡Juego Terminado!</h2>
          <div className="mb-4">
            <p>Jugador 1: {estadosJugadores[1].correctas} aciertos</p>
            <p>Jugador 2: {estadosJugadores[2].correctas} aciertos</p>
          </div>
          
          {!ganadorManual ? (
            <div className="mb-4">
              <p className="text-lg mb-2">Seleccionar ganador:</p>
              <div className="flex justify-center space-x-4">
                <button 
                  onClick={() => elegirGanador(1)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Jugador 1
                </button>
                <button 
                  onClick={() => elegirGanador(2)}
                  className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Jugador 2
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xl font-bold mb-4">
              ¡El ganador es el Jugador {ganadorManual}!
            </p>
          )}
          
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Jugar de Nuevo
          </button>
        </div>
      ) : (
        <>
          <Turnos 
            jugadorActual={jugadorActual} 
            puntajes={{
              1: { 
                correctas: estadosJugadores[1].correctas, 
                incorrectas: estadosJugadores[1].incorrectas, 
                pasadas: estadosJugadores[1].pasadas 
              },
              2: { 
                correctas: estadosJugadores[2].correctas, 
                incorrectas: estadosJugadores[2].incorrectas, 
                pasadas: estadosJugadores[2].pasadas 
              }
            }} 
          />
          
          <div className="flex flex-col md:flex-row justify-between gap-10 md:gap-20 px-4 my-8">
            <div className={`w-full md:w-1/2 ${jugadorActual === 1 ? 'order-first' : 'order-last md:order-first'} mb-10 md:mb-0`}>
              <h2 className="text-lg sm:text-xl font-bold text-center mb-4">
                Rosco Jugador 1
                {estadosJugadores[1].primeraVueltaCompletada && <span className="text-xs sm:text-sm text-yellow-500 ml-2">(Segunda vuelta)</span>}
                {estadosJugadores[1].completado && <span className="text-xs sm:text-sm text-red-500 ml-2">(Completado)</span>}
              </h2>
              <Rosco 
                preguntas={preguntas} 
                letraActual={estadosJugadores[1].letraActual} 
                estados={estadosJugadores[1].estadosLetras} 
                onLetraClick={(letra) => handleLetraClick(letra, 1)} 
              />
              <div className="mt-6">
                <Cronometro 
                  activo={estadosJugadores[1].cronometroActivo} 
                  tiempoInicial={estadosJugadores[1].tiempo} 
                  onTiempoActualizado={(tiempo) => actualizarTiempo(1, tiempo)} 
                  onContinuar={jugadorActual === 1 ? handleContinuar : null} 
                />
              </div>
            </div>
            
            <div className={`w-full md:w-1/2 ${jugadorActual === 2 ? 'order-first' : 'order-last md:order-last'} mb-10 md:mb-0`}>
              <h2 className="text-lg sm:text-xl font-bold text-center mb-4">
                Rosco Jugador 2
                {estadosJugadores[2].primeraVueltaCompletada && <span className="text-xs sm:text-sm text-yellow-500 ml-2">(Segunda vuelta)</span>}
                {estadosJugadores[2].completado && <span className="text-xs sm:text-sm text-red-500 ml-2">(Completado)</span>}
              </h2>
              <Rosco 
                preguntas={preguntas2} 
                letraActual={estadosJugadores[2].letraActual} 
                estados={estadosJugadores[2].estadosLetras} 
                onLetraClick={(letra) => handleLetraClick(letra, 2)} 
              />
              <div className="mt-6">
                <Cronometro 
                  activo={estadosJugadores[2].cronometroActivo} 
                  tiempoInicial={estadosJugadores[2].tiempo} 
                  onTiempoActualizado={(tiempo) => actualizarTiempo(2, tiempo)} 
                  onContinuar={jugadorActual === 2 ? handleContinuar : null} 
                />
              </div>
            </div>
          </div>
          
          {jugadorActual && (
            <div className="mt-12">
              <PreguntaPanel 
                pregunta={estadosJugadores[jugadorActual].preguntaActual} 
                onResponder={handleResponder} 
                onPasar={handlePasar} 
                jugadorActual={jugadorActual} 
                cronometroActivo={estadosJugadores[jugadorActual].cronometroActivo} 
                respuestaIncorrecta={estadosJugadores[jugadorActual].respuestaIncorrecta} 
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
