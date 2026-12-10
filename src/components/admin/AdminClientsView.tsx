import React, { useState, useEffect } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Cliente, Reserva } from '../../types/hotel';
import { formatCOP, formatDateDMY, formatDateReadable } from '../../utils/formatters';
import {
  Users,
  Search,
  Mail,
  Phone,
  Calendar,
  FileText,
  X,
  CreditCard,
  MapPin,
  ChevronRight,
  UserPlus,
} from 'lucide-react';

export const AdminClientsView: React.FC = () => {
  const { clientes, reservas, registrarHuesped } = useHotel();

  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [showModalCrear, setShowModalCrear] = useState(false);

  // Accesibilidad: Cerrar modal con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedClient) setSelectedClient(null);
        if (showModalCrear) setShowModalCrear(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedClient, showModalCrear]);

  const [formNombre, setFormNombre] = useState('');
  const [formApellido, setFormApellido] = useState('');
  const [formTipoDoc, setFormTipoDoc] = useState<'CC' | 'CE' | 'PAS' | 'NIT' | 'TI'>('CC');
  const [formDoc, setFormDoc] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formCorreo, setFormCorreo] = useState('');
  const [formDireccion, setFormDireccion] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const handleCrearHuesped = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const res = registrarHuesped({
      nombre: formNombre,
      apellido: formApellido,
      tipo_documento: formTipoDoc,
      documento: formDoc,
      telefono: formTelefono,
      correo: formCorreo,
      direccion: formDireccion,
    });

    if (res.success && res.cliente) {
      setFormSuccess(`Huésped ${res.cliente.nombre} ${res.cliente.apellido} registrado exitosamente.`);
      setShowModalCrear(false);
      setFormNombre('');
      setFormApellido('');
      setFormDoc('');
      setFormTelefono('');
      setFormCorreo('');
      setFormDireccion('');
      setTimeout(() => setFormSuccess(null), 4000);
    } else {
      setFormError(res.error || 'Error al registrar huésped.');
    }
  };

  const filtered = clientes.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const fullName = `${c.nombre} ${c.apellido}`.toLowerCase();
    return (
      fullName.includes(q) ||
      c.documento.includes(q) ||
      c.correo.toLowerCase().includes(q)
    );
  });

  const getClientReservations = (correo: string): Reserva[] => {
    return reservas.filter((r) => r.cliente_correo.toLowerCase() === correo.toLowerCase());
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD2]">
        <div>
          <span className="gold-hairline mb-2.5 block" />
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9A4319] mb-1">
            Gestión de Relación con Huéspedes (CRM)
          </div>
          <h1 className="text-3xl font-display font-bold text-[#1F1B18] tracking-tight">
            Directorio de Clientes ({clientes.length})
          </h1>
          <p className="text-sm text-[#5C554E] mt-1">
            Fichas de identificación, historial de estancias y datos de contacto de viajeros registrados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setFormError(null);
              setShowModalCrear(true);
            }}
            className="px-4 py-2.5 btn-terracotta text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Registrar Huésped</span>
          </button>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C554E]" />
            <input
              type="text"
              placeholder="Buscar por nombre, cédula o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E5DDD2] bg-white text-[#1F1B18] text-xs outline-none focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      {formSuccess && (
        <div className="p-4 rounded-2xl bg-[#E7F4ED] border border-[#BBE0CB] text-[#1E6B47] text-xs font-medium flex items-center justify-between">
          <span>{formSuccess}</span>
          <button onClick={() => setFormSuccess(null)} className="text-[#1E6B47] hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((cliente) => {
          const clientReservas = getClientReservations(cliente.correo);
          const totalSpent = clientReservas
            .filter((r) => r.estado !== 'CANCELADA')
            .reduce((acc, r) => acc + r.total, 0);

          return (
            <div
              key={cliente.id_cliente}
              className="surface-card luxury-card rounded-3xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#F5E9D0] text-[#9A4319] ring-1 ring-[#C89B3C]/30 flex items-center justify-center font-bold text-sm shrink-0">
                      {cliente.nombre.charAt(0)}
                      {cliente.apellido ? cliente.apellido.charAt(0) : ''}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-base text-[#1F1B18] truncate">
                        {cliente.nombre} {cliente.apellido}
                      </h3>
                      <span className="text-[11px] text-[#5C554E] font-mono-numbers">
                        CC: {cliente.documento}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F0EAE0] text-[#1F1B18] shrink-0">
                    {clientReservas.length} {clientReservas.length === 1 ? 'reserva' : 'reservas'}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-[#5C554E] my-4 py-3 border-y border-[#EFE9DF]">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#9A4319] shrink-0" />
                    <span className="truncate">{cliente.correo}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#9A4319] shrink-0" />
                    <span className="font-mono-numbers">{cliente.telefono}</span>
                  </div>
                  {cliente.direccion && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#9A4319] shrink-0" />
                      <span className="truncate">{cliente.direccion}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[11px] text-[#5C554E] block">Total consumido:</span>
                  <span className="font-bold text-[#9A4319] font-mono-numbers text-sm">
                    {formatCOP(totalSpent)}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedClient(cliente)}
                  className="px-3.5 py-2 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] hover:bg-[#F0EAE0] font-semibold transition-colors flex items-center gap-1"
                >
                  <span>Historial</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Client History Modal */}
      {selectedClient && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto bg-[#161412]/75 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedClient(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Historial de Cliente"
        >
          <div
            className="bg-white rounded-[28px] max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#E5DDD2] max-h-[85vh] overflow-y-auto space-y-6 relative my-4 sm:my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE9DF]">
              <div>
                <h3 className="text-xl font-display font-bold text-[#1F1B18]">
                  {selectedClient.nombre} {selectedClient.apellido}
                </h3>
                <span className="text-xs text-[#5C554E] font-mono-numbers">
                  Documento: {selectedClient.documento} · {selectedClient.correo}
                </span>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="w-8 h-8 rounded-full hover:bg-[#F0EAE0] flex items-center justify-center text-[#5C554E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-3">
                Historial de Reservas Realizadas
              </h4>

              {getClientReservations(selectedClient.correo).length === 0 ? (
                <div className="p-6 text-center text-xs text-[#5C554E] bg-[#FAF8F4] border border-[#E5DDD2] rounded-2xl">
                  Este cliente no tiene reservas registradas en el sistema.
                </div>
              ) : (
                <div className="space-y-3">
                  {getClientReservations(selectedClient.correo).map((r) => (
                    <div
                      key={r.id_reserva}
                      className="p-3.5 rounded-2xl border border-[#E5DDD2] bg-[#FAF8F4] text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-mono-numbers font-bold text-[#1F1B18]">
                          {r.codigo} · Habitación {r.habitacion_numero}
                        </div>
                        <div className="text-[11px] text-[#5C554E] font-mono-numbers">
                          {formatDateDMY(r.fecha_entrada)} al {formatDateDMY(r.fecha_salida)} ({r.cantidad_noches}n)
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-[#9A4319] font-mono-numbers block">
                          {formatCOP(r.total)}
                        </span>
                        <span className="text-[10px] uppercase font-semibold text-[#5C554E]">
                          {r.estado}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#EFE9DF] flex justify-end">
              <button
                onClick={() => setSelectedClient(null)}
                className="px-5 py-2.5 rounded-xl bg-[#161412] hover:bg-[#231F1C] text-[#F5E9D0] text-xs font-semibold transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal HU-05: Registrar Nuevo Huésped (Walk-in) */}
      {showModalCrear && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto bg-[#161412]/75 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowModalCrear(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Registrar Nuevo Huésped"
        >
          <div
            className="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#E5DDD2] space-y-4 relative my-auto sm:my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DF]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5E9D0] text-[#9A4319] ring-1 ring-[#C89B3C]/30 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1F1B18]">Registrar Nuevo Huésped</h3>
                  <span className="text-xs text-[#5C554E]">Verificación y alta de ficha de cliente</span>
                </div>
              </div>
              <button
                onClick={() => setShowModalCrear(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F0EAE0] flex items-center justify-center text-[#5C554E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-[#FDECEC] border border-[#F3C5C7] rounded-xl text-[#B4232A] text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCrearHuesped} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">Primer Nombre *</label>
                  <input
                    type="text"
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    placeholder="ej. Santiago"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">Apellidos *</label>
                  <input
                    type="text"
                    value={formApellido}
                    onChange={(e) => setFormApellido(e.target.value)}
                    placeholder="ej. Muñoz"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">Tipo Doc.</label>
                  <select
                    value={formTipoDoc}
                    onChange={(e) => setFormTipoDoc(e.target.value as 'CC' | 'CE' | 'PAS' | 'NIT' | 'TI')}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                  >
                    <option value="CC">Cédula (CC)</option>
                    <option value="CE">Cédula Ext. (CE)</option>
                    <option value="PAS">Pasaporte (PAS)</option>
                    <option value="TI">Tarj. Identidad (TI)</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="font-semibold text-[#1F1B18] block mb-1">Número de Documento *</label>
                  <input
                    type="text"
                    value={formDoc}
                    onChange={(e) => setFormDoc(e.target.value)}
                    placeholder="ej. 1085294821"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] font-mono-numbers outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">Correo Electrónico *</label>
                  <input
                    type="email"
                    value={formCorreo}
                    onChange={(e) => setFormCorreo(e.target.value)}
                    placeholder="huesped@ejemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1F1B18] block mb-1">Teléfono Celular *</label>
                  <input
                    type="tel"
                    value={formTelefono}
                    onChange={(e) => setFormTelefono(e.target.value)}
                    placeholder="+57 312 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] font-mono-numbers outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1F1B18] block mb-1">Dirección / Procedencia</label>
                <input
                  type="text"
                  value={formDireccion}
                  onChange={(e) => setFormDireccion(e.target.value)}
                  placeholder="ej. Carrera 7 # 32-16, Bogotá"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] text-[#1F1B18] outline-none focus:bg-white focus:ring-2 focus:ring-[#9A4319]/25 focus:border-[#9A4319]"
                />
              </div>

              <div className="pt-3 border-t border-[#EFE9DF] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModalCrear(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5DDD2] bg-[#FAF8F4] hover:bg-[#F0EAE0] text-[#1F1B18] font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl btn-terracotta text-white font-bold"
                >
                  Registrar Huésped
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
