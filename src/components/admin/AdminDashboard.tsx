import React, { useMemo } from 'react';
import { useHotel } from '../../context/HotelContext';
import { formatCOP, formatDateDMY, getEstadoReservaColor, getEstadoHabitacionColor } from '../../utils/formatters';
import {
  BedDouble,
  CalendarCheck,
  DollarSign,
  Users,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const {
    habitaciones,
    reservas,
    clientes,
    setActiveView,
    cambiarEstadoReserva,
  } = useHotel();

  // Metrics computation
  const totalHabitaciones = habitaciones.length;
  const disponibles = habitaciones.filter((h) => h.estado === 'DISPONIBLE').length;
  const ocupadas = habitaciones.filter((h) => h.estado === 'OCUPADA').length;
  const mantenimiento = habitaciones.filter((h) => h.estado === 'MANTENIMIENTO').length;
  const reservadas = habitaciones.filter((h) => h.estado === 'RESERVADA').length;

  const totalIngresos = reservas
    .filter((r) => r.estado !== 'CANCELADA')
    .reduce((acc, r) => acc + r.total, 0);

  const ingresosPorMetodo = useMemo(() => {
    let efectivo = 0;
    let tarjeta = 0;
    let transferencia = 0;

    reservas.forEach((r) => {
      if (r.estado === 'CANCELADA') return;
      (r.pagos || []).forEach((p) => {
        if (p.metodo === 'EFECTIVO') efectivo += p.monto;
        else if (p.metodo === 'TARJETA') tarjeta += p.monto;
        else if (p.metodo === 'TRANSFERENCIA') transferencia += p.monto;
      });
    });

    const totalRecaudado = efectivo + tarjeta + transferencia;
    return { efectivo, tarjeta, transferencia, totalRecaudado };
  }, [reservas]);

  const pendientesCount = reservas.filter((r) => r.estado === 'PENDIENTE').length;
  const confirmadasCount = reservas.filter((r) => r.estado === 'CONFIRMADA').length;

  // Occupancy rate
  const tasaOcupacion = Math.round(((ocupadas + reservadas) / totalHabitaciones) * 100);

  // Recent reservations (top 5)
  const recentReservations = reservas.slice(0, 5);

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Top Executive Editorial Banner */}
      <div className="bg-[#161412] text-white rounded-[28px] p-6 sm:p-8 relative overflow-hidden border border-[#C89B3C]/20 shadow-xl flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="gold-divider-full absolute top-0 inset-x-0" />
        <div className="ambient-orb -top-28 -right-24 opacity-35" />

        <div className="relative z-10">
          <span className="gold-hairline mb-3 block" />
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E5C16C] mb-1.5">
            <ShieldCheck className="w-4 h-4 text-[#E5C16C]" />
            <span>Panel Administrativo Principal</span>
            <span aria-hidden="true">·</span>
            <span>Hotel Alborada Boutique</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
            Dashboard Operativo
          </h1>
          <p className="text-sm text-[#D7CFC5] mt-1.5 max-w-2xl">
            Control en tiempo real de inventario de habitaciones, estado de reservas y flujo de ocupación general.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => setActiveView('admin-calendario')}
            className="px-4 py-2.5 rounded-xl bg-[#231F1C] hover:bg-[#2D2722] border border-[#C89B3C]/25 text-xs font-semibold text-[#F7F4EE] transition-colors flex items-center gap-1.5"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-[#E5C16C]" />
            <span>Calendario Visual</span>
          </button>
          <button
            onClick={() => setActiveView('admin-habitaciones')}
            className="px-4 py-2.5 rounded-xl bg-[#231F1C] hover:bg-[#2D2722] border border-[#C89B3C]/25 text-xs font-semibold text-[#F7F4EE] transition-colors"
          >
            Gestionar Habitaciones
          </button>
          <button
            onClick={() => setActiveView('admin-reservas')}
            className="px-4 py-2.5 rounded-xl btn-terracotta text-white text-xs font-semibold"
          >
            Ver Todas las Reservas
          </button>
        </div>
      </div>

      {/* KPI Cards Grid (PRD HU13 & USER_FLOW §2.2) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Card 1: Total Habitaciones */}
        <div className="surface-card luxury-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-[#5C554E]">
            <span className="text-xs font-semibold">Inventario Total</span>
            <div className="w-10 h-10 rounded-2xl bg-[#F0EAE0] text-[#1F1B18] flex items-center justify-center shrink-0">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#1F1B18] font-mono-numbers">
              {totalHabitaciones}
            </div>
            <div className="text-[11px] text-[#5C554E] mt-1 flex items-center gap-1.5">
              <span>Distribuido en 3 pisos</span>
            </div>
          </div>
        </div>

        {/* Card 2: Disponibles vs Ocupadas */}
        <div className="surface-card luxury-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-[#5C554E]">
            <span className="text-xs font-semibold">Disponibles / Ocupadas</span>
            <div className="w-10 h-10 rounded-2xl bg-[#E7F4ED] text-[#1E6B47] flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E6B47]" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#1F1B18] font-mono-numbers">
              {disponibles} <span className="text-lg font-normal text-[#5C554E]">/ {ocupadas}</span>
            </div>
            <div className="text-[11px] text-[#5C554E] mt-1">
              {mantenimiento} en mantenimiento
            </div>
          </div>
        </div>

        {/* Card 3: Ocupación */}
        <div className="surface-card luxury-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-[#5C554E]">
            <span className="text-xs font-semibold">Tasa de Ocupación</span>
            <div className="w-10 h-10 rounded-2xl bg-[#F5E9D0] text-[#9A4319] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#9A4319] font-mono-numbers">
              {tasaOcupacion}%
            </div>
            <div className="w-full bg-[#EFE9DF] rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#9A4319] to-[#C89B3C] h-2 rounded-full transition-[width] duration-500"
                style={{ width: `${tasaOcupacion}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 4: Ingresos Estimados */}
        <div className="surface-card luxury-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-[#5C554E]">
            <span className="text-xs font-semibold">Ingresos Estimados</span>
            <div className="w-10 h-10 rounded-2xl bg-[#FEF5E4] text-[#9A6316] flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1F1B18] font-mono-numbers">
              {formatCOP(totalIngresos)}
            </div>
            <div className="text-[11px] text-[#1E6B47] font-semibold mt-1">
              {reservas.length} reservas registradas
            </div>
          </div>
        </div>

        {/* Card 5 / Breakdown: Recaudo por Medio de Pago (HU-15) */}
        <div className="surface-card rounded-3xl p-6 flex flex-col justify-between col-span-2 lg:col-span-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[#5C554E] gap-1 mb-3">
            <span className="text-xs font-semibold text-[#1F1B18] uppercase tracking-wider">Flujo de Recaudo por Medio de Pago (HU-15)</span>
            <div className="text-xs font-mono-numbers font-bold text-[#9A4319]">
              Total Cobrado en Counter: {formatCOP(ingresosPorMetodo.totalRecaudado)}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#5C554E] block">Efectivo en Recepción</span>
                <span className="font-bold text-[#1F1B18] font-mono-numbers text-base">{formatCOP(ingresosPorMetodo.efectivo)}</span>
              </div>
              <span className="text-[10px] bg-[#FEF5E4] text-[#9A4319] border border-[#EED8A8] font-bold px-2.5 py-1 rounded-lg">Efectivo</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#5C554E] block">Datafono / Tarjetas</span>
                <span className="font-bold text-[#1F1B18] font-mono-numbers text-base">{formatCOP(ingresosPorMetodo.tarjeta)}</span>
              </div>
              <span className="text-[10px] bg-[#EBF3FA] text-[#1E4E79] border border-[#C9DDF0] font-bold px-2.5 py-1 rounded-lg">Tarjetas</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#5C554E] block">Transferencias Bancarias</span>
                <span className="font-bold text-[#1F1B18] font-mono-numbers text-base">{formatCOP(ingresosPorMetodo.transferencia)}</span>
              </div>
              <span className="text-[10px] bg-[#E7F4ED] text-[#1E6B47] border border-[#BBE0CB] font-bold px-2.5 py-1 rounded-lg">Bancos</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floor by Floor Occupancy Breakdown */}
      <div className="surface-card rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1F1B18]">
              Distribución Operativa por Piso
            </h3>
            <p className="text-xs text-[#5C554E]">
              Visualización rápida de estado de habitaciones (10 habitaciones por nivel).
            </p>
          </div>
          <button
            onClick={() => setActiveView('admin-habitaciones')}
            className="text-xs font-semibold text-[#9A4319] hover:text-[#7D3411] flex items-center gap-1 self-start sm:self-auto transition-colors"
          >
            <span>Ver mapa de habitaciones</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
          {[1, 2, 3].map((piso) => {
            const roomsInFloor = habitaciones.filter((h) => h.piso === piso);
            const disp = roomsInFloor.filter((h) => h.estado === 'DISPONIBLE').length;
            const ocup = roomsInFloor.filter((h) => h.estado === 'OCUPADA').length;
            const mant = roomsInFloor.filter((h) => h.estado === 'MANTENIMIENTO').length;
            const res = roomsInFloor.filter((h) => h.estado === 'RESERVADA').length;

            return (
              <div key={piso} className="p-5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD2] space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1F1B18]">Piso {piso}</span>
                  <span className="text-xs text-[#5C554E] font-mono-numbers">
                    {disp} libres / 10
                  </span>
                </div>

                {/* Micro blocks for 10 rooms */}
                <div className="grid grid-cols-5 gap-1.5">
                  {roomsInFloor.map((r) => {
                    return (
                      <div
                        key={r.id_habitacion}
                        title={`Hab ${r.numero} - ${r.estado}`}
                        className={`py-1.5 text-center rounded-lg text-[11px] font-mono-numbers font-semibold border ${
                          r.estado === 'DISPONIBLE'
                            ? 'bg-[#E7F4ED] text-[#1E6B47] border-[#BBE0CB]'
                            : r.estado === 'OCUPADA'
                            ? 'bg-[#EBF3FA] text-[#1E4E79] border-[#C9DDF0]'
                            : r.estado === 'RESERVADA'
                            ? 'bg-[#FEF5E4] text-[#9A6316] border-[#EED8A8]'
                            : 'bg-[#FDECEC] text-[#B4232A] border-[#F3C5C7]'
                        }`}
                      >
                        {r.numero}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5C554E] pt-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1E6B47]" /> {disp} libres
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1E4E79]" /> {ocup} ocupadas
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#B4232A]" /> {mant} mant.
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Reservations Feed with Fast State Transitions */}
      <div className="surface-card rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1F1B18]">
              Últimas Reservas Registradas
            </h3>
            <p className="text-xs text-[#5C554E]">
              Solicitudes recientes con control directo de confirmación (HU10).
            </p>
          </div>

          <button
            onClick={() => setActiveView('admin-reservas')}
            className="text-xs font-semibold text-[#9A4319] hover:text-[#7D3411] self-start sm:self-auto transition-colors"
          >
            Ver listado completo ({reservas.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAF8F4] border-y border-[#E5DDD2] text-[#5C554E] uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Código</th>
                <th className="py-3 px-3">Huésped</th>
                <th className="py-3 px-3">Habitación</th>
                <th className="py-3 px-3">Fechas</th>
                <th className="py-3 px-3 text-right">Total</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3 text-right">Acción Rápida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF]">
              {recentReservations.map((r) => {
                const badge = getEstadoReservaColor(r.estado);

                return (
                  <tr key={r.id_reserva} className="hover:bg-[#FAF8F4]/80 transition-colors">
                    <td className="py-3.5 px-3 font-mono-numbers font-semibold text-[#1F1B18]">
                      <span className="bg-[#F0EAE0] text-[#1F1B18] px-2 py-0.5 rounded-lg">
                        {r.codigo}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#1F1B18]">
                      {r.cliente_nombre}
                    </td>
                    <td className="py-3.5 px-3 text-[#5C554E]">
                      Hab. {r.habitacion_numero} ({r.habitacion_tipo})
                    </td>
                    <td className="py-3.5 px-3 font-mono-numbers text-[#5C554E]">
                      {formatDateDMY(r.fecha_entrada)} → {formatDateDMY(r.fecha_salida)} ({r.cantidad_noches}n)
                    </td>
                    <td className="py-3.5 px-3 font-mono-numbers font-bold text-[#1F1B18] text-right">
                      {formatCOP(r.total)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      {r.estado === 'PENDIENTE' && (
                        <button
                          onClick={() => cambiarEstadoReserva(r.id_reserva, 'CONFIRMADA')}
                          className="px-3 py-1.5 rounded-lg bg-[#1E6B47] hover:bg-[#175437] text-white font-semibold text-[11px] transition-colors"
                        >
                          Confirmar
                        </button>
                      )}
                      {r.estado === 'CONFIRMADA' && (
                        <button
                          onClick={() => cambiarEstadoReserva(r.id_reserva, 'FINALIZADA')}
                          className="px-3 py-1.5 rounded-lg bg-[#161412] hover:bg-[#231F1C] text-[#F5E9D0] font-semibold text-[11px] transition-colors"
                        >
                          Finalizar
                        </button>
                      )}
                      {(r.estado === 'FINALIZADA' || r.estado === 'CANCELADA') && (
                        <span className="text-[11px] text-[#5C554E]">Sin acciones</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
