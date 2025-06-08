const Turnos = ({ jugadorActual, puntajes }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-around max-w-md mx-auto my-4 bg-gray-100 p-4 rounded-lg">
      <div className={`text-center p-2 rounded-md mb-2 sm:mb-0 ${jugadorActual === 1 ? 'bg-blue-100 font-bold' : ''}`}>
        <div className="text-lg">Jugador 1</div>
        <div className="text-sm">
          <span className="text-green-500">{puntajes[1].correctas}</span> / 
          <span className="text-red-500">{puntajes[1].incorrectas}</span> / 
          <span className="text-yellow-500">{puntajes[1].pasadas}</span>
        </div>
      </div>
      
      <div className={`text-center p-2 rounded-md ${jugadorActual === 2 ? 'bg-blue-100 font-bold' : ''}`}>
        <div className="text-lg">Jugador 2</div>
        <div className="text-sm">
          <span className="text-green-500">{puntajes[2].correctas}</span> / 
          <span className="text-red-500">{puntajes[2].incorrectas}</span> / 
          <span className="text-yellow-500">{puntajes[2].pasadas}</span>
        </div>
      </div>
    </div>
  );
};

export default Turnos;