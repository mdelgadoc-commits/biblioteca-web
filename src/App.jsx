import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('jwt_token') || '');
  const [email, setEmail] = useState('admin@demo.com');
  const [password, setPassword] = useState('123');
  const [libros, setLibros] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const res = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.mensaje || 'Error en login');

      localStorage.setItem('jwt_token', data.token);
      setToken(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!token) return;

    const cargarBiblioteca = async () => {
      try {
        const res = await fetch(`${API_URL}/api/libros`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 401 || res.status === 403) {
          cerrarSesion();
          return;
        }

        const data = await res.json();
        setLibros(data.recursos || []);
      } catch (err) {
        setError('No se pudo conectar con el servidor.');
      }
    };

    cargarBiblioteca();
  }, [token]);

  const cerrarSesion = () => {
    localStorage.removeItem('jwt_token');
    setToken('');
    setLibros([]);
  };

  if (!token) {
    return (
      <div style={styles.container}>
        <form onSubmit={handleLogin} style={styles.card}>
          <h2>📚 Biblioteca Digital (Demo)</h2>
          <p style={{ color: '#666', fontSize: '14px' }}>Inicia sesión para obtener tu JWT y acceder a los recursos de Drive.</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo"
            style={styles.input}
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            style={styles.input}
            required
          />
          <button type="submit" style={styles.button} disabled={cargando}>
            {cargando ? 'Validando...' : 'Iniciar Sesión'}
          </button>
          {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '30px auto', padding: '0 20px', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: '15px' }}>
        <h2>📚 Catálogo de Recursos (Protegido con JWT)</h2>
        <button onClick={cerrarSesion} style={{ ...styles.button, backgroundColor: '#dc2626', width: 'auto' }}>
          Cerrar Sesión
        </button>
      </header>

      <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '8px', margin: '20px 0', fontSize: '12px', wordBreak: 'break-all' }}>
        <strong>🔑 Bearer Token activo:</strong> <code>{token}</code>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
        {libros.map((libro) => (
          <div key={libro.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
              {libro.categoria}
            </span>
            <h3 style={{ margin: '12px 0 8px' }}>{libro.titulo}</h3>
            <p style={{ color: '#475569', fontSize: '14px', minHeight: '40px' }}>{libro.descripcion}</p>
            <a
              href={libro.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-block', marginTop: '10px', background: '#2563eb', color: '#fff', padding: '8px 14px', borderRadius: '6px', textDecoration: 'none', fontSize: '14px' }}
            >
              Abrir en Google Drive ↗
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', background: '#f8fafc' },
  card: { background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '340px' },
  input: { width: '100%', padding: '10px', margin: '8px 0', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' },
  button: { width: '100%', padding: '10px', marginTop: '10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};
