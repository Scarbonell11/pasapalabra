import Letra from './Letra';

const Rosco = ({ preguntas, letraActual, estados, onLetraClick }) => {
  // Función para calcular la posición de cada letra
  const calcularPosicion = (index, total) => {
    const angulo = (index * 360) / total;
    const radianes = (angulo * Math.PI) / 180;
    // Radio fijo en píxeles
    const radioPx = 120; // Reducido ligeramente para evitar superposiciones
    const x = radioPx * Math.sin(radianes);
    const y = -radioPx * Math.cos(radianes);
    return { x, y };
  };

  return (
    <div className="relative w-[280px] h-[280px] mx-auto my-4 bg-white rounded-full shadow-md">
      {preguntas.map((pregunta, index) => {
        const { x, y } = calcularPosicion(index, preguntas.length);
        return (
          <div 
            key={pregunta.letra}
            className="absolute"
            style={{ 
              left: `calc(50% + ${x}px)`, 
              top: `calc(50% + ${y}px)`, 
              transform: 'translate(-50%, -50%)' 
            }}
          >
            <Letra 
              letra={pregunta.letra} 
              estado={estados[pregunta.letra]} 
              activa={pregunta.letra === letraActual}
              onClick={onLetraClick}
            />
          </div>
        );
      })}
    </div>
  );
};

export default Rosco;