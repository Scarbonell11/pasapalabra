import { useState } from 'react';

const EditorPreguntas = ({ preguntas, onGuardar }) => {
  const [preguntasEditadas, setPreguntasEditadas] = useState(preguntas);
  const [filtro, setFiltro] = useState('');

  const handleChange = (index, campo, valor) => {
    const nuevasPreguntas = [...preguntasEditadas];
    nuevasPreguntas[index][campo] = valor;
    setPreguntasEditadas(nuevasPreguntas);
  };

  const preguntasFiltradas = preguntasEditadas.filter(pregunta => 
    pregunta.letra.toLowerCase().includes(filtro.toLowerCase()) ||
    pregunta.pregunta.toLowerCase().includes(filtro.toLowerCase()) ||
    pregunta.respuesta.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-lg mx-auto">
      <h2 className="text-lg sm:text-xl font-bold mb-4">Editor de Preguntas</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Buscar:</label>
        <input
          type="text"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Filtrar por pregunta o respuesta"
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>
      
      <div className="max-h-[50vh] overflow-y-auto">
        {preguntasFiltradas.map((pregunta) => {
          const originalIndex = preguntasEditadas.findIndex(p => p.letra === pregunta.letra);
          return (
            <div key={originalIndex} className="mb-4 p-3 border rounded">
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">Letra</label>
                <input
                  type="text"
                  value={pregunta.letra}
                  onChange={(e) => handleChange(originalIndex, 'letra', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  readOnly
                />
              </div>
              
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">Pregunta</label>
                <input
                  type="text"
                  value={pregunta.pregunta}
                  onChange={(e) => handleChange(originalIndex, 'pregunta', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">Respuesta</label>
                <input
                  type="text"
                  value={pregunta.respuesta}
                  onChange={(e) => handleChange(originalIndex, 'respuesta', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <button
        onClick={() => onGuardar(preguntasEditadas)}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 w-full sm:w-auto"
      >
        Guardar Preguntas
      </button>
    </div>
  );
};

export default EditorPreguntas;