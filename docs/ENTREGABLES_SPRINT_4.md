# INFORME CONSOLIDADO DE ENTREGABLES - SPRINT 4 (CIERRE MVP)
## SISTEMA DE GESTIÓN Y RESERVAS HOTELERAS - ALBORADA HOTEL BOUTIQUE

---

### Resumen Ejecutivo del Sprint 4

| Parámetro | Detalle de Ingeniería |
| :--- | :--- |
| **Proyecto** | Alborada Hotel Boutique — Sistema Integral de Gestión y Reservas Hoteleras |
| **Sprint** | Sprint 4: Pruebas Funcionales, Usabilidad, Corrección de Errores, Despliegue y Sustentación |
| **Estado del Producto** | **Producto Mínimo Viable (MVP) 100% Funcional y Desplegable** |
| **Fecha de Entrega** | Diciembre de 2026 |
| **Cobertura Automatizada** | **145 pruebas aprobadas (124 Frontend Vitest + 21 Backend JUnit 5)** |
| **Despliegue en Servidor** | Vercel (Frontend CDN) + Render (Backend Docker Java 21 + PostgreSQL 16) / Docker Compose Full-Stack |

---

### 1. Entregable 1: Pruebas Funcionales (End-to-End del MVP)

Se ejecutaron pruebas funcionales sobre los flujos críticos de los tres roles del sistema (**Huésped / Cliente**, **Recepcionista** y **Administrador**), validando el cumplimiento de todos los requisitos funcionales del MVP:

| ID | Flujo Funcional Evaluado | Actor | Pasos Validados | Resultado |
| :---: | :--- | :--- | :--- | :---: |
| **PF-01** | Registro e Inicio de Sesión JWT | Cliente / Staff | Registro con BCrypt, login con credenciales válidas, bloqueo tras 5 intentos fallidos (HTTP 429) y cierre de sesión con revocación. | **APROBADO** |
| **PF-02** | Búsqueda de Disponibilidad en Vivo | Huésped | Selección de fechas check-in/check-out, filtro por categoría y capacidad máxima de huéspedes. | **APROBADO** |
| **PF-03** | Flujo de Reserva & Checkout 3 Pasos | Huésped | Selección de suite, llenado de datos Ley 1581, aplicación de cupón (`BIENVENIDA2026`), pago con validación Luhn o Pago en Recepción. | **APROBADO** |
| **PF-04** | Emisión de Voucher Oficial PDF | Huésped | Generación inmediata de comprobante descargable en PDF con código único `RH-AAAAMMDD-XXXX`, código QR y desglose financiero. | **APROBADO** |
| **PF-05** | Portal "Mis Reservas" y Cancelación 48h | Huésped | Consulta de reservas propias por correo autenticado, abono de saldo, calificación 1–5 estrellas y bloqueo de cancelación con < 48h. | **APROBADO** |
| **PF-06** | Check-In Operativo y Llave RFID | Recepcionista | Búsqueda de reserva confirmada, asignación de tarjeta/llave física (`LLAVE-204`), cambio de estado a `CHECK_IN` y habitación `OCUPADA`. | **APROBADO** |
| **PF-07** | Gestión de Inventario de Habitaciones | Administrador | Creación, edición de tarifa/descripción y conmutación de estado (`DISPONIBLE` / `MANTENIMIENTO`) restringida por RBAC. | **APROBADO** |
| **PF-08** | Calendario Gantt, Directorio y Reportes | Administrador | Visualización de ocupación mensual, consulta de huéspedes por documento y KPIs gerenciales en tiempo real. | **APROBADO** |

---

### 2. Entregable 2: Pruebas de Usabilidad y Accesibilidad (UX / UI)

#### 2.1 Evaluación Heurística de Jakob Nielsen
| Heurística | Implementación Verificada en Alborada Hotel Boutique | Calificación |
| :--- | :--- | :---: |
| **1. Visibilidad del estado del sistema** | Indicadores de carga, badges de estado (`CONFIRMADA`, `CHECK_IN`, `CANCELADA`), mensajes de confirmación y progreso claro de 3 pasos en Checkout. | 5 / 5 |
| **2. Relación sistema - mundo real** | Lenguaje hotelero colombiano natural (COP, Cédula de Ciudadanía, Check-In 15:00, Check-Out 11:00, Habitación en mantenimiento). | 5 / 5 |
| **3. Control y libertad del usuario** | Cierre rápido de todos los modales con tecla `Escape` o clic fuera del diálogo, navegación clara sin callejones sin salida y `ErrorBoundary` con botón Reintentar. | 5 / 5 |
| **4. Consistencia y estándares** | Paleta boutique coherente (marfil `#FAF8F5`, piedra `#1C1917`, ámbar `#B45309`), tipografía unificada y botones primarios consistentes. | 5 / 5 |
| **5. Prevención de errores** | Bloqueo automático de capacidad máxima por suite en el selector de huéspedes, validación en vivo de fechas, Luhn y política de 48 horas. | 5 / 5 |
| **6. Reconocimiento antes que recuerdo** | Autocompletado de datos para huéspedes registrados, sugerencias de cupones visibles y Concierge Virtual 24/7. | 4.8 / 5 |
| **7. Flexibilidad y eficiencia de uso** | Selector rápido de rol (`Huésped / Admin`) para demostración, filtros por estado y buscador instantáneo por código de reserva o documento. | 5 / 5 |
| **8. Diseño estético y minimalista** | Jerarquía visual limpia en tarjetas de habitaciones y eliminación de indicadores técnicos innecesarios en la barra de navegación. | 5 / 5 |
| **9. Ayuda para reconocer y corregir errores** | Mensajes descriptivos en rojo junto a cada campo inválido y banners explicativos (ej: formato de celular colombiano `+57 3XX...`). | 5 / 5 |
| **10. Ayuda y documentación** | Centro de ayuda integrado mediante **Concierge Virtual (Chatbot)** y modales legales de Términos, Privacidad y Políticas de Cancelación. | 4.9 / 5 |

