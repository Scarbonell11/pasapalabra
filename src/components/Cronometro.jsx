import { useState, useEffect } from 'react';

const Cronometro = ({ activo, tiempoInicial, onTiempoActualizado, onContinuar }) => {
  const [tiempo, setTiempo] = useState(tiempoInicial);

  // Actualizar tiempo inicial cuando cambia desde props
  useEffect(() => {
    setTiempo(tiempoInicial);
  }, [tiempoInicial]);

  useEffect(() => {
    let intervalo;
    
    if (activo && tiempo > 0) {
      intervalo = setInterval(() => {
        setTiempo((prevTiempo) => {
          const nuevoTiempo = prevTiempo - 1;
          onTiempoActualizado(nuevoTiempo);
          return nuevoTiempo;
        });
      }, 1000);
    } else if (tiempo === 0 && activo) {
      // Tiempo agotado, notificar al componente padre
      onTiempoActualizado(0);
    }
    
    return () => clearInterval(intervalo);
  }, [activo, tiempo, onTiempoActualizado]);

  const formatoTiempo = () => {
    const minutos = Math.floor(tiempo / 60);
    const segundos = tiempo % 60;
    return `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
  };

  return (
    <div className="text-center my-4">
      <div className={`text-3xl font-bold mb-2 ${activo ? 'text-blue-600' : 'text-gray-500'}`}>
        {formatoTiempo()}
      </div>
      {!activo && onContinuar && (
        <button
          onClick={onContinuar}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
          aria-label="Continuar juego"
        >
          Continuar
        </button>
      )}
    </div>
  );
};

export default Cronometro;