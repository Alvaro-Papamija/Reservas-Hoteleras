# Alborada Hotel Boutique - Sistema de Reservas

Sistema integral de reservas y gestión hotelera desarrollado para **Alborada Hotel Boutique**. Proporciona a los clientes una plataforma en línea intuitiva para consultar disponibilidad y reservar habitaciones en tiempo real, e incorpora un panel administrativo completo para el control de inventario, ocupación y estados de reserva.

### Demo en Vivo (Producción en Render Linux)
* **Aplicación Web (Frontend):** [https://alborada-hotel-frontend-fd1k.onrender.com](https://alborada-hotel-frontend-fd1k.onrender.com)
* **Documentación Interactiva API (Swagger UI):** [https://alborada-hotel-backend-fd1k.onrender.com/swagger-ui.html](https://alborada-hotel-backend-fd1k.onrender.com/swagger-ui.html)

> *Nota: Al operar en el plan gratuito de Render, si el servidor estuvo inactivo puede tardar ~30–45 segundos en despertar en la primera carga.*

---

## Características Principales

- **Catálogo de Habitaciones**: Visualización de 30 habitaciones distribuidas en 3 pisos, con fotos locales optimizadas (`.jpg` + `.webp`), capacidades, servicios incluidos y tarifas en pesos colombianos (COP).
- **Motor de Disponibilidad en Tiempo Real (RN01)**: Algoritmo de no superposición `[fecha_entrada, fecha_salida)` que impide el overbooking y permite check-in el mismo día del check-out de otra reserva.
- **Flujo de Reserva Intuitivo**: Cálculo instantáneo de noches y total, cupones de descuento, pasarela con Algoritmo de Luhn, cumplimiento Ley 1581 y generación de comprobante oficial en PDF con código QR.
- **Portal del Huésped ("Mis Reservas")**: Historial de reservas con seguimiento de estados, abonos, reseñas y política de cancelación anticipada (48 horas antes del check-in).
- **Panel Administrativo y Recepción (RBAC)**: Dashboard gerencial con KPIs, Check-In con asignación de llave RFID, control de caja, calendario Gantt y Concierge Virtual.
- **Suite de Pruebas Automatizadas**: **147 pruebas aprobadas** (126 en Frontend con Vitest + 21 en Backend con JUnit 5).

---

## Stack Tecnológico

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Motion UI, jsPDF.
- **Backend (API REST)**: Java 21 LTS, Spring Boot 3.3.5, Spring Security 6, Spring Data JPA, JWT (HMAC-SHA256), BCrypt (costo 12), OpenAPI 3 / Swagger UI.
- **Base de Datos**: PostgreSQL 16 (3FN) y H2 embebida para desarrollo rápido.
- **Despliegue & Infraestructura**: Docker Multi-Stage, Nginx Alpine, Docker Compose y Render Linux.
- **Aseguramiento de Calidad**: Vitest (Frontend) y JUnit 5 / Mockito (Backend).

---

## Instalación y Puesta en Marcha

### Prerrequisitos
- [Node.js](https://nodejs.org/) v20 o superior (LTS recomendado).
- [npm](https://www.npmjs.com/) v10+.

### 1. Clonar el repositorio y acceder
```bash
git clone https://github.com/Alvaro-Papamija/Reservas-Hoteleras.git
cd Reservas-Hoteleras
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Iniciar el servidor de desarrollo
```bash
npm run dev
```
La aplicación quedará disponible en: **[http://localhost:3000](http://localhost:3000)**.

### 4. Ejecutar pruebas automatizadas
```bash
npm test
```

---

## Documentación Completa

Toda la documentación técnica, funcional y de arquitectura se encuentra centralizada en la carpeta **[`docs/`](./docs/README.md)**:

| Documento | Enlace | Contenido |
|---|---|---|
| **Centro de Documentación** | [docs/README.md](./docs/README.md) | Guía de navegación general y resumen arquitectónico. |
| **PRD (Requisitos de Producto)** | [docs/PRD.md](./docs/PRD.md) | Problema, objetivos, KPIs, matriz RBAC, historias de usuario y reglas de negocio. |
| **TRD (Requisitos Técnicos)** | [docs/TRD.md](./docs/TRD.md) | Arquitectura de 3 capas, esquema relacional (DER), tablas, endpoints REST y seguridad. |
| **Flujos de Usuario** | [docs/USER_FLOW.md](./docs/USER_FLOW.md) | Diagramas de secuencia, caminos críticos y máquina de estados de reservas. |
| **Hoja de Ruta (Roadmap)** | [docs/PLAN.md](./docs/PLAN.md) | Cronograma de 4 semanas, entregables por hitos y matriz de riesgos. |
| **Informe de Calidad (QA)** | [docs/QA_TEST_REPORT.md](./docs/QA_TEST_REPORT.md) | Reporte de casos de prueba ejecutados y aprobados con Vitest. |

---

## Autor
- **Desarrollador y Responsable:** Alvaro Andrés Papamija
- **Institución:** SENA - 2026

