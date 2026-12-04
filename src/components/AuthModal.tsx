import React, { useState, useEffect } from 'react';
import { useHotel } from '../context/HotelContext';
import { AuthService } from '../utils/authService';
import { TipoDocumentoLegal } from '../types/hotel';
import {
  X,
  User,
  ShieldCheck,
  Sparkles,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  LogOut,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onOpenLegal?: (doc: TipoDocumentoLegal) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  onOpenLegal,
}) => {
  const {
    currentUser,
    currentRole,
    isAuthenticated,
    login,
    register,
    switchRole,
    logout,
    resetToInitialData,
  } = useHotel();

  // Tab State: 'login' | 'register'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialMode);

  // Form Fields
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [persistSession, setPersistSession] = useState(false);

  // Colombian Legal Compliance Checkboxes (desmarcadas por defecto - Ley 1581 de 2012 / Ley 1480 de 2011)
  const [authAceptaTerminos, setAuthAceptaTerminos] = useState(false);
  const [authAutorizaDatos, setAuthAutorizaDatos] = useState(false);

  // Validation & Error States
  const [fieldErrors, setFieldErrors] = useState<{ nombre?: string; correo?: string; contrasena?: string }>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Rate Limiting (Brute Force Protection)
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  // Quick Evaluator Switcher Accordion
  const [showDemoProfiles, setShowDemoProfiles] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  // Sincronizar estado de bloqueo al abrir modal
  useEffect(() => {
    if (isOpen) {
      const rateLimit = AuthService.checkRateLimit();
      if (rateLimit.isBlocked) {
        setIsLocked(true);
        setLockoutRemaining(rateLimit.remainingSeconds);
      } else {
        setIsLocked(false);
        setLockoutRemaining(0);
      }
    }
  }, [isOpen]);

  // Accesibilidad: Cerrar modal con tecla Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Contador de bloqueo decreciente
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLocked && lockoutRemaining > 0) {
      timer = setInterval(() => {
        setLockoutRemaining((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            setGlobalError(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isLocked, lockoutRemaining]);

  if (!isOpen) return null;

  // Validación de campos en tiempo real / submit
  const validateForm = (): boolean => {
    const errors: { nombre?: string; correo?: string; contrasena?: string } = {};

    if (activeTab === 'register') {
      const nameVal = AuthService.validateName(nombre);
      if (!nameVal.valid) errors.nombre = nameVal.error;
    }

    const emailVal = AuthService.validateEmail(correo);
    if (!emailVal.valid) errors.correo = emailVal.error;

    const passVal = AuthService.validatePassword(contrasena);
    if (!passVal.valid) errors.contrasena = passVal.error;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError(null);
    setSuccessMessage(null);

    if (isLocked) {
      setGlobalError(`Demasiados intentos fallidos. Espere ${lockoutRemaining} segundos.`);
      return;
    }

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      if (activeTab === 'login') {
        const result = await login(correo, contrasena, persistSession);

        if (result.success) {
          setNombre('');
          setCorreo('');
          setContrasena('');
          setSuccessMessage('¡Inicio de sesión exitoso!');
          setTimeout(() => {
            onClose();
            setSuccessMessage(null);
          }, 800);
        } else {
          if (result.isRateLimited) {
            setIsLocked(true);
            setLockoutRemaining(result.retryAfterSeconds || 900);
          }
          // Error genérico OWASP
          setGlobalError(result.error || 'Correo o contraseña incorrectos');
        }
      } else {
        if (!authAceptaTerminos || !authAutorizaDatos) {
          setGlobalError('Debe aceptar los Términos y Condiciones y autorizar el Tratamiento de Datos Personales para crear su cuenta.');
          setIsLoading(false);
          return;
        }

        const result = await register(nombre, correo, contrasena);

        if (result.success) {
          setNombre('');
          setCorreo('');
          setContrasena('');
          setSuccessMessage('¡Cuenta creada y sesión iniciada con éxito!');
          setTimeout(() => {
            onClose();
            setSuccessMessage(null);
          }, 900);
        } else {
          setGlobalError(result.error || 'No se pudo completar el registro.');
        }
      }
    } catch {
      setGlobalError('Ocurrió un error al procesar la solicitud.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    AuthService.clearFailedAttempts();
    setIsLocked(false);
    setLockoutRemaining(0);
    setGlobalError(null);
    resetToInitialData();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2500);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-stone-950/80 backdrop-blur-xs"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Autenticación y Seguridad"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-3xl max-w-xl w-full p-7 sm:p-10 shadow-2xl border border-stone-200 relative max-h-[92vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Botón Cerrar */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400 hover:text-stone-700 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Encabezado */}
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-amber-800 text-amber-50 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Lock className="w-7 h-7 text-amber-200" />
            </div>
            <h3 className="text-2xl font-display font-bold text-stone-900">
              Autenticación & Seguridad
            </h3>
            <p className="text-sm text-stone-500 mt-1">
              {isAuthenticated ? (
                <span>
                  Sesión activa: <strong className="text-stone-800">{currentUser.nombre}</strong> ({currentRole})
                </span>
              ) : (
                <span>Accede a tus reservas y gestiona tu estancia con total seguridad.</span>
              )}
            </p>
          </div>

          {/* Estado de sesión activa: solo mostrar perfil y botón de Cerrar Sesión para evitar filtración de datos */}
          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-amber-800 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                  {(currentUser.nombre || 'US').substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-stone-900 truncate">{currentUser.nombre}</div>
                  <div className="text-xs text-stone-600 truncate">{currentUser.correo}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-stone-900 text-amber-300">
                    {currentRole}
                  </span>
                </div>
              </div>

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  logout();
                  setNombre('');
                  setCorreo('');
                  setContrasena('');
                  setGlobalError(null);
                  setFieldErrors({});
                  setActiveTab('login');
                  setSuccessMessage('Sesión finalizada con éxito.');
                  setTimeout(() => setSuccessMessage(null), 2000);
                }}
                className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          ) : (
            <>
          {/* Selector de Pestañas: Login vs Registro */}
          <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setGlobalError(null);
                setFieldErrors({});
              }}
              className={`py-2.5 text-sm font-semibold rounded-xl transition-all ${
                activeTab === 'login'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setGlobalError(null);
                setFieldErrors({});
              }}
              className={`py-2.5 text-sm font-semibold rounded-xl transition-all ${
                activeTab === 'register'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {/* Alerta de Bloqueo por Fuerza Bruta (OWASP Rate Limiting) */}
          {isLocked && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Acceso bloqueado temporalmente por seguridad</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Demasiados intentos fallidos. Tiempo de espera:{' '}
                  <span className="font-bold font-mono">
                    {Math.floor(lockoutRemaining / 60)}m {lockoutRemaining % 60}s
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Mensajes Globales de Error / Éxito */}
          {globalError && !isLocked && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-800 font-medium animate-shake">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{globalError}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs text-emerald-800 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Formulario Principal */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Campo Nombre (Solo en Registro) */}
            {activeTab === 'register' && (
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                  Nombre Completo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (fieldErrors.nombre) setFieldErrors((prev) => ({ ...prev, nombre: undefined }));
                    }}
                    placeholder="Ej. Juan Pérez"
                    disabled={isLocked || isLoading}
                    className={`w-full pl-10 pr-4 py-3 text-sm rounded-xl border bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-800 transition-all ${
                      fieldErrors.nombre ? 'border-rose-400 bg-rose-50/20' : 'border-stone-200'
                    }`}
                  />
                </div>
                {fieldErrors.nombre && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.nombre}</p>
                )}
              </div>
            )}

            {/* Campo Correo */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (fieldErrors.correo) setFieldErrors((prev) => ({ ...prev, correo: undefined }));
                  }}
                  placeholder="ejemplo@hotelalborada.com"
                  disabled={isLocked || isLoading}
                  autoComplete="email"
                  className={`w-full pl-10 pr-4 py-3 text-sm rounded-xl border bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-800 transition-all ${
                    fieldErrors.correo ? 'border-rose-400 bg-rose-50/20' : 'border-stone-200'
                  }`}
                />
              </div>
              {fieldErrors.correo && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.correo}</p>
              )}
            </div>

            {/* Campo Contraseña */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={contrasena}
                  onChange={(e) => {
                    setContrasena(e.target.value);
                    if (fieldErrors.contrasena) setFieldErrors((prev) => ({ ...prev, contrasena: undefined }));
                  }}
                  placeholder="Mínimo 6 caracteres"
                  disabled={isLocked || isLoading}
                  autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                  className={`w-full pl-10 pr-11 py-3 text-sm rounded-xl border bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-800 transition-all ${
                    fieldErrors.contrasena ? 'border-rose-400 bg-rose-50/20' : 'border-stone-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.contrasena && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.contrasena}</p>
              )}
            </div>

            {/* Casillas de Cumplimiento Legal Colombiano (Solo en Registro) */}
            {activeTab === 'register' && (
              <div className="pt-2 pb-1 space-y-2 border-t border-stone-100 text-[11px] text-stone-600">
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={authAceptaTerminos}
                    onChange={(e) => setAuthAceptaTerminos(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-amber-800 focus:ring-amber-800 w-3.5 h-3.5 shrink-0"
                    required
                  />
                  <span>
                    He leído y acepto los{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegal?.('terminos')}
                      className="text-amber-800 underline font-semibold hover:text-amber-900 inline-flex items-center gap-0.5"
                    >
                      Términos y Condiciones
                      <ExternalLink className="w-2.5 h-2.5" />
                    </button>{' '}
                    de Alborada Hotel Boutique. <span className="text-rose-500 font-bold">*</span>
                  </span>
                </label>

                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={authAutorizaDatos}
                    onChange={(e) => setAuthAutorizaDatos(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-amber-800 focus:ring-amber-800 w-3.5 h-3.5 shrink-0"
                    required
                  />
                  <span>
                    Autorizo de manera previa, expresa e informada el tratamiento de mis datos personales según la{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegal?.('privacidad')}
                      className="text-amber-800 underline font-semibold hover:text-amber-900 inline-flex items-center gap-0.5"
                    >
                      Política de Tratamiento de Información (PTI)
                      <ExternalLink className="w-2.5 h-2.5" />
                    </button>{' '}
                    (Ley 1581 de 2012). <span className="text-rose-500 font-bold">*</span>
                  </span>
                </label>
              </div>
            )}

            {/* Recordar Sesión */}
            {activeTab === 'login' && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-stone-600 select-none">
                  <input
                    type="checkbox"
                    checked={persistSession}
                    onChange={(e) => setPersistSession(e.target.checked)}
                    className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 w-3.5 h-3.5"
                  />
                  <span>Recordar sesión</span>
                </label>
                <span className="text-[11px] text-stone-400 italic">Sesión con token seguro</span>
              </div>
            )}

            {/* Botón de Envío */}
            <button
              type="submit"
              disabled={isLocked || isLoading}
              className="w-full py-3.5 px-5 bg-amber-800 hover:bg-amber-900 disabled:bg-stone-300 text-white rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando credenciales...</span>
                </>
              ) : activeTab === 'login' ? (
                <span>Iniciar Sesión</span>
              ) : (
                <span>Registrarme</span>
              )}
            </button>
          </form>

          {/* Acordeón para Evaluadores / Cambio Rápido de Rol (Exclusivo entorno de desarrollo/pruebas) */}
          {import.meta.env.DEV && (
            <>
              <div className="mt-5 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowDemoProfiles(!showDemoProfiles)}
                  className="w-full py-1 text-[11px] font-bold text-stone-500 hover:text-stone-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Acceso Rápido para Evaluadores (Perfiles Demo)
                  </span>
                  {showDemoProfiles ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showDemoProfiles && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-1.5 mt-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        switchRole('ADMINISTRADOR');
                        onClose();
                      }}
                      className="w-full p-2 rounded-xl border border-stone-200 hover:border-amber-700 bg-stone-50/70 text-left flex items-center justify-between transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-stone-900 text-amber-300 flex items-center justify-center font-bold text-[10px]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-stone-900">Alvaro Papamija (Admin)</div>
                          <div className="text-[10px] text-stone-500">alvaro@hotelalborada.com · Pass: Admin123*</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-amber-800 font-bold">Auto-login</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        switchRole('RECEPCIONISTA');
                        onClose();
                      }}
                      className="w-full p-2 rounded-xl border border-stone-200 hover:border-amber-700 bg-stone-50/70 text-left flex items-center justify-between transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-blue-700 text-white flex items-center justify-center font-bold text-[10px]">
                          REC
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-stone-900">Carolina Méndez (Recepción)</div>
                          <div className="text-[10px] text-stone-500">recepcion@hotelalborada.com · Pass: Recepcion123*</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-amber-800 font-bold">Auto-login</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        switchRole('CLIENTE');
                        login('laura.gomez@ejemplo.com', 'Cliente123*');
                        onClose();
                      }}
                      className="w-full p-2 rounded-xl border border-stone-200 hover:border-amber-700 bg-stone-50/70 text-left flex items-center justify-between transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-amber-700 text-white flex items-center justify-center font-bold text-[10px]">
                          LG
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-stone-900">Laura Gómez (Huésped)</div>
                          <div className="text-[10px] text-stone-500">laura.gomez@ejemplo.com · Pass: Cliente123*</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-amber-800 font-bold">Auto-login</span>
                    </button>
                  </motion.div>
                )}
              </div>

              {/* Pie de restablecer datos semilla */}
              <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
                <button
                  onClick={handleReset}
                  className="hover:text-stone-700 flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Restablecer datos demo</span>
                </button>
                <span>Seguridad OWASP ASVS v4</span>
              </div>

              {resetNotice && (
                <div className="mt-2 p-1.5 bg-emerald-50 text-emerald-800 text-center rounded-lg text-[11px] font-medium">
                  Datos restablecidos con éxito.
                </div>
              )}
            </>
          )}
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