#### 2.2 Pruebas de Responsividad y Dispositivos
| Resolución / Dispositivo | Viewport | Comportamiento Verificado |
| :--- | :---: | :--- |
| **Móvil (iPhone / Android)** | `375 × 812` | Menú hamburguesa táctil, tarjetas en 1 columna, modales con scroll vertical fluido (`items-start`, `my-4`). |
| **Tablet (iPad)** | `768 × 1024` | Grilla de habitaciones de 2 columnas, tablas administrativas con scroll interno controlado. |
| **Laptop Estándar** | `1366 × 768` | Navbar Administrador optimizado sin desbordamiento horizontal (`overflow-x-clip`), todos los controles visibles. |
| **Monitor Desktop FHD** | `1920 × 1080` | Grilla de 3 columnas, vista panorámica del Calendario Gantt y Dashboard gerencial. |

---

### 3. Entregable 3: Corrección de Errores (Bug Tracking & Resolución)

Durante las pruebas funcionales y de usabilidad previas al cierre del MVP se detectaron y resolvieron los siguientes defectos críticos:

| ID Bug | Descripción del Error Detectado | Causa Raíz | Solución Aplicada | Estado |
| :---: | :--- | :--- | :--- | :---: |
| **BUG-01** | Fallo `"Cannot access 'selectedReservaForRating' before initialization"` al abrir *Mis Reservas*. | Hook `useEffect` (tecla `Escape`) declarado antes del `useState` correspondiente (Temporal Dead Zone). | Se reordenaron todos los `useState` al inicio de `MyReservationsView.tsx` y se agregó prueba de regresión. | **RESUELTO** |
| **BUG-02** | Error `"Las fechas seleccionadas no tienen un formato válido"` al confirmar reserva. | `BookingModal.tsx` enviaba `fechaSalida` (camelCase) mientras `HotelContext.tsx` esperaba `fecha_salida` (snake_case). | Se unificó a `fecha_salida` en `BookingModal.tsx` y se añadió soporte dual en `HotelContext.tsx`. | **RESUELTO** |
| **BUG-03** | Bloqueo en Checkout en habitación Individual aunque estaba seleccionada la opción `1 Huésped`. | El estado `huespedes` heredaba el valor `2` por defecto sin ajustarse al límite `tipo.capacidad = 1`. | Ajuste automático (clamping) de `huespedes` al abrir el modal según la capacidad real de la suite. | **RESUELTO** |
| **BUG-04** | Desbordamiento horizontal hacia la derecha en la barra de navegación en modo Administrador. | Ancho acumulado de enlaces largos + badge técnico superaba `1366px` sin control de overflow. | Retiro del badge `Modo Local Resiliente`, espaciado adaptativo en `Navbar.tsx` y `overflow-x: hidden` en `index.css`. | **RESUELTO** |
| **BUG-05** | Error de llave duplicada en PostgreSQL/H2 al insertar nuevas reservas después de los datos semilla. | Las secuencias auto-incrementales no se reiniciaban tras el `INSERT` manual con IDs explícitos. | Se añadieron sentencias `ALTER SEQUENCE ... RESTART WITH` al final de `data.sql`. | **RESUELTO** |
| **BUG-06** | Advertencia de deprecación `__dirname` en `vite.config.ts` durante el arranque. | Uso de variable CommonJS en proyecto ESM (`"type": "module"`). | Reemplazo por `fileURLToPath(new URL('.', import.meta.url))`. | **RESUELTO** |

---

### 4. Entregable 4: Despliegue en Servidor (Arquitectura Cloud & Docker)

El MVP está preparado con infraestructura real para desplegarse en la nube con costo cero (capa gratuita) o en un servidor privado (VPS / On-Premise):

#### Opción A: Despliegue Cloud Recomendado (Vercel + Render)
1. **Base de Datos (Render Managed PostgreSQL 16):** Provisionada automáticamente mediante [render.yaml](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/render.yaml).
2. **Backend API REST (Render Web Service con Docker):** Construido con [backend/Dockerfile](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/backend/Dockerfile) usando compilación multi-stage Maven + Java 21 JRE Alpine.
3. **Frontend SPA (Vercel Global CDN):** Configurado mediante [vercel.json](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/vercel.json), sirviendo el bundle optimizado de Vite y enrutando `/api/*` hacia el servidor backend en Render.

#### Opción B: Despliegue Full-Stack en Servidor Linux / VPS (Docker Compose)
Mediante [docker-compose.prod.yml](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/docker-compose.prod.yml), [Dockerfile](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/Dockerfile) y [nginx.conf](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/nginx.conf), todo el sistema se levanta en un único servidor con:
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

---

### 5. Entregable 5: Documentación y Sustentación (30 Minutos)

* **Guía Completa en Word (.docx) para la Sustentación:** [GUIA_SUSTENTACION_SPRINT_4_MVP.docx](file:///c:/Users/SENA/.gemini/antigravity/scratch/Reservas-Hoteleras/docs/GUIA_SUSTENTACION_SPRINT_4_MVP.docx)
* Incluye guion cronometrado minuto a minuto (0:00 a 30:00), pitch comercial, pasos de demo en vivo, credenciales de prueba, arquitectura de despliegue y respuestas a preguntas frecuentes del jurado.
