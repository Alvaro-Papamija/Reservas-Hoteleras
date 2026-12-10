import React, { useState, useEffect } from 'react';
import { useHotel } from '../context/HotelContext';
import { Habitacion } from '../types/hotel';
import { formatCOP, getEstadoHabitacionColor } from '../utils/formatters';
import { getTodayISO } from '../utils/validators';
import {
  X,
  BedDouble,
  Users,
  CheckCircle2,
  Calendar,
  Sparkles,
  MapPin,
  Clock,
  ShieldAlert,
  Wifi,
  Tv,
  Coffee,
  Waves,
  ChevronLeft,
  ChevronRight,
  Images,
  Star,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RoomDetailModalProps {
  habitacion: Habitacion | null;
  onClose: () => void;
  onProceedToBook: (hab: Habitacion, entrada?: string, salida?: string) => void;
}

// Curated high-resolution boutique hotel gallery fallbacks
const getRoomGallery = (hab: Habitacion): string[] => {
  if (hab.galeria && hab.galeria.length > 0) {
    return hab.galeria;
  }

  const galleryMap: Record<number, string[]> = {
    1: [
      hab.imagen,
      '/images/bano_marmol_jacuzzi.jpg',
      '/images/hero_resort_solarium_1794431399560.jpg',
      '/images/suite_balcon_atardecer.jpg',
    ],
    2: [
      hab.imagen,
      '/images/bano_marmol_jacuzzi.jpg',
      '/images/suite_balcon_atardecer.jpg',
      '/images/hero_resort_solarium_1794431399560.jpg',
    ],
    3: [
      hab.imagen,
      '/images/bano_marmol_jacuzzi.jpg',
      '/images/suite_familiar_terraza_1794431400995.jpg',
      '/images/hero_resort_solarium_1794431399560.jpg',
    ],
    4: [
      hab.imagen,
      '/images/bano_marmol_jacuzzi.jpg',
      '/images/suite_balcon_atardecer.jpg',
      '/images/hero_resort_solarium_1794431399560.jpg',
    ],
    5: [
      hab.imagen,
      '/images/suite_balcon_atardecer.jpg',
      '/images/bano_marmol_jacuzzi.jpg',
      '/images/hero_resort_solarium_1794431399560.jpg',
    ],
  };

  return galleryMap[hab.id_tipo] || [hab.imagen];
};

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  habitacion,
  onClose,
  onProceedToBook,
}) => {
  const { tipos, checkOverlap, calculateNights, getRatingHabitacion, getResenasHabitacion } = useHotel();

  const [fechaEntrada, setFechaEntrada] = useState('2026-12-15');
  const [fechaSalida, setFechaSalida] = useState('2026-12-18');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  // Accesibilidad: Cerrar modal con tecla Escape
  useEffect(() => {
    if (!habitacion) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [habitacion, onClose]);

  if (!habitacion) return null;

  const tipo = tipos.find((t) => t.id_tipo === habitacion.id_tipo);
  const precio = tipo ? tipo.precio_base : 180000;
  const statusStyle = getEstadoHabitacionColor(habitacion.estado);

  const photos = getRoomGallery(habitacion);
  const currentPhoto = photos[selectedPhotoIndex] || habitacion.imagen;

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const nights = calculateNights(fechaEntrada, fechaSalida);
  const hasOverlap = checkOverlap(habitacion.id_habitacion, fechaEntrada, fechaSalida);
  const ratingData = getRatingHabitacion(habitacion.id_habitacion);
  const resenasHab = getResenasHabitacion(habitacion.id_habitacion);

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto bg-[#161412]/75 backdrop-blur-xs"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle de Habitación ${habitacion.numero}`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-[28px] max-w-3xl w-full overflow-hidden shadow-2xl border border-[#E5DDD2] relative my-4 sm:my-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-stone-900/60 hover:bg-stone-900 text-white flex items-center justify-center transition-colors shadow-md"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top Interactive Image Gallery Banner */}
          <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-stone-950 select-none group">
            <motion.img
              key={currentPhoto}
              src={currentPhoto}
              alt={`Habitación ${habitacion.numero} - Foto ${selectedPhotoIndex + 1}`}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-black/30 pointer-events-none" />

            {/* Gallery Navigation Controls */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextPhoto}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Siguiente foto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Photo Counter Badge */}
            <div className="absolute top-4 left-4 z-20 bg-[#161412]/80 backdrop-blur-md text-[#F7F4EE] text-[11px] font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#C89B3C]/30">
              <Images className="w-3.5 h-3.5 text-[#E5C16C]" />
              <span>
                Foto {selectedPhotoIndex + 1} de {photos.length}
              </span>
            </div>

            {/* Room Title on Banner Bottom */}
            <div className="absolute bottom-16 sm:bottom-20 left-6 right-6 text-white pointer-events-none">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E5C16C] mb-1">
                <span>{tipo?.nombre}</span>
                <span aria-hidden="true">·</span>
                <span>Piso {habitacion.piso}</span>
                <span aria-hidden="true">·</span>
                <span>Capacidad {tipo?.capacidad} Huéspedes</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold">
                Habitación {habitacion.numero} · {tipo?.nombre}
              </h2>
            </div>

            {/* Thumbnail Strip */}
            {photos.length > 1 && (
              <div className="absolute bottom-3 left-6 right-6 z-20 flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
                {photos.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    onClick={() => setSelectedPhotoIndex(idx)}
                    className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-xl overflow-hidden shrink-0 transition-all border-2 ${
                      selectedPhotoIndex === idx
                        ? 'border-[#E5C16C] scale-105 shadow-md ring-2 ring-[#C89B3C]/40'
                        : 'border-white/30 opacity-60 hover:opacity-100 hover:border-white'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Miniatura ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 space-y-6 max-h-[calc(85vh-20rem)] overflow-y-auto">
            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-2">
                Descripción del Espacio
              </h4>
              <p className="text-[#1F1B18] text-sm leading-relaxed">
                {habitacion.descripcion} Cada detalle ha sido concebido para garantizar reposo profundo: lencería de algodón egipcio, climatización silenciosa de alta eficiencia y acabados en maderas nativas certificadas.
              </p>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-[#EFE9DF] text-xs text-[#5C554E]">
              <div className="flex flex-col">
                <span className="text-[#5C554E]">Capacidad:</span>
                <span className="font-semibold text-[#1F1B18] mt-0.5">Hasta {tipo?.capacidad} huéspedes</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#5C554E]">Ubicación:</span>
                <span className="font-semibold text-[#1F1B18] mt-0.5">Piso {habitacion.piso}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#5C554E]">Check-in:</span>
                <span className="font-semibold text-[#1F1B18] mt-0.5">3:00 PM</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#5C554E]">Check-out:</span>
                <span className="font-semibold text-[#1F1B18] mt-0.5">12:00 PM</span>
              </div>
            </div>

            {/* Services List */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-3">
                Servicios y Comodidades Incluidas
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1F1B18]">
                {habitacion.servicios.map((srv) => (
                  <div key={srv} className="flex items-center gap-2 py-1">
                    <CheckCircle2 className="w-4 h-4 text-[#9A4319] shrink-0" />
                    <span>{srv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ratings and Reviews Section */}
            <div className="pt-3 border-t border-[#EFE9DF]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F1B18]">
                    Opiniones y Calificaciones
                  </h4>
                  <div className="flex items-center gap-1 bg-[#FEF5E4] px-2.5 py-0.5 rounded-full border border-[#EED8A8]">
                    <Star className="w-3.5 h-3.5 fill-[#C89B3C] text-[#C89B3C]" />
                    <span className="text-xs font-bold text-[#9A4319] font-mono-numbers">
                      {ratingData.promedio > 0 ? ratingData.promedio.toFixed(1) : 'Nuevo'}
                    </span>
                    <span className="text-[11px] text-[#5C554E] font-mono-numbers">
                      ({ratingData.total} {ratingData.total === 1 ? 'opinión' : 'opiniones'})
                    </span>
                  </div>
                </div>
              </div>

              {resenasHab.length === 0 ? (
                <div className="p-4 bg-[#FAF8F4] rounded-2xl text-[#5C554E] text-xs text-center border border-[#E5DDD2]">
                  Esta habitación aún no cuenta con reseñas de huéspedes. Sé el primero en compartir tu experiencia tras tu estancia.
                </div>
              ) : (
                <div className="space-y-3">
                  {resenasHab.slice(0, 3).map((r) => (
                    <div
                      key={r.id_resena}
                      className="p-3.5 bg-[#FAF8F4] rounded-2xl border border-[#E5DDD2] text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1F1B18]">{r.cliente_nombre}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <Star
                              key={starVal}
                              className={`w-3 h-3 ${
                                starVal <= r.calificacion
                                  ? 'fill-[#C89B3C] text-[#C89B3C]'
                                  : 'text-[#D5CABD]'
                              }`}
                            />
                          ))}
                          <span className="text-[10px] text-[#5C554E] ml-1.5 font-mono-numbers">
                            {r.fecha}
                          </span>
                        </div>
                      </div>
                      <p className="text-[#5C554E] leading-relaxed italic">
                        "{r.comentario}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Availability Verification Box */}
            <div className="bg-[#FAF8F4] border border-[#E5DDD2] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1F1B18] uppercase tracking-wider">
                  <Calendar className="w-4 h-4 text-[#9A4319]" />
                  <span>Verificar Disponibilidad y Cotizar</span>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                  {statusStyle.label}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#5C554E] block mb-1">Fecha de Entrada</label>
                  <input
                    type="date"
                    min={getTodayISO()}
                    value={fechaEntrada}
                    onChange={(e) => setFechaEntrada(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD2] text-xs font-mono-numbers bg-white text-[#1F1B18] focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#5C554E] block mb-1">Fecha de Salida</label>
                  <input
                    type="date"
                    min={fechaEntrada || getTodayISO()}
                    value={fechaSalida}
                    onChange={(e) => setFechaSalida(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD2] text-xs font-mono-numbers bg-white text-[#1F1B18] focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none"
                  />
                </div>
              </div>

              {/* Status Message */}
              {hasOverlap ? (
                <div className="p-3 rounded-xl bg-[#FDECEC] border border-[#F3C5C7] text-[#B4232A] text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>
                    La habitación {habitacion.numero} ya tiene una reserva activa en esas fechas. Te invitamos a seleccionar otras fechas.
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-[#1F1B18] pt-2 border-t border-[#E5DDD2]">
                  <span>{nights} {nights === 1 ? 'noche' : 'noches'} x {formatCOP(precio)}</span>
                  <span className="font-bold text-[#9A4319] text-sm font-mono-numbers">
                    Total: {formatCOP(precio * nights)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-6 bg-[#FAF8F4] border-t border-[#E5DDD2] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-[#5C554E] block">Tarifa base por noche</span>
              <span className="text-xl font-bold text-[#1F1B18] font-mono-numbers">
                {formatCOP(precio)}
              </span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={onClose}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-[#E5DDD2] bg-white text-[#1F1B18] hover:bg-[#F0EAE0] text-xs font-semibold transition-colors"
              >
                Cerrar
              </button>
              <button
                onClick={() => onProceedToBook(habitacion, fechaEntrada, fechaSalida)}
                disabled={hasOverlap || habitacion.estado === 'MANTENIMIENTO' || !habitacion.activa}
                className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-semibold ${
                  hasOverlap || habitacion.estado === 'MANTENIMIENTO' || !habitacion.activa
                    ? 'bg-[#EFE9DF] text-[#9C9389] cursor-not-allowed'
                    : 'btn-terracotta text-white'
                }`}
              >
                Proceder a Reservar
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
