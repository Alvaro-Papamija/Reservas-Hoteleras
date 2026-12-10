import React, { useState, useEffect } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Habitacion, EstadoHabitacion } from '../../types/hotel';
import { formatCOP, getEstadoHabitacionColor } from '../../utils/formatters';
import {
  Plus,
  Edit2,
  Trash2,
  SlidersHorizontal,
  Check,
  AlertCircle,
  X,
  ShieldAlert,
  Power,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminRoomsView: React.FC = () => {
  const {
    habitaciones,
    tipos,
    addHabitacion,
    updateHabitacion,
    cambiarEstadoHabitacion,
    toggleHabitacionActiva,
  } = useHotel();

  const [filterPiso, setFilterPiso] = useState<number | 'todos'>('todos');
  const [filterEstado, setFilterEstado] = useState<EstadoHabitacion | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabitacion, setEditingHabitacion] = useState<Habitacion | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Accesibilidad: Cerrar modal con tecla Escape
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  // Form Fields
  const [numero, setNumero] = useState('');
  const [idTipo, setIdTipo] = useState<number>(2);
  const [piso, setPiso] = useState<number>(1);
  const [estado, setEstado] = useState<EstadoHabitacion>('DISPONIBLE');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState('/src/assets/images/habitacion_doble_deluxe_1794431402242.jpg');
  const [serviciosStr, setServiciosStr] = useState('Wi-Fi 500 Mbps, Smart TV 55", Baño privado, Aire acondicionado');

  const filtered = habitaciones.filter((h) => {
    if (filterPiso !== 'todos' && h.piso !== filterPiso) return false;
    if (filterEstado !== 'todos' && h.estado !== filterEstado) return false;
    if (searchQuery && !h.numero.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const openCreateModal = () => {
    setEditingHabitacion(null);
    setNumero('');
    setIdTipo(tipos[0]?.id_tipo || 1);
    setPiso(1);
    setEstado('DISPONIBLE');
    setDescripcion('');
    setImagen('/src/assets/images/habitacion_doble_deluxe_1794431402242.jpg');
    setServiciosStr('Wi-Fi 500 Mbps, Smart TV 55", Baño privado, Aire acondicionado');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (h: Habitacion) => {
    setEditingHabitacion(h);
    setNumero(h.numero);
    setIdTipo(h.id_tipo);
    setPiso(h.piso);
    setEstado(h.estado);
    setDescripcion(h.descripcion);
    setImagen(h.imagen);
    setServiciosStr(h.servicios.join(', '));
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const servicios = serviciosStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingHabitacion) {
      const res = updateHabitacion({
        ...editingHabitacion,
        numero,
        id_tipo: idTipo,
        piso,
        estado,
        descripcion,
        imagen,
        servicios,
      });

      if (res.success) {
        setIsModalOpen(false);
        showToast(`Habitación ${numero} actualizada exitosamente.`);
      } else {
        setModalError(res.error || 'Error al actualizar habitación.');
      }
    } else {
      const res = addHabitacion({
        numero,
        id_tipo: idTipo,
        piso,
        estado,
        descripcion,
        imagen,
        servicios,
        activa: true,
      });

      if (res.success) {
        setIsModalOpen(false);
        showToast(`Habitación ${numero} registrada exitosamente.`);
      } else {
        setModalError(res.error || 'Error al registrar habitación.');
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleActiva = (h: Habitacion) => {
    const res = toggleHabitacionActiva(h.id_habitacion);
    if (res.success) {
      showToast(`Habitación ${h.numero} ${h.activa ? 'desactivada' : 'activada'} en el catálogo.`);
    } else {
      showToast(res.error || 'No se pudo cambiar el estado.');
    }
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD2]">
        <div>
          <span className="gold-hairline mb-2.5 block" />
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9A4319] mb-1">
            Inventario & Capacidad Hotelera
          </div>
          <h1 className="text-3xl font-display font-bold text-[#1F1B18] tracking-tight">
            Gestión de Habitaciones ({habitaciones.length})
          </h1>
          <p className="text-sm text-[#5C554E] mt-1">
            Configuración de números de habitación, tipos asociados, estados operativos y disponibilidad.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl btn-terracotta text-white text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Habitación</span>
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-[#161412] text-[#F7F4EE] border border-[#C89B3C]/30 text-xs font-medium flex items-center justify-between shadow-lg">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-[#BEB5AA] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="surface-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Piso */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-[#5C554E] mr-1">Piso:</span>
            {['todos', 1, 2, 3].map((p) => (
              <button
                key={p}
                onClick={() => setFilterPiso(p as any)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterPiso === p
                    ? 'bg-[#9A4319] text-white font-medium'
                    : 'bg-[#F0EAE0] text-[#5C554E] hover:bg-[#E5DDD2] hover:text-[#1F1B18]'
                }`}
              >
                {p === 'todos' ? 'Todos' : `Piso ${p}`}
              </button>
            ))}
          </div>

          <span className="text-[#E5DDD2] hidden sm:inline">|</span>

          {/* Estado */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-[#5C554E] mr-1">Estado:</span>
            {(['todos', 'DISPONIBLE', 'RESERVADA', 'OCUPADA', 'MANTENIMIENTO'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterEstado(st as any)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterEstado === st
                    ? 'bg-[#161412] text-[#F5E9D0] font-medium'
                    : 'bg-[#F0EAE0] text-[#5C554E] hover:bg-[#E5DDD2] hover:text-[#1F1B18]'
                }`}
              >
                {st === 'todos' ? 'Todos' : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Search */}
        <input
          type="text"
          placeholder="Buscar por número..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs w-full sm:w-52 outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] transition-colors"
        />
      </div>

      {/* Rooms Table */}
      <div className="surface-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD2] bg-[#FAF8F4] text-[#5C554E] uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-semibold">Núm.</th>
                <th className="py-3.5 px-4 font-semibold">Tipo</th>
                <th className="py-3.5 px-4 font-semibold">Piso</th>
                <th className="py-3.5 px-4 font-semibold">Tarifa Noche</th>
                <th className="py-3.5 px-4 font-semibold">Capacidad</th>
                <th className="py-3.5 px-4 font-semibold">Estado Operativo</th>
                <th className="py-3.5 px-4 font-semibold">Catálogo</th>
                <th className="py-3.5 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF]">
              {filtered.map((hab) => {
                const tipo = tipos.find((t) => t.id_tipo === hab.id_tipo);
                const precio = tipo ? tipo.precio_base : 180000;
                const statusStyle = getEstadoHabitacionColor(hab.estado);

                return (
                  <tr key={hab.id_habitacion} className="hover:bg-[#FAF8F4]/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono-numbers font-bold text-[#1F1B18]">
                      <span className="bg-[#F0EAE0] px-2.5 py-1 rounded-lg text-[#1F1B18]">
                        {hab.numero}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-[#1F1B18]">
                      {tipo?.nombre || 'General'}
                    </td>

                    <td className="py-3.5 px-4 text-[#5C554E]">
                      Piso {hab.piso}
                    </td>

                    <td className="py-3.5 px-4 font-mono-numbers font-medium text-[#1F1B18]">
                      {formatCOP(precio)}
                    </td>

                    <td className="py-3.5 px-4 text-[#5C554E]">
                      Hasta {tipo?.capacidad} pers.
                    </td>

                    <td className="py-3.5 px-4">
                      {/* Interactive inline state changer dropdown (HU14) */}
                      <select
                        value={hab.estado}
                        onChange={(e) =>
                          cambiarEstadoHabitacion(hab.id_habitacion, e.target.value as EstadoHabitacion)
                        }
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border outline-none cursor-pointer ${statusStyle.bg} ${statusStyle.text} border-[#E5DDD2]`}
                      >
                        <option value="DISPONIBLE">Disponible</option>
                        <option value="RESERVADA">Reservada</option>
                        <option value="OCUPADA">Ocupada</option>
                        <option value="MANTENIMIENTO">Mantenimiento</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg ${
                          hab.activa
                            ? 'bg-[#E7F4ED] text-[#1E6B47] border border-[#BBE0CB]'
                            : 'bg-[#F0EAE0] text-[#5C554E]'
                        }`}
                      >
                        {hab.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(hab)}
                          className="p-2 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] transition-colors"
                          title="Editar información"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleToggleActiva(hab)}
                          className={`p-2 rounded-xl border transition-colors ${
                            hab.activa
                              ? 'border-[#EED8A8] bg-[#FEF5E4] text-[#9A4319] hover:bg-[#F5E9D0]'
                              : 'border-[#BBE0CB] bg-[#E7F4ED] text-[#1E6B47] hover:opacity-90'
                          }`}
                          title={hab.activa ? 'Desactivar habitación' : 'Activar habitación'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create or Edit Room (HU08) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto bg-[#161412]/75 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={editingHabitacion ? `Editar Habitación ${editingHabitacion.numero}` : 'Registrar Nueva Habitación'}
        >
          <div
            className="bg-white rounded-[28px] max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#E5DDD2] max-h-[90vh] overflow-y-auto relative my-4 sm:my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE9DF] mb-6">
              <div>
                <h3 className="text-xl font-display font-bold text-[#1F1B18]">
                  {editingHabitacion ? `Editar Habitación ${editingHabitacion.numero}` : 'Registrar Nueva Habitación'}
                </h3>
                <span className="text-xs text-[#5C554E]">
                  Definición de atributos, tipo y servicios asociados
                </span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F0EAE0] flex items-center justify-center text-[#5C554E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-[#FDECEC] border border-[#F3C5C7] text-[#B4232A] text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">
                    Número de Habitación *
                  </label>
                  <input
                    type="text"
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    placeholder="Ej: 204"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] font-mono-numbers text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">
                    Piso de Ubicación *
                  </label>
                  <select
                    value={piso}
                    onChange={(e) => setPiso(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                  >
                    <option value={1}>Piso 1 (Planta Baja / Jardín)</option>
                    <option value={2}>Piso 2 (Intermedio / Balcón)</option>
                    <option value={3}>Piso 3 (Superior / Panorámico)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">
                    Tipo de Habitación *
                  </label>
                  <select
                    value={idTipo}
                    onChange={(e) => setIdTipo(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                  >
                    {tipos.map((t) => (
                      <option key={t.id_tipo} value={t.id_tipo}>
                        {t.nombre} (máx. {t.capacidad} - {formatCOP(t.precio_base)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">
                    Estado Inicial
                  </label>
                  <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoHabitacion)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                  >
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="RESERVADA">Reservada</option>
                    <option value="OCUPADA">Ocupada</option>
                    <option value="MANTENIMIENTO">Mantenimiento</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1F1B18] block mb-1">
                  Descripción Arquitectónica & Espacial *
                </label>
                <textarea
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Detalles de iluminación, vista, lencería y acabados..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] resize-none"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-[#1F1B18] block mb-1">
                  Servicios Incluidos (separados por coma)
                </label>
                <input
                  type="text"
                  value={serviciosStr}
                  onChange={(e) => setServiciosStr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                />
              </div>

              <div className="pt-4 border-t border-[#EFE9DF] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl btn-terracotta text-white font-semibold"
                >
                  Guardar Habitación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
