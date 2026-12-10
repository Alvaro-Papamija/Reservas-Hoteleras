import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Habitacion } from '../types/hotel';
import { formatCOP, getEstadoHabitacionColor } from '../utils/formatters';
import {
  SlidersHorizontal,
  BedDouble,
  Users,
  Eye,
  Calendar,
  Sparkles,
  Check,
  Images,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';

interface CatalogSectionProps {
  onSelectHabitacion: (hab: Habitacion) => void;
  onOpenDetails: (hab: Habitacion) => void;
  onOpenAIRecommendation?: () => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  onSelectHabitacion,
  onOpenDetails,
  onOpenAIRecommendation,
}) => {
  const { habitaciones, tipos, getRatingHabitacion } = useHotel();

  const [selectedTipo, setSelectedTipo] = useState<number | 'todos'>('todos');
  const [selectedPiso, setSelectedPiso] = useState<number | 'todos'>('todos');
  const [sortBy, setSortBy] = useState<'menor' | 'mayor' | 'defecto'>('defecto');
  const [soloDisponibles, setSoloDisponibles] = useState<boolean>(false);

  // Filtered rooms
  const filteredRooms = habitaciones
    .filter((h) => {
      if (selectedTipo !== 'todos' && h.id_tipo !== selectedTipo) return false;
      if (selectedPiso !== 'todos' && h.piso !== selectedPiso) return false;
      if (soloDisponibles && h.estado !== 'DISPONIBLE') return false;
      return true;
    })
    .sort((a, b) => {
      const precioA = tipos.find((t) => t.id_tipo === a.id_tipo)?.precio_base || 0;
      const precioB = tipos.find((t) => t.id_tipo === b.id_tipo)?.precio_base || 0;
      if (sortBy === 'menor') return precioA - precioB;
      if (sortBy === 'mayor') return precioB - precioA;
      return a.id_habitacion - b.id_habitacion;
    });

  const getTipo = (idTipo: number) => tipos.find((t) => t.id_tipo === idTipo);

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-[#E5DDD2] gap-4">
        <div>
          {/* Metadata kicker */}
          <span className="gold-hairline mb-3 block" />
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9A4319] mb-2">
            Colección Arquitectónica · 30 Habitaciones
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-[#1F1B18] tracking-tight">
            Catálogo de Habitaciones & Suites
          </h2>
          <p className="text-sm sm:text-[15px] text-[#5C554E] mt-2 max-w-2xl leading-relaxed">
            Diseñadas con materiales nobles, textiles orgánicos y vistas despejadas. Cada estancia ofrece insonorización superior y descanso reparador.
          </p>
        </div>

        {/* Counter and AI Recommendation Trigger */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          {onOpenAIRecommendation && (
            <button
              onClick={onOpenAIRecommendation}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#161412] hover:bg-[#231F1C] text-[#F5E9D0] border border-[#C89B3C]/40 text-xs font-semibold shadow-sm transition-colors self-start sm:self-auto"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E5C16C]" />
              <span>Recomendador IA</span>
            </button>
          )}
          <div className="text-xs text-[#5C554E] font-mono-numbers">
            Mostrando <span className="font-bold text-[#1F1B18]">{filteredRooms.length}</span> de 30 estancias
          </div>
        </div>
      </div>

      {/* Filter and Segmented Controls (interactive buttons per §1.A) */}
      <div className="surface-card rounded-3xl p-5 sm:p-6 mb-10 space-y-4">
        {/* Row 1: Tipo de habitación tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-semibold text-[#5C554E] mr-1 shrink-0">Tipo:</span>
          <button
            onClick={() => setSelectedTipo('todos')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              selectedTipo === 'todos'
                ? 'bg-[#9A4319] text-white shadow-xs'
                : 'bg-[#F7F4EE] text-[#5C554E] hover:bg-[#EFE9DF] hover:text-[#1F1B18]'
            }`}
          >
            Todas ({habitaciones.length})
          </button>
          {tipos.map((t) => {
            const count = habitaciones.filter((h) => h.id_tipo === t.id_tipo).length;
            return (
              <button
                key={t.id_tipo}
                onClick={() => setSelectedTipo(t.id_tipo)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  selectedTipo === t.id_tipo
                    ? 'bg-[#9A4319] text-white shadow-xs'
                    : 'bg-[#F7F4EE] text-[#5C554E] hover:bg-[#EFE9DF] hover:text-[#1F1B18]'
                }`}
              >
                {t.nombre} ({count})
              </button>
            );
          })}
        </div>

        {/* Row 2: Secondary filters: Floor, Sort, and Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFE9DF] text-xs">
          {/* Floors */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#5C554E] mr-1">Ubicación:</span>
            {['todos', 1, 2, 3].map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPiso(p as any)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  selectedPiso === p
                    ? 'bg-[#161412] text-[#F5E9D0] font-medium'
                    : 'bg-[#F0EAE0] text-[#5C554E] hover:bg-[#E5DDD2] hover:text-[#1F1B18]'
                }`}
              >
                {p === 'todos' ? 'Todos los pisos' : `Piso ${p}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Solo disponibles checkbox */}
            <label className="flex items-center gap-2 cursor-pointer text-[#1F1B18]">
              <input
                type="checkbox"
                checked={soloDisponibles}
                onChange={(e) => setSoloDisponibles(e.target.checked)}
                className="w-4 h-4 rounded accent-[#9A4319] border-[#D5CABD]"
              />
              <span>Solo disponibles ahora</span>
            </label>

            {/* Sorting */}
            <div className="flex items-center gap-1.5">
              <span className="text-[#5C554E]">Ordenar:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 bg-[#FAF8F4] border border-[#E5DDD2] rounded-xl text-xs text-[#1F1B18] focus:border-[#9A4319] outline-none"
              >
                <option value="defecto">Por número</option>
                <option value="menor">Precio: menor a mayor</option>
                <option value="mayor">Precio: mayor a menor</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
        {filteredRooms.map((hab, idx) => {
          const tipo = getTipo(hab.id_tipo);
          const precio = tipo ? tipo.precio_base : 180000;
          const statusStyle = getEstadoHabitacionColor(hab.estado);

          return (
            <motion.div
              key={hab.id_habitacion}
              layout
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: Math.min((idx % 6) * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-3xl overflow-hidden border border-[#E5DDD2] luxury-card flex flex-col group"
            >
              {/* Image with 65-75% height proportion, WebP with fallback, and native lazy loading */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F0EAE0]">
                <picture>
                  {hab.imagen.endsWith('.jpg') && (
                    <source
                      srcSet={hab.imagen.replace('.jpg', '.webp')}
                      type="image/webp"
                    />
                  )}
                  <img
                    src={hab.imagen}
                    alt={`Habitación ${hab.numero} ${tipo?.nombre}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    width={400}
                    height={300}
                    className="w-full h-full object-cover group-hover:scale-107 transition-transform duration-700 ease-out"
                  />
                </picture>
                <div className="absolute inset-0 bg-gradient-to-b from-[#161412]/40 via-transparent to-[#161412]/35 pointer-events-none" />
                {/* Clean Top Tags */}
                <div className="absolute top-3.5 left-3.5 bg-[#161412]/80 backdrop-blur-sm text-[#F7F4EE] border border-white/10 text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                  Habitación {hab.numero}
                </div>

                <div className={`absolute top-3.5 right-3.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 ring-1 ring-black/5 shadow-xs ${statusStyle.bg} ${statusStyle.text} backdrop-blur-sm`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                  <span>{statusStyle.label}</span>
                </div>

                <div className="absolute bottom-3 right-3 bg-[#161412]/80 backdrop-blur-sm text-[#F5E9D0] text-[10px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-xs border border-[#C89B3C]/30">
                  <Images className="w-3 h-3 text-[#E5C16C]" />
                  <span>Galería</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  {/* Quiet unboxed metadata */}
                  <div className="flex items-center gap-2 text-xs text-[#5C554E] mb-2">
                    <span className="font-semibold text-[#9A4319]">{tipo?.nombre}</span>
                    <span aria-hidden="true">·</span>
                    <span>Capacidad: {tipo?.capacidad} pers.</span>
                    <span aria-hidden="true">·</span>
                    <span>Piso {hab.piso}</span>
                  </div>

                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-lg font-display font-bold text-[#1F1B18] leading-snug">
                      Suite {hab.numero} · {tipo?.nombre}
                    </h3>
                    {(() => {
                      const rating = getRatingHabitacion(hab.id_habitacion);
                      return (
                        <div className="flex items-center gap-1 text-xs text-[#9A4319] font-semibold shrink-0 bg-[#FEF5E4] px-2 py-0.5 rounded-lg border border-[#EED8A8]">
                          <Star className="w-3.5 h-3.5 fill-[#C89B3C] text-[#C89B3C]" />
                          <span className="font-mono-numbers">{rating.promedio}</span>
                          {rating.total > 0 && (
                            <span className="text-[10px] text-[#5C554E] font-normal font-mono-numbers">({rating.total})</span>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <p className="text-[13px] text-[#5C554E] line-clamp-2 leading-relaxed mb-4">
                    {hab.descripcion}
                  </p>

                  {/* Services chips */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-5">
                    {hab.servicios.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-[#F7F4EE] border border-[#EFE9DF] text-[11px] font-medium text-[#5C554E]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer with Price and Actions */}
                <div className="pt-4 border-t border-[#EFE9DF] flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-[#5C554E] block">Tarifa por noche</span>
                    <span className="text-lg font-bold text-[#1F1B18] font-mono-numbers">
                      {formatCOP(precio)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenDetails(hab)}
                      className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] hover:border-[#C89B3C]/60 transition-colors text-xs font-semibold"
                      title="Ver ficha completa"
                      aria-label={`Ver ficha completa de habitación ${hab.numero}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onSelectHabitacion(hab)}
                      disabled={hab.estado === 'MANTENIMIENTO' || !hab.activa}
                      className={`px-5 py-2.5 rounded-xl text-xs font-semibold ${
                        hab.estado === 'MANTENIMIENTO' || !hab.activa
                          ? 'bg-[#EFE9DF] text-[#9C9389] cursor-not-allowed'
                          : 'btn-terracotta text-white'
                      }`}
                    >
                      Reservar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
