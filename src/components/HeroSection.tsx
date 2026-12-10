import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Calendar, Users, BedDouble, Search, ChevronRight, Award, Compass, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { getTodayISO } from '../utils/validators';

interface HeroSectionProps {
  onSearch: (params: { entrada: string; salida: string; huespedes: number; tipoId?: number }) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const { tipos } = useHotel();

  // Dates initialized with realistic upcoming dates (e.g. 15/12/2026 from user flow)
  const [fechaEntrada, setFechaEntrada] = useState('2026-12-15');
  const [fechaSalida, setFechaSalida] = useState('2026-12-18');
  const [huespedes, setHuespedes] = useState(2);
  const [tipoId, setTipoId] = useState<number | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fechaEntrada || !fechaSalida) {
      setErrorMsg('Por favor selecciona las fechas de entrada y salida.');
      return;
    }

    const todayISO = getTodayISO();
    if (fechaEntrada < todayISO) {
      setErrorMsg('La fecha de entrada no puede ser anterior a la fecha actual.');
      return;
    }

    const start = new Date(`${fechaEntrada}T00:00:00`);
    const end = new Date(`${fechaSalida}T00:00:00`);

    if (end <= start) {
      setErrorMsg('La fecha de salida debe ser posterior a la fecha de entrada.');
      return;
    }

    if (huespedes <= 0) {
      setErrorMsg('El número de huéspedes debe ser al menos 1.');
      return;
    }

    onSearch({
      entrada: fechaEntrada,
      salida: fechaSalida,
      huespedes,
      tipoId,
    });
  };

  return (
    <section className="relative min-h-[520px] sm:min-h-[620px] lg:min-h-[680px] flex items-center justify-center overflow-hidden">
      {/* Background Image with WebP format, Fallback, LCP High Fetch Priority and Explicit Dimensions */}
      <div className="absolute inset-0 z-0">
        <picture>
          <source
            srcSet="/images/hero_resort_solarium_1794431399560.webp"
            type="image/webp"
          />
          <img
            src="/images/hero_resort_solarium_1794431399560.jpg"
            alt="Alborada Hotel Boutique Solárium y Piscina"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            width={1920}
            height={1080}
            className="w-full h-full object-cover object-center animate-ken-burns"
          />
        </picture>
        {/* Measured dark scrim for 4.5:1 WCAG contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/94 via-[#161412]/55 to-[#161412]/30" />
        {/* Ambient golden luxury orbs */}
        <div className="ambient-orb -top-24 -right-20" />
        <div className="ambient-orb -bottom-28 -left-24" style={{ animationDelay: '-5.5s' }} />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center lg:text-left flex flex-col justify-between h-full">
        <div className="max-w-3xl mb-12">
          {/* Quiet editorial text kicker with hairline */}
          <div className="flex justify-center lg:justify-start mb-3">
            <span className="gold-hairline" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-[#E5C16C] mb-4"
          >
            <span>Hospitalidad Colombiana</span>
            <span aria-hidden="true">·</span>
            <span>Arquitectura Sensorial</span>
            <span aria-hidden="true">·</span>
            <span>30 Suites Exclusivas</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-serif-luxury text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-white leading-[1.15] text-balance mb-6"
          >
            Donde el descanso sereno se funde con la calidez caribeña
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-base sm:text-lg text-[#F0EAE0]/90 font-normal leading-relaxed max-w-2xl"
          >
            Descubre un refugio de diseño con piscina sinfín, gastronomía autóctona y terrazas panorámicas. Reserva directamente con disponibilidad garantizada y sin intermediarios.
          </motion.p>
        </div>

        {/* Availability Search Bar Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="surface-floating backdrop-blur-xl rounded-[28px] p-5 sm:p-7 max-w-5xl mx-auto lg:mx-0 w-full"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Check-in */}
              <div className="flex flex-col text-left">
                <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#9A4319]" />
                  <span>Fecha de Entrada</span>
                </label>
                <input
                  type="date"
                  min={getTodayISO()}
                  value={fechaEntrada}
                  onChange={(e) => setFechaEntrada(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors font-mono-numbers"
                  required
                />
              </div>

              {/* Check-out */}
              <div className="flex flex-col text-left">
                <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#9A4319]" />
                  <span>Fecha de Salida</span>
                </label>
                <input
                  type="date"
                  min={fechaEntrada || getTodayISO()}
                  value={fechaSalida}
                  onChange={(e) => setFechaSalida(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors font-mono-numbers"
                  required
                />
              </div>

              {/* Guests */}
              <div className="flex flex-col text-left">
                <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#9A4319]" />
                  <span>Huéspedes</span>
                </label>
                <select
                  value={huespedes}
                  onChange={(e) => setHuespedes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors"
                >
                  <option value={1}>1 Huésped</option>
                  <option value={2}>2 Huéspedes</option>
                  <option value={3}>3 Huéspedes</option>
                  <option value={4}>4 Huéspedes</option>
                  <option value={5}>5 Huéspedes</option>
                </select>
              </div>

              {/* Room type filter (optional) */}
              <div className="flex flex-col text-left">
                <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-[#9A4319]" />
                  <span>Tipo de Habitación</span>
                </label>
                <select
                  value={tipoId || ''}
                  onChange={(e) => setTipoId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors"
                >
                  <option value="">Todas las opciones</option>
                  {tipos.map((t) => (
                    <option key={t.id_tipo} value={t.id_tipo}>
                      {t.nombre} (máx. {t.capacidad})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Error banner if invalid dates */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-[#FDECEC] border border-[#F3C5C7] text-[#B4232A] text-xs font-medium text-left">
                {errorMsg}
              </div>
            )}

            {/* Bottom action row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-[#EFE9DF]">
              <div className="flex items-center gap-2 text-xs text-[#5C554E]">
                <ShieldCheck className="w-4 h-4 text-[#1E6B47]" />
                <span>Garantía de mejor tarifa directa · Sin comisiones ocultas</span>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl btn-terracotta text-white font-semibold text-sm flex items-center justify-center gap-2 shrink-0 group"
              >
                <Search className="w-4 h-4" />
                <span>Consultar Disponibilidad</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
};
