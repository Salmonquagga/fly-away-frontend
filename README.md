# Fly Away Frontend

Frontend web en React + TypeScript para consumir el backend de Fly Away Travel.

## Cómo correrlo

1. Levanta el backend en `http://localhost:8080`.
2. En esta carpeta ejecuta:

```bash
npm install
npm run dev
```

La URL del backend se puede cambiar creando un archivo `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Cumplimiento de desafíos

| Desafío | Tipo | Endpoint / función | Estado | Evidencia en el frontend |
|---|---:|---|---|---|
| Registro | Must have | `POST /users/register` | Cumple | Formulario con email, nombre, apellido y contraseña; valida campos vacíos, contraseña y muestra errores del backend. |
| Login | Must have | `POST /auth/login` | Cumple | Formulario con email y contraseña; guarda JWT en `localStorage`; redirige a búsqueda. |
| Mostrar usuario autenticado | Nice to have | `GET /users/current` | Cumple | Navbar muestra el `username` retornado por el backend. |
| Búsqueda de vuelos | Must have | `GET /flights/search` | Cumple | Permite buscar por número de vuelo y/o aerolínea; muestra tabla con número, aerolínea, salida, llegada y asientos. |
| Resultado vacío amigable | Must have | UI | Cumple | Muestra mensaje cuando no hay vuelos con los filtros aplicados. |
| Filtro por fechas | Nice to have | `GET /flights/search` con `estDepartureTimeFrom` y `estDepartureTimeTo` | Cumple | Inputs `datetime-local` convertidos a ISO antes de enviar al backend. |
| Reservar vuelo | Must have | `POST /flights/book` | Cumple | Botón reservar por cada vuelo; solo visible para usuarios autenticados. |
| Mensaje de éxito con ID | Must have | Respuesta `{ id }` | Cumple | Muestra “Reserva creada correctamente. ID de reserva: ...” después de confirmar el POST exitoso. |
| Errores de reserva del backend | Must have | `ProblemDetail.detail` | Cumple | Traduce errores como vuelo pasado y horario superpuesto a mensajes amigables. |
| Ver detalle de reserva | Nice to have | `GET /flights/book/{id}` | Cumple | Página “Mis reservas” consulta el detalle por cada ID guardado. |
| Mis reservas | Nice to have | `localStorage` + `GET /flights/book/{id}` | Cumple | Guarda IDs de reservas en `localStorage` y lista reservas del usuario autenticado. |
| Logout y navegación | Must have | UI + rutas protegidas | Cumple | Botón logout limpia token; `ProtectedRoute` protege “Mis reservas”; navegación clara entre búsqueda, registro y login. |
| Diseño blanco y verde | Extra visual | CSS | Cumple | Estilos en blanco/verde con tarjetas, botones, navbar, tabla responsive y mensajes visuales. |

## Notas importantes

- No se modificó el backend.
- El backend devuelve en `GET /users/current` principalmente `id`, `username` y `role`; por eso el navbar muestra `username`.
- El backend no devuelve `airlineName` en el detalle de reserva; para cumplir la vista de “Mis reservas”, el frontend conserva el vuelo reservado en `localStorage` y usa ese dato al listar.


## Corrección final

- Se corrigió el flujo de reserva para que el mensaje de éxito con el ID no desaparezca al recargar la búsqueda de vuelos después del `POST /flights/book`.
