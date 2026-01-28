import { useNavigate } from 'react-router-dom';
import './Presentacion.css';
import book from '../../assets/istockphoto-949118068-612x612.jpg';

const LandingPage = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  };

  const handleRegister = () => {
    navigate('/registro');
  };

const imageSrc = book;
  

  return (
    <div className="landing-page">
      <header className="header">
        <nav className="nav-container">
          <div className="logo">📚 BookShare</div>
          <ul className="nav-links">
            <li><a href="#inicio">Inicio</a></li>
            <li><a href="#caracteristicas">Características</a></li>
            <li><a href="#como-funciona">Cómo Funciona</a></li>
            <li><a href="#contacto">Contacto</a></li>
          </ul>
          <button className="btn-login" onClick={handleLogin}>
            Iniciar Sesión
          </button>
        </nav>
      </header>

      <section id="inicio" className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Comparte Conocimiento, Ahorra Dinero</h1>
            <p>La plataforma de intercambio de libros diseñada especialmente para estudiantes. Encuentra los libros que necesitas, conecta con otros estudiantes y ahorra en tus materiales académicos.</p>
            <div className="cta-buttons">
              <button className="btn btn-primary" onClick={handleRegister}>
                Comenzar Ahora
              </button>
            </div>
          </div>
          <div className="hero-image">
            <div className="image-placeholder">
                <img src={imageSrc} alt="Intercambio de libros" />
            </div>
          </div>
        </div>
      </section>

      <section id="caracteristicas" className="features">
        <div className="features-container">
          <h2 className="section-title">¿Por qué elegir BookShare?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Publica tus Libros</h3>
              <p>Comparte los libros que ya no necesitas con otros estudiantes. Es fácil, rápido y totalmente gratis.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Busca lo que Necesitas</h3>
              <p>Encuentra exactamente los libros que requieres para tus clases. Filtra por materia, autor, nivel y más.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Chat Integrado</h3>
              <p>Comunícate directamente con otros estudiantes para coordinar el intercambio de manera segura y conveniente.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🤝</div>
              <h3>Comunidad Estudiantil</h3>
              <p>Forma parte de una red de estudiantes que se apoyan mutuamente compartiendo recursos educativos.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Ahorra Dinero</h3>
              <p>Reduce significativamente tus gastos en libros de texto intercambiando con otros estudiantes.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌱</div>
              <h3>Sostenible</h3>
              <p>Contribuye al medio ambiente dando una segunda vida a los libros y reduciendo el desperdicio.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="how-it-works">
        <div className="steps-container">
          <h2 className="section-title">¿Cómo Funciona?</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Regístrate</h3>
              <p>Crea tu cuenta gratuita con tu correo estudiantil en menos de un minuto.</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Publica o Busca</h3>
              <p>Sube los libros que quieres intercambiar o busca los que necesitas para tus clases.</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Conecta</h3>
              <p>Usa nuestro chat integrado para coordinar el intercambio con otros estudiantes.</p>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <h3>Intercambia</h3>
              <p>Realiza el intercambio de manera segura y comienza a disfrutar de tus nuevos libros.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="benefits-container">
          <h2 className="section-title">BookShare en Números</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <h4>1,000+</h4>
              <p>Estudiantes Activos</p>
            </div>
            <div className="benefit-item">
              <h4>5,000+</h4>
              <p>Libros Disponibles</p>
            </div>
            <div className="benefit-item">
              <h4>70%</h4>
              <p>Ahorro Promedio</p>
            </div>
            <div className="benefit-item">
              <h4>100%</h4>
              <p>Gratis y Seguro</p>
            </div>
          </div>
        </div>
      </section>

      <section id="contacto" className="cta-section">
        <div className="cta-content">
          <h2>¿Listo para Empezar?</h2>
          <p className="cta-description">Únete a miles de estudiantes que ya están ahorrando en sus libros de texto mientras ayudan al medio ambiente.</p>
          <button className="btn btn-primary btn-large" onClick={handleRegister}>
            Crear Cuenta Gratis
          </button>
        </div>
      </section>

      <footer className="footer">
        <p>&copy; 2026 BookShare - Plataforma de Intercambio de Libros Estudiantiles. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default LandingPage;