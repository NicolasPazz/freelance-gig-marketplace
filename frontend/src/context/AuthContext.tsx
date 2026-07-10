import { createContext, useContext, useState, type ReactNode } from 'react';

interface UsuarioMock {
  id: string;
  nombre: string;
  apellido: string;
  rol: 'cliente' | 'freelancer';
}

const USUARIOS_MOCK: UsuarioMock[] = [
  { id: 'user-1', nombre: 'Ana', apellido: 'López', rol: 'freelancer' },
  { id: 'user-2', nombre: 'Carlos', apellido: 'García', rol: 'cliente' },
];

interface AuthContextType {
  usuario: UsuarioMock;
  cambiarUsuario: () => void;
  esCliente: boolean;
  esFreelancer: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

/**
 * Provee autenticación mock alternando entre Ana (freelancer) y Carlos (cliente).
 * Un usuario es exclusivamente cliente O freelancer, nunca ambos.
 * Los flags `esCliente` / `esFreelancer` simplifican el renderizado condicional.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState(USUARIOS_MOCK[1]);

  function cambiarUsuario() {
    setUsuario((prev) => (prev.id === USUARIOS_MOCK[0].id ? USUARIOS_MOCK[1] : USUARIOS_MOCK[0]));
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cambiarUsuario,
        esCliente: usuario.rol === 'cliente',
        esFreelancer: usuario.rol === 'freelancer',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook para acceder al contexto de autenticación. */
export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
