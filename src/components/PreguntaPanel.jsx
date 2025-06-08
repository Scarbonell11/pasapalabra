import { useState, useEffect, useRef } from 'react';

const PreguntaPanel = ({ pregunta, onResponder, onPasar, jugadorActual, cronometroActivo, respuestaIncorrecta }) => {
  const [respuesta, setRespuesta] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    setRespuesta('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [pregunta]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (respuesta.trim()) {
      onResponder(respuesta.trim());
      setRespuesta('');
    }
  };

  const handlePasar = () => {
    onPasar();
    setRespuesta('');
  };

  const handleChange = (e) => {
    setRespuesta(e.target.value);
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md max-w-md mx-auto my-4">
      <div className="mb-4 text-center">
        <h2 className="text-lg sm:text-xl font-bold mb-2 text-blue-700">Turno de Jugador {jugadorActual}</h2>
        <div className="text-base sm:text-lg font-medium mb-4 bg-gray-50 p-3 rounded-md">{pregunta?.pregunta || 'Cargando pregunta...'}</div>
        
        {respuestaIncorrecta && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 mb-4 rounded">
            <p className="font-medium">Respuesta incorrecta</p>
            <p>La respuesta correcta era: <span className="font-bold">{respuestaIncorrecta}</span></p>
          </div>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            value={respuesta}
            onChange={handleChange}
            disabled={!cronometroActivo}
            ref={inputRef}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Escribe tu respuesta"
            aria-label="Respuesta"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between space-y-2 sm:space-y-0">
          <button
            type="button"
            onClick={handlePasar}
            disabled={!cronometroActivo}
            className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:opacity-50 w-full sm:w-auto"
            aria-label="Pasar palabra"
          >
            Pasapalabra
          </button>
          
          <button
            type="submit"
            disabled={!respuesta.trim() || !cronometroActivo}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 w-full sm:w-auto"
            aria-label="Enviar respuesta"
          >
            Responder
          </button>
        </div>
      </form>
    </div>
  );
};

export default PreguntaPanel;