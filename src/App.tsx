import React, { useState, Suspense, lazy } from 'react';
import { HotelProvider, useHotel } from './context/HotelContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { DisponibilidadView } from './components/DisponibilidadView';
import { RoomDetailModal } from './components/RoomDetailModal';
import { BookingModal } from './components/BookingModal';
import { AuthModal } from './components/AuthModal';
import { LegalModal } from './components/LegalModal';
import { CookieBanner } from './components/CookieBanner';
import { ChatbotConcierge } from './components/ChatbotConcierge';
import { Footer } from './components/Footer';
import { RoleGuard } from './components/common/RoleGuard';
import { ViewSkeleton } from './components/common/ViewSkeleton';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Code Splitting: Lazy-loaded secondary & administrative views
const MyReservationsView = lazy(() =>
  import('./components/MyReservationsView').then((m) => ({ default: m.MyReservationsView }))
);
const BookingConfirmationModal = lazy(() =>
  import('./components/BookingConfirmationModal').then((m) => ({ default: m.BookingConfirmationModal }))
);
const AIRecommendationModal = lazy(() =>
  import('./components/AIRecommendationModal').then((m) => ({ default: m.AIRecommendationModal }))
);

// Admin Components (Code Splitting - Loaded only when required by Admin)
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminRoomsView = lazy(() =>
  import('./components/admin/AdminRoomsView').then((m) => ({ default: m.AdminRoomsView }))
);
const AdminReservationsView = lazy(() =>
  import('./components/admin/AdminReservationsView').then((m) => ({ default: m.AdminReservationsView }))
);
const AdminClientsView = lazy(() =>
  import('./components/admin/AdminClientsView').then((m) => ({ default: m.AdminClientsView }))
);
const AdminReportsView = lazy(() =>
  import('./components/admin/AdminReportsView').then((m) => ({ default: m.AdminReportsView }))
);
const AdminCalendarView = lazy(() =>
  import('./components/admin/AdminCalendarView').then((m) => ({ default: m.AdminCalendarView }))
);

import { Habitacion, Reserva, TipoDocumentoLegal } from './types/hotel';
import {
  Sparkles,
  Waves,
  UtensilsCrossed,
  ShieldCheck,
  Compass,
  ArrowRight,
  Wifi,
  Coffee,
} from 'lucide-react';

