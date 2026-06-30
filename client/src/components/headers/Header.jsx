import './Header.css';

const Header = (props) => {
  return (
      <header className="header">
        ¡Hola {props.username}, recuerde sacar turno la primera semana del mes!
      </header>
  );
};

export default Header;