import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import {
  BedDouble,
  CalendarCheck,
  User,
  ShieldCheck,
  LogOut,
  Sparkles,
  Menu,
  X,
  Compass,
} from 'lucide-react';
import { NotificationsDropdown } from './NotificationsDropdown';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onOpenSearch }) => {
  const {
    currentRole,
    currentUser,
    isAuthenticated,
    activeView,
    setActiveView,
    switchRole,
    logout,
    reservas,
  } = useHotel();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Count active reservations for client (con soporte resiliente para snake_case y camelCase)
  const clientActiveCount = isAuthenticated && currentUser?.correo
    ? reservas.filter((r) => {
        const resEmail = (r.cliente_correo || (r as any).clienteCorreo || '').trim().toLowerCase();
        const userEmail = (currentUser?.correo || '').trim().toLowerCase();
        return resEmail === userEmail && (r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA');
      }).length
    : 0;

  return (
    <header className="sticky top-0 z-40 bg-[#F7F4EE]/92 backdrop-blur-xl border-b border-[#E5DDD2] shadow-[0_1px_12px_rgba(22,20,18,0.04)] transition-colors w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 xl:gap-4">
          {/* Zone 1: Brand Wordmark (1 element, single line) */}
          <button
            onClick={() => setActiveView(currentRole === 'ADMINISTRADOR' ? 'admin-dashboard' : currentRole === 'RECEPCIONISTA' ? 'admin-reservas' : 'inicio')}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4319] rounded-xl shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#9A4319] to-[#7D3411] text-[#F5E9D0] ring-1 ring-[#C89B3C]/35 flex items-center justify-center shadow-sm group-hover:brightness-105 transition-[filter]">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#E5C16C]" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1F1B18] leading-tight">
                Alborada
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium tracking-widest uppercase text-[#9A4319]">
                Hotel Boutique
              </span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Strict RBAC-filtered) */}
          <nav className="hidden lg:flex items-center gap-1.5 xl:gap-3 2xl:gap-5 text-xs xl:text-[13px] 2xl:text-sm font-medium text-[#5C554E]">
            {currentRole === 'CLIENTE' ? (
              <>
                <button
                  onClick={() => setActiveView('inicio')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'inicio' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Inicio
                </button>
                <button
                  onClick={() => setActiveView('habitaciones')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'habitaciones' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Habitaciones
                </button>
                <button
                  onClick={() => setActiveView('disponibilidad')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'disponibilidad' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Consultar Disponibilidad
                </button>
                {isAuthenticated && (
                  <button
                    onClick={() => setActiveView('mis-reservas')}
                    className={`flex items-center gap-1.5 hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                      activeView === 'mis-reservas' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                    }`}
                  >
                    <span>Mis Reservas</span>
                    {clientActiveCount > 0 && (
                      <span className="w-5 h-5 text-[11px] font-bold bg-[#F5E9D0] text-[#7D3411] ring-1 ring-[#C89B3C]/30 rounded-full flex items-center justify-center font-mono-numbers">
                        {clientActiveCount}
                      </span>
                    )}
                  </button>
                )}
              </>
            ) : currentRole === 'RECEPCIONISTA' ? (
              <>
                <button
                  onClick={() => setActiveView('admin-reservas')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-reservas' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Front-Desk (Reservas)
                </button>
                <button
                  onClick={() => setActiveView('admin-calendario')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-calendario' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Calendario
                </button>
                <button
                  onClick={() => setActiveView('admin-clientes')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-clientes' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Huéspedes
                </button>
                <button
                  onClick={() => setActiveView('disponibilidad')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'disponibilidad' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Disponibilidad
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveView('admin-dashboard')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-dashboard' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveView('admin-habitaciones')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-habitaciones' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  <span className="hidden 2xl:inline">Gestión </span>Habitaciones
                </button>
                <button
                  onClick={() => setActiveView('admin-reservas')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-reservas' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Reservas<span className="hidden 2xl:inline"> del Hotel</span>
                </button>
                <button
                  onClick={() => setActiveView('admin-calendario')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-calendario' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Calendario
                </button>
                <button
                  onClick={() => setActiveView('admin-clientes')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-clientes' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  <span className="hidden 2xl:inline">Directorio </span>Clientes
                </button>
                <button
                  onClick={() => setActiveView('admin-reportes')}
                  className={`hover:text-[#9A4319] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    activeView === 'admin-reportes' ? 'border-[#9A4319] text-[#1F1B18] font-semibold' : 'border-transparent'
                  }`}
                >
                  Reportes<span className="hidden 2xl:inline"> & Ocupación</span>
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action + Quick Role Switcher for Evaluation */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Role Simulator Toggle */}
            <div className="hidden sm:flex items-center p-0.5 sm:p-1 bg-[#EFE9DF] border border-[#E5DDD2] rounded-xl text-[11px] sm:text-xs font-medium">
              <button
                onClick={() => switchRole('CLIENTE')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-colors flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                  currentRole === 'CLIENTE'
                    ? 'bg-white text-[#1F1B18] shadow-xs font-semibold'
                    : 'text-[#5C554E] hover:text-[#1F1B18]'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Huésped</span>
              </button>
              <button
                onClick={() => switchRole('ADMINISTRADOR')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-colors flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                  currentRole === 'ADMINISTRADOR'
                    ? 'bg-[#161412] text-[#F5E9D0] shadow-xs font-semibold'
                    : 'text-[#5C554E] hover:text-[#1F1B18]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            </div>

            {/* Primary Action Button (en móvil vive dentro del menú desplegable para no saturar la barra superior) */}
            {currentRole === 'CLIENTE' ? (
              <button
                onClick={() => setActiveView('disponibilidad')}
                className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold tracking-wide text-white btn-terracotta rounded-xl whitespace-nowrap shrink-0"
              >
                Reservar Ahora
              </button>
            ) : (
              <button
                onClick={() => setActiveView('admin-reservas')}
                className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold tracking-wide text-[#F5E9D0] bg-[#161412] hover:bg-[#231F1C] border border-[#C89B3C]/30 active:scale-98 rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                Nueva Reserva
              </button>
            )}

            {/* Automated Notifications Center */}
            <NotificationsDropdown />

            {/* Profile / Switcher button */}
            <button
              onClick={onOpenAuth}
              title={isAuthenticated ? `Sesión activa: ${currentUser.nombre} (${currentRole})` : 'Iniciar sesión'}
              className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#E5DDD2] bg-white hover:bg-[#FAF8F4] flex items-center gap-1.5 text-xs text-[#1F1B18] transition-colors shrink-0 shadow-2xs"
            >
              <User className="w-3.5 h-3.5 text-[#5C554E]" />
              <span className="hidden md:inline font-medium text-[11px] max-w-[100px] truncate">
                {isAuthenticated ? currentUser.nombre.split(' ')[0] : 'Ingresar'}
              </span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#5C554E] hover:bg-[#EFE9DF]/70 transition-colors"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5DDD2] bg-[#F7F4EE] px-4 pt-3 pb-6 space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-[#E5DDD2]">
            <span className="text-xs text-[#5C554E]">Rol activo:</span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  switchRole('CLIENTE');
                  setMobileMenuOpen(false);
                }}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  currentRole === 'CLIENTE' ? 'bg-[#9A4319] text-white font-medium' : 'bg-[#EFE9DF] text-[#5C554E]'
                }`}
              >
                Huésped
              </button>
              <button
                onClick={() => {
                  switchRole('RECEPCIONISTA');
                  setMobileMenuOpen(false);
                }}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  currentRole === 'RECEPCIONISTA' ? 'bg-[#9A4319] text-white font-medium' : 'bg-[#EFE9DF] text-[#5C554E]'
                }`}
              >
                Recepción
              </button>
              <button
                onClick={() => {
                  switchRole('ADMINISTRADOR');
                  setMobileMenuOpen(false);
                }}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  currentRole === 'ADMINISTRADOR' ? 'bg-[#161412] text-[#F5E9D0] font-medium' : 'bg-[#EFE9DF] text-[#5C554E]'
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="flex flex-col space-y-2 text-sm font-medium text-[#1F1B18]">
            {currentRole === 'CLIENTE' ? (
              <>
                <button
                  onClick={() => {
                    setActiveView('inicio');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Inicio
                </button>
                <button
                  onClick={() => {
                    setActiveView('habitaciones');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Habitaciones
                </button>
                <button
                  onClick={() => {
                    setActiveView('disponibilidad');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Consultar Disponibilidad
                </button>
                {isAuthenticated && (
                  <button
                    onClick={() => {
                      setActiveView('mis-reservas');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left py-2 hover:text-[#9A4319] transition-colors flex items-center justify-between"
                  >
                    <span>Mis Reservas</span>
                    {clientActiveCount > 0 && (
                      <span className="text-xs px-2 py-0.5 bg-[#F5E9D0] text-[#7D3411] rounded-full font-mono-numbers">
                        {clientActiveCount}
                      </span>
                    )}
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setActiveView('admin-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Dashboard Ejecutivo
                </button>
                <button
                  onClick={() => {
                    setActiveView('admin-habitaciones');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Gestión Habitaciones
                </button>
                <button
                  onClick={() => {
                    setActiveView('admin-reservas');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Reservas del Hotel
                </button>
                <button
                  onClick={() => {
                    setActiveView('admin-calendario');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Calendario Visual
                </button>
                <button
                  onClick={() => {
                    setActiveView('admin-clientes');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Directorio Clientes
                </button>
                <button
                  onClick={() => {
                    setActiveView('admin-reportes');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 hover:text-[#9A4319] transition-colors"
                >
                  Reportes & Ocupación
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
