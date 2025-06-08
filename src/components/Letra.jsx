

const Letra = ({ letra, estado, activa, onClick }) => {
  const getColorClass = () => {
    switch (estado) {
      case 'correcta':
        return 'bg-green-500';
      case 'incorrecta':
        return 'bg-red-500';
      case 'pasada':
        return 'bg-yellow-500';
      default:
        return activa ? 'bg-blue-700 ring-2 ring-white' : 'bg-blue-500';
    }
  };

  const handleClick = () => {
    onClick(letra);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      onClick(letra);
    }
  };

  return (
    <div 
      className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-white text-xs sm:text-sm md:text-base font-bold cursor-pointer shadow-md ${getColorClass()}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex="0"
      aria-label={`Letra ${letra}, estado: ${estado || 'no respondida'}`}
      role="button"
    >
      {letra}
    </div>
  );
};

export default Letra;