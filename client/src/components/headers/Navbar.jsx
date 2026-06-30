import { Link } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';
import './Navbar.css';
import '../../index.css';

const Navbar = () => {
  return (
      <header className="navbar-bg">
        <nav className="navbar" aria-label="Navegación principal">
          <div className="navbar-section left">
            <button className="menu-icon" aria-label="Abrir menú">☰</button>
          </div>

          <div className="navbar-section center">
            <div className="brand">
              <Link to={`/`} className="link-no-style"><h1 className="brand-text"> SweetMedical.com </h1></Link>
            </div>
          </div>

          <div className="navbar-section right">
            <button className="cart" aria-label="Carrito de compras, 0 productos">
              <FaShoppingCart color="white" aria-hidden="true"/>
              <span className="cart-count" aria-hidden="true">0</span>
            </button>
          </div>
        </nav>
      </header>
  );
};

export default Navbar;