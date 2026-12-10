import React, { useState, useRef, useEffect } from 'react';
import { useHotel } from '../context/HotelContext';
import { Notificacion, TipoNotificacion } from '../types/hotel';
import {
  Bell,
  CheckCircle2,
  CalendarCheck,
  Clock,
  Tag,
  AlertTriangle,
  Info,
  Check,
  ArrowRight,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const NotificationsDropdown: React.FC = () => {
  const {
    notificaciones,
    marcarNotificacionLeida,
    marcarTodasNotificacionesLeidas,
    currentRole,
    currentUser,
    setActiveView,
  } = useHotel();

  const [isOpen, setIsOpen] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter notifications visible for current user & role
  const relevantNotifs = notificaciones.filter((n) => {
    if (n.destinatario_correo && n.destinatario_correo.toLowerCase() !== currentUser.correo.toLowerCase()) {
      return false;
    }
    if (n.destinatario_rol && n.destinatario_rol !== 'TODOS' && n.destinatario_rol !== currentRole) {
      return false;
    }
    return true;
  });

  const unreadCount = relevantNotifs.filter((n) => !n.leida).length;

  const displayedNotifs = filterUnread
    ? relevantNotifs.filter((n) => !n.leida)
    : relevantNotifs;

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getNotifIcon = (tipo: TipoNotificacion) => {
    switch (tipo) {
      case 'CONFIRMACION':
        return <CalendarCheck className="w-4 h-4 text-emerald-600" />;
      case 'RECORDATORIO':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'PROMOCION':
        return <Tag className="w-4 h-4 text-purple-600" />;
      case 'MANTENIMIENTO':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const handleNotifClick = (notif: Notificacion) => {
    marcarNotificacionLeida(notif.id_notificacion);
    if (notif.enlace_vista) {
      setActiveView(notif.enlace_vista);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#E5DDD2] bg-white hover:bg-[#FAF8F4] flex items-center justify-center text-[#1F1B18] transition-colors"
        title="Notificaciones automáticas"
        aria-label="Abrir centro de notificaciones"
      >
        <Bell className="w-4 h-4 text-[#5C554E]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#9A4319] text-white text-[10px] font-mono-numbers font-bold rounded-full flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-96 bg-white rounded-3xl shadow-2xl border border-[#E5DDD2] z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-[#FAF8F4] border-b border-[#EFE9DF] flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-sm text-[#1F1B18]">
                  Notificaciones del Sistema
                </h4>
                <span className="text-[11px] text-[#5C554E]">
                  {unreadCount} sin leer
                </span>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={marcarTodasNotificacionesLeidas}
                  className="text-[11px] font-semibold text-[#9A4319] hover:text-[#7D3411] flex items-center gap-1 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Marcar leídas</span>
                </button>
              )}
            </div>

            {/* Filter Toggle */}
            <div className="flex gap-1 border-b border-[#EFE9DF] text-xs font-medium text-[#5C554E] px-3 py-2 bg-[#F0EAE0]/60">
              <button
                onClick={() => setFilterUnread(false)}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  !filterUnread ? 'bg-white text-[#1F1B18] shadow-2xs font-semibold' : 'hover:text-[#1F1B18]'
                }`}
              >
                Todas ({relevantNotifs.length})
              </button>
              <button
                onClick={() => setFilterUnread(true)}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  filterUnread ? 'bg-white text-[#1F1B18] shadow-2xs font-semibold' : 'hover:text-[#1F1B18]'
                }`}
              >
                No leídas ({unreadCount})
              </button>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-[#EFE9DF] text-xs">
              {displayedNotifs.length === 0 ? (
                <div className="p-6 text-center text-[#5C554E]">
                  <Bell className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  <p>No tienes notificaciones pendientes.</p>
                </div>
              ) : (
                displayedNotifs.map((notif) => (
                  <div
                    key={notif.id_notificacion}
                    onClick={() => handleNotifClick(notif)}
                    className={`p-3.5 hover:bg-[#FAF8F4] transition-colors cursor-pointer flex items-start gap-3 ${
                      !notif.leida ? 'bg-[#FEF5E4]/50' : ''
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white border border-[#E5DDD2] shrink-0 mt-0.5">
                      {getNotifIcon(notif.tipo)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-[#1F1B18] truncate">
                          {notif.titulo}
                        </span>
                        {!notif.leida && (
                          <span className="w-2 h-2 rounded-full bg-[#9A4319] shrink-0" />
                        )}
                      </div>
                      <p className="text-[#5C554E] text-[11px] leading-relaxed line-clamp-2">
                        {notif.mensaje}
                      </p>
                      <div className="flex items-center justify-between mt-1 text-[10px] text-[#5C554E]">
                        <span className="font-mono-numbers">{notif.fecha}</span>
                        {notif.enlace_vista && (
                          <span className="text-[#9A4319] font-semibold flex items-center gap-0.5">
                            <span>Ver</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

