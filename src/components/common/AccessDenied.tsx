import React from 'react';
import { ShieldAlert, ArrowLeft, LogIn, Lock } from 'lucide-react';
import { RolUsuario } from '../../types/hotel';

interface AccessDeniedProps {
  requiredRole?: RolUsuario | string;
  currentRole: RolUsuario;
  currentUserNombre?: string;
  isUnauthenticated?: boolean;
  onGoHome: () => void;
  onOpenAuth?: () => void;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  requiredRole = 'ADMINISTRADOR',
  currentRole,
  currentUserNombre = 'Usuario',
  isUnauthenticated = false,
  onGoHome,
  onOpenAuth,
}) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="surface-card max-w-md w-full rounded-[28px] p-8 text-center relative overflow-hidden">
        {/* Accent Bar */}
        <div className={`absolute top-0 left-0 right-0 h-1.5 ${isUnauthenticated ? 'bg-gradient-to-r from-[#9A4319] via-[#C89B3C] to-[#7D3411]' : 'bg-gradient-to-r from-[#9A4319] via-[#B4232A] to-[#C89B3C]'}`} />

        {/* Icon */}
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xs border ${
          isUnauthenticated
            ? 'bg-[#F5E9D0] text-[#9A4319] border-[#EED8A8]'
            : 'bg-[#FDECEC] text-[#B4232A] border-[#F3C5C7]'
        }`}>
          {isUnauthenticated ? <Lock className="w-8 h-8 text-[#9A4319]" /> : <ShieldAlert className="w-8 h-8" />}
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EAE0] text-[#5C554E] text-xs font-semibold tracking-wider uppercase mb-3">
          <Lock className="w-3 h-3 text-[#9A4319]" />
          <span>{isUnauthenticated ? 'Autenticación Requerida' : 'Error 403 · Acceso No Autorizado'}</span>
        </div>

        <h2 className="font-serif-luxury text-2xl font-bold text-[#1F1B18] mb-2">
          {isUnauthenticated ? 'Portal del Huésped Privado' : 'Área Protegida por Roles'}
        </h2>

        <p className="text-sm text-[#5C554E] leading-relaxed mb-6">
          {isUnauthenticated ? (
            'Para consultar el historial y el estado de tus reservas en Alborada Hotel Boutique, por favor inicia sesión o crea tu cuenta de huésped.'
          ) : (
            <>
              Esta vista está restringida y requiere privilegios de{' '}
              <strong className="text-[#9A4319] bg-[#FEF5E4] border border-[#EED8A8] px-1.5 py-0.5 rounded font-bold">
                {requiredRole}
              </strong>
              . Tu rol activo actual es{' '}
              <span className="font-semibold text-[#1F1B18]">{currentRole}</span>.
            </>
          )}
        </p>

        {/* User Context Info Card */}
        <div className="bg-[#FAF8F4] rounded-2xl p-3.5 mb-6 text-left border border-[#E5DDD2] text-xs">
          <div className="text-[#5C554E] font-medium mb-1 uppercase tracking-wider text-[10px]">
            Sesión Identificada:
          </div>
          <div className="font-bold text-[#1F1B18]">{currentUserNombre}</div>
          <div className="text-[#5C554E] text-[11px] mt-0.5">
            Estado de sesión:{' '}
            <span className={`font-mono font-semibold ${isUnauthenticated ? 'text-[#9A4319]' : 'text-[#1F1B18]'}`}>
              {isUnauthenticated ? 'No autenticado (Invitado)' : `Rol activo: ${currentRole}`}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onGoHome}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] text-xs font-semibold transition-colors active:scale-98"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Inicio</span>
          </button>

          {onOpenAuth && (
            <button
              onClick={onOpenAuth}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors active:scale-98 ${
                isUnauthenticated
                  ? 'btn-terracotta text-white'
                  : 'bg-[#161412] hover:bg-[#231F1C] text-[#F5E9D0]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>{isUnauthenticated ? 'Iniciar Sesión' : 'Cambiar Perfil'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