const MainApp: React.FC = () => {
  const { activeView, setActiveView, currentRole, tipos } = useHotel();

  // Search parameters for availability view
  const [searchParams, setSearchParams] = useState<{
    entrada: string;
    salida: string;
    huespedes: number;
    tipoId?: number;
  }>({
    entrada: '2026-12-15',
    salida: '2026-12-18',
    huespedes: 2,
    tipoId: undefined,
  });

  // Modal states
  const [detailModalHab, setDetailModalHab] = useState<Habitacion | null>(null);
  const [bookingModalHab, setBookingModalHab] = useState<Habitacion | null>(null);
  const [confirmedReserva, setConfirmedReserva] = useState<Reserva | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [legalDocType, setLegalDocType] = useState<TipoDocumentoLegal>('terminos');

  // Handlers
  const handleOpenLegal = (doc: TipoDocumentoLegal) => {
    setLegalDocType(doc);
    setIsLegalModalOpen(true);
  };
  const handleHeroSearch = (params: { entrada: string; salida: string; huespedes: number; tipoId?: number }) => {
    setSearchParams(params);
    setActiveView('disponibilidad');
  };

  const handleOpenRoomDetails = (hab: Habitacion) => {
    setDetailModalHab(hab);
  };

  const handleProceedToBooking = (hab: Habitacion, customEntrada?: string, customSalida?: string) => {
    setDetailModalHab(null);
    const roomTipo = tipos.find((t) => t.id_tipo === hab.id_tipo);
    const maxRoomCap = roomTipo?.capacidad || 2;
    setSearchParams((prev) => ({
      ...prev,
      entrada: customEntrada || prev.entrada,
      salida: customSalida || prev.salida,
      huespedes: Math.min(prev.huespedes, maxRoomCap),
    }));
    setBookingModalHab(hab);
  };

  const handleBookingSuccess = (newReserva: Reserva) => {
    setBookingModalHab(null);
    setConfirmedReserva(newReserva);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-amber-200">
      {/* 3-Zone Contract Navbar */}
      <Navbar
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenSearch={() => setActiveView('disponibilidad')}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {/* Guest View: Inicio */}
        {activeView === 'inicio' && (
          <div>
            <HeroSection onSearch={handleHeroSearch} />

            {/* Curated Hotel Philosophy Banner */}
            <section className="py-16 bg-white border-y border-stone-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                      <Waves className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-stone-900 mb-1">
                        Piscina Infinita & Solárium
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Espejo de agua rodeado de palmeras nativas y terrazas de piedra coralina para disfrutar del atardecer.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-stone-900 mb-1">
                        Gastronomía de Origen
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Desayuno buffet incluido con ingredientes de fincas locales, café especial de altura y panadería artesanal.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-stone-900 mb-1">
                        Reserva Directa Garantizada
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Sin cobros adicionales, confirmación instantánea con código oficial y política de cancelación sin costo hasta 48 horas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Room Catalog Section */}
            <CatalogSection
              onSelectHabitacion={(hab) => handleProceedToBooking(hab)}
              onOpenDetails={handleOpenRoomDetails}
              onOpenAIRecommendation={() => setIsAIModalOpen(true)}
            />

            {/* Luxury Story Section with Travertine Textures */}
            <section className="py-20 bg-stone-900 text-white relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-3">
                      Hospitalidad de Autor
                    </div>
                    <h2 className="font-serif-luxury text-3xl sm:text-4xl font-normal leading-tight mb-6">
                      Una experiencia creada para detener el tiempo y reconectar con los sentidos
                    </h2>
                    <p className="text-sm text-stone-300 leading-relaxed mb-6">
                      Cada una de nuestras 30 habitaciones combina acabados en travertino, maderas recuperadas y terrazas privadas concebidas para el descanso total. Ya sea en un viaje individual, una escapada romántica o vacaciones familiares, nuestro equipo brinda atención discreta y esmerada.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-stone-800 text-xs">
                      <div>
                        <div className="text-2xl font-bold font-mono-numbers text-amber-400">30</div>
                        <div className="text-stone-400 mt-1">Suites Exclusivas</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold font-mono-numbers text-amber-400">3</div>
                        <div className="text-stone-400 mt-1">Pisos de Diseño</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold font-mono-numbers text-amber-400">100%</div>
                        <div className="text-stone-400 mt-1">Disponibilidad Real</div>
                      </div>
                    </div>
                  </div>

                  {/* Photo Mosaic with WebP & Lazy Loading */}
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-stone-800 group">
                    <picture>
                      <source
                        srcSet="/images/suite_presidencial_lujo_1794431399634.webp"
                        type="image/webp"
                      />
                      <img
                        src="/images/suite_presidencial_lujo_1794431399634.jpg"
                        alt="Suite Presidencial con terraza"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        width={800}
                        height={600}
                        className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
                      />
                    </picture>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Guest View: Catálogo completo de habitaciones */}
        {activeView === 'habitaciones' && (
          <div className="pt-6">
            <CatalogSection
              onSelectHabitacion={(hab) => handleProceedToBooking(hab)}
              onOpenDetails={handleOpenRoomDetails}
              onOpenAIRecommendation={() => setIsAIModalOpen(true)}
            />
          </div>
        )}

        {/* Guest View: Consulta de Disponibilidad */}
        {activeView === 'disponibilidad' && (
          <DisponibilidadView
            initialEntrada={searchParams.entrada}
            initialSalida={searchParams.salida}
            initialHuespedes={searchParams.huespedes}
            initialTipoId={searchParams.tipoId}
            onSelectHabitacion={(hab, ent, sal, hues) => {
              setSearchParams({
                entrada: ent,
                salida: sal,
                huespedes: hues,
                tipoId: hab.id_tipo,
              });
              handleProceedToBooking(hab, ent, sal);
            }}
            onOpenDetails={handleOpenRoomDetails}
            onBackToHome={() => setActiveView('inicio')}
          />
        )}

        {/* Guest View: Mis Reservas (Protected: Requiere usuario autenticado) */}
        {activeView === 'mis-reservas' && (
          <RoleGuard
            allowedRoles={['CLIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <ErrorBoundary fallbackTitle="Inconveniente al cargar Mis Reservas">
              <Suspense fallback={<ViewSkeleton />}>
                <MyReservationsView onExploreRooms={() => setActiveView('habitaciones')} />
              </Suspense>
            </ErrorBoundary>
          </RoleGuard>
        )}

        {/* Admin Views (Protected: Exclusivo para rol ADMINISTRADOR, lazy-loaded con Suspense) */}
        {activeView === 'admin-dashboard' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminDashboard />
            </Suspense>
          </RoleGuard>
        )}
        {activeView === 'admin-habitaciones' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminRoomsView />
            </Suspense>
          </RoleGuard>
        )}
        {activeView === 'admin-reservas' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminReservationsView />
            </Suspense>
          </RoleGuard>
        )}
        {activeView === 'admin-calendario' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminCalendarView />
            </Suspense>
          </RoleGuard>
        )}
        {activeView === 'admin-clientes' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminClientsView />
            </Suspense>
          </RoleGuard>
        )}
        {activeView === 'admin-reportes' && (
          <RoleGuard
            allowedRoles={['ADMINISTRADOR']}
            requireAuth={true}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          >
            <Suspense fallback={<ViewSkeleton />}>
              <AdminReportsView />
            </Suspense>
          </RoleGuard>
        )}
      </main>

      {/* Modals */}
      <RoomDetailModal
        habitacion={detailModalHab}
        onClose={() => setDetailModalHab(null)}
        onProceedToBook={(hab, ent, sal) => handleProceedToBooking(hab, ent, sal)}
      />

      <BookingModal
        habitacion={bookingModalHab}
        defaultEntrada={searchParams.entrada}
        defaultSalida={searchParams.salida}
        defaultHuespedes={searchParams.huespedes}
        onClose={() => setBookingModalHab(null)}
        onSuccess={handleBookingSuccess}
        onOpenLegal={handleOpenLegal}
      />

      {confirmedReserva && (
        <Suspense fallback={null}>
          <BookingConfirmationModal
            reserva={confirmedReserva}
            onViewMyReservations={() => {
              setConfirmedReserva(null);
              setActiveView('mis-reservas');
            }}
            onContinueBrowsing={() => {
              setConfirmedReserva(null);
              setActiveView('habitaciones');
            }}
          />
        </Suspense>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onOpenLegal={handleOpenLegal}
      />

      {/* AI Recommendation Modal (Lazy loaded on demand) */}
      {isAIModalOpen && (
        <Suspense fallback={null}>
          <AIRecommendationModal
            isOpen={isAIModalOpen}
            onClose={() => setIsAIModalOpen(false)}
            onSelectHabitacion={(hab) => handleProceedToBooking(hab)}
            onOpenDetails={handleOpenRoomDetails}
          />
        </Suspense>
      )}

      {/* 24/7 Virtual Concierge Chatbot */}
      <ChatbotConcierge
        onSelectHabitacion={(hab) => handleProceedToBooking(hab)}
        onOpenDetails={handleOpenRoomDetails}
      />

      {/* Footer con Cumplimiento Legal Colombiano */}
      <Footer onOpenLegal={handleOpenLegal} />

      {/* Modal Legal Interactivo Multi-Documento */}
      <LegalModal
        isOpen={isLegalModalOpen}
        initialDoc={legalDocType}
        onClose={() => setIsLegalModalOpen(false)}
      />

      {/* Banner de Consentimiento de Cookies (Ley 1581 / SIC) */}
      <CookieBanner
        onOpenCookiesPolicy={() => handleOpenLegal('cookies')}
      />
    </div>
  );
};

export default function App() {
  return (
    <HotelProvider>
      <MainApp />
    </HotelProvider>
  );
}
