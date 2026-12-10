import React, { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import { useDebounce } from '../hooks/useDebounce';
import { Habitacion } from '../types/hotel';
import { formatCOP, formatDateDMY } from '../utils/formatters';
import { getTodayISO } from '../utils/validators';
import {
  Calendar,
  Users,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  Info,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';

interface DisponibilidadViewProps {
  initialEntrada?: string;
  initialSalida?: string;
  initialHuespedes?: number;
  initialTipoId?: number;
  onSelectHabitacion: (hab: Habitacion, entrada: string, salida: string, huespedes: number) => void;
  onOpenDetails: (hab: Habitacion) => void;
  onBackToHome: () => void;
}

export const DisponibilidadView: React.FC<DisponibilidadViewProps> = ({
  initialEntrada = '2026-12-15',
  initialSalida = '2026-12-18',
  initialHuespedes = 2,
  initialTipoId,
  onSelectHabitacion,
  onOpenDetails,
  onBackToHome,
}) => {
  const { tipos, searchDisponibilidad, calculateNights } = useHotel();

  const [entrada, setEntrada] = useState(initialEntrada);
  const [salida, setSalida] = useState(initialSalida);
  const [huespedes, setHuespedes] = useState(initialHuespedes);
  const [tipoId, setTipoId] = useState<number | undefined>(initialTipoId);
  const [filterPiso, setFilterPiso] = useState<string>('todos');

  // Debounced query values to prevent excessive recalculations
  const debouncedEntrada = useDebounce(entrada, 200);
  const debouncedSalida = useDebounce(salida, 200);
  const debouncedHuespedes = useDebounce(huespedes, 200);

  // Compute available rooms with memoization
  const rawResults = useMemo(() => {
    return searchDisponibilidad({
      fecha_entrada: debouncedEntrada,
      fecha_salida: debouncedSalida,
      huespedes: debouncedHuespedes,
      id_tipo: tipoId,
    });
  }, [debouncedEntrada, debouncedSalida, debouncedHuespedes, tipoId, searchDisponibilidad]);

  const availableRooms = useMemo(() => {
    return rawResults.filter((h) => {
      if (filterPiso !== 'todos' && h.piso.toString() !== filterPiso) return false;
      return true;
    });
  }, [rawResults, filterPiso]);

  const nights = calculateNights(entrada, salida);

  const getTipoName = (idTipo: number) => {
    return tipos.find((t) => t.id_tipo === idTipo)?.nombre || 'Habitación';
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Breadcrumb & Return */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E5DDD2]">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-semibold text-[#5C554E] hover:text-[#1F1B18] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Inicio</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#5C554E]">
          <span>Consulta en tiempo real</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#9A4319] font-semibold">Temporada Alta 2026</span>
        </div>
      </div>

      {/* Query Bar (Compact Editor) */}
      <div className="surface-card rounded-3xl p-5 sm:p-6 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider block mb-1.5">
              Entrada
            </label>
            <input
              type="date"
              min={getTodayISO()}
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors font-mono-numbers"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider block mb-1.5">
              Salida
            </label>
            <input
              type="date"
              min={entrada || getTodayISO()}
              value={salida}
              onChange={(e) => setSalida(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors font-mono-numbers"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider block mb-1.5">
              Huéspedes
            </label>
            <select
              value={huespedes}
              onChange={(e) => setHuespedes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Huésped' : 'Huéspedes'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#5C554E] uppercase tracking-wider block mb-1.5">
              Tipo de Habitación
            </label>
            <select
              value={tipoId || ''}
              onChange={(e) => setTipoId(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E5DDD2] text-[#1F1B18] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] outline-none transition-colors"
            >
              <option value="">Todos los tipos</option>
              {tipos.map((t) => (
                <option key={t.id_tipo} value={t.id_tipo}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stay summary bar */}
        <div className="mt-4 pt-4 border-t border-[#EFE9DF] flex flex-wrap items-center justify-between text-xs text-[#5C554E] gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-semibold text-[#1F1B18]">
              Estancia calculada: {nights} {nights === 1 ? 'noche' : 'noches'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Del {formatDateDMY(entrada)} al {formatDateDMY(salida)}
            </span>
            <span aria-hidden="true">·</span>
            <span>Para {huespedes} huéspedes</span>
          </div>

          {/* Quick floor filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#5C554E]">Piso:</span>
            {['todos', '1', '2', '3'].map((p) => (
              <button
                key={p}
                onClick={() => setFilterPiso(p)}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                  filterPiso === p
                    ? 'bg-[#9A4319] text-white font-medium'
                    : 'bg-[#F0EAE0] text-[#5C554E] hover:bg-[#E5DDD2] hover:text-[#1F1B18]'
                }`}
              >
                {p === 'todos' ? 'Todos' : `Piso ${p}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-[#1F1B18]">
            Habitaciones Disponibles ({availableRooms.length})
          </h2>
          <p className="text-sm text-[#5C554E] mt-0.5">
            Tarifas transparentes por noche con impuestos incluidos y cancelación flexible hasta 48 horas.
          </p>
        </div>
      </div>

      {/* Empty State (USER_FLOW §4.2) */}
      {availableRooms.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#F5E9D0] text-[#9A4319] ring-1 ring-[#C89B3C]/30 flex items-center justify-center mx-auto mb-4">
            <Info className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-[#1F1B18] mb-2">
            No hay habitaciones disponibles para esas fechas.
          </h3>
          <p className="text-sm text-[#5C554E] mb-6 leading-relaxed">
            Todas las habitaciones con capacidad para {huespedes} huéspedes se encuentran ocupadas o en mantenimiento entre el {formatDateDMY(entrada)} y el {formatDateDMY(salida)}.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => {
                setEntrada('2026-12-19');
                setSalida('2026-12-22');
              }}
              className="px-5 py-2.5 rounded-xl btn-terracotta text-white text-xs font-semibold"
            >
              Probar del 19 al 22 de diciembre
            </button>
            <button
              onClick={onBackToHome}
              className="px-5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] text-xs font-semibold transition-colors"
            >
              Volver al Catálogo
            </button>
          </div>
        </div>
      ) : (
        /* Results Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {availableRooms.map((hab) => {
            const tipo = tipos.find((t) => t.id_tipo === hab.id_tipo);
            const precioNoche = tipo ? tipo.precio_base : 180000;
            const totalEstancia = precioNoche * nights;

            return (
              <motion.div
                key={hab.id_habitacion}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl overflow-hidden border border-[#E5DDD2] luxury-card flex flex-col group"
              >
                {/* Image Container with WebP and Lazy Loading */}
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
                      alt={`Habitación ${hab.numero} - ${getTipoName(hab.id_tipo)}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      width={400}
                      height={300}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                  </picture>
                  <div className="absolute inset-0 bg-gradient-to-b from-[#161412]/35 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-3.5 left-3.5 bg-[#161412]/80 backdrop-blur-sm text-[#F7F4EE] border border-white/10 text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                    Habitación {hab.numero}
                  </div>
                  <div className="absolute top-3.5 right-3.5 bg-[#FAF8F4]/95 backdrop-blur-sm text-[#9A4319] border border-[#E5DDD2] text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                    Piso {hab.piso}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Metadata Kicker (unboxed text, no pills) */}
                    <div className="flex items-center gap-2 text-xs text-[#5C554E] mb-2">
                      <span className="font-semibold text-[#9A4319]">{getTipoName(hab.id_tipo)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Hasta {tipo?.capacidad} huéspedes</span>
                      <span aria-hidden="true">·</span>
                      <span>Piso {hab.piso}</span>
                    </div>

                    <h3 className="text-lg font-display font-bold text-[#1F1B18] mb-2">
                      Habitación {hab.numero} ({getTipoName(hab.id_tipo)})
                    </h3>

                    <p className="text-[13px] text-[#5C554E] line-clamp-2 mb-4 leading-relaxed">
                      {hab.descripcion}
                    </p>

                    {/* Services chips */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-5">
                      {hab.servicios.slice(0, 3).map((serv) => (
                        <span
                          key={serv}
                          className="px-2.5 py-1 rounded-lg bg-[#F7F4EE] border border-[#EFE9DF] text-[11px] font-medium text-[#5C554E]"
                        >
                          {serv}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Pricing and Action */}
                  <div className="pt-4 border-t border-[#EFE9DF] mt-2">
                    <div className="flex items-baseline justify-between mb-3.5">
                      <div>
                        <span className="text-xs text-[#5C554E] block">Por noche:</span>
                        <span className="text-base font-bold text-[#1F1B18] font-mono-numbers">
                          {formatCOP(precioNoche)}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-[#5C554E] block">Total ({nights} noches):</span>
                        <span className="text-lg font-bold text-[#9A4319] font-mono-numbers">
                          {formatCOP(totalEstancia)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => onOpenDetails(hab)}
                        className="py-2.5 px-3 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] text-xs font-semibold transition-colors"
                      >
                        Ver Detalles
                      </button>
                      <button
                        onClick={() => onSelectHabitacion(hab, entrada, salida, huespedes)}
                        className="py-2.5 px-3 rounded-xl btn-terracotta text-white text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <span>Reservar</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
