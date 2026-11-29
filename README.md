# Recuerdos Contigo — Calendario de Adviento Interactivo Personalizable

Aplicación web responsiva para crear, personalizar y regalar un calendario de adviento interactivo de 24 puertas con cartas, fotos, notas de voz, vídeos, canciones y vales especiales.

---

## Requisitos previos

- **Node.js** (versión 20 o superior recomendada; probado con Node `v24.21.0`).
- **npm** (incluido con Node.js).

---

## Cómo iniciar la aplicación

> **Nota importante para Windows (PowerShell):**
> Si al ejecutar `npm` en PowerShell aparece el error *"la ejecución de scripts está deshabilitada en este sistema"* (`npm.ps1`), usa `npm.cmd` en su lugar (o abre una terminal **Símbolo del sistema / CMD**).

### 1. Abrir una terminal en la carpeta del proyecto

```powershell
cd e:\ALEJO
```

### 2. Instalar dependencias (solo la primera vez)

```powershell
npm.cmd install
```

### 3. Iniciar el servidor de desarrollo

```powershell
npm.cmd run dev
```

Al iniciarse, Vite mostrará la URL local en la terminal, normalmente:

```text
http://localhost:5173
```

Abre esa dirección en tu navegador para ver y editar el calendario.

*(Si ya está corriendo en segundo plano en el puerto `5173`, puedes entrar directamente a `http://localhost:5173` en tu navegador).*

---

## Otros comandos útiles

| Comando | Descripción |
| :--- | :--- |
| `npm.cmd run dev` | Inicia el servidor de desarrollo con recarga en vivo. |
| `npm.cmd run build` | Verifica tipos con TypeScript (`tsc -b`) y genera la versión de producción en `dist/`. |
| `npm.cmd run preview` | Sirve localmente la versión compilada de `dist/` para probar producción. |
| `npm.cmd run lint` | Ejecuta el analizador de código (`oxlint`). |

---

## Guía rápida de uso

### 1. Vista del Editor
- **Título dinámico:** Muestra `"Calendario para [Su nombre]"` (por defecto `"Sofia"`).
- **Cambiar:** Abre el modal para editar los nombres (*Su nombre* y *Tu nombre*), elegir el envoltorio (*Sobre con lacre*, *Caja de regalo con lazo* o *Puerta con luz*) con animación en vivo en *"Ver cómo se abre"*, y seleccionar el diseño visual (*Clásico Crema*, *Noche Bosque* o *Festivo Burdeo*).
- **Cuadrícula de 24 puertas:** Las puertas **1 a 3** incluyen contenido de ejemplo inicial. Haz clic en cualquier puerta (1 a 24) para editarla o vaciarla.
- **Seguir rellenando:** Abre automáticamente la primera puerta vacía.

### 2. Editor de cada puerta
Dentro de cada puerta puedes añadir:
- **Carta:** Texto libre + una idea diferente para cada uno de los 24 días (*"Usar esta idea"*).
- **Fotos:** Hasta **6 fotos** por puerta (se comprimen automáticamente en el navegador).
- **Tu voz:** Grabación directa con micrófono (`MediaRecorder API`) o subida de archivo de audio (`.mp3`, `.wav`, `.m4a`).
- **Vídeo:** Opción para adjuntar un vídeo de prueba.
- **Vuestra canción o un enlace:** Enlace de Spotify, YouTube o TikTok.
- **Vale:** Texto personalizado o selección rápida desde el carrusel de sugerencias.

### 3. Vista previa y envío
- **Vista previa:** Muestra la portada y el calendario tal como lo verá la persona destinataria, con una barra superior amarilla para volver al editor.
- **Enviar / Regalárselo ya:** Permite copiar el enlace con parámetro `?regalo=1`, entrar al **modo destinatario limpio** (sin barra superior de vista previa) o **Exportar / Importar `.json`** para respaldar o compartir todo el calendario completo con sus fotos y audios.

---

## Persistencia de datos (Local y Nube con Supabase)

La aplicación funciona automáticamente en **dos modos**:
1. **Modo local (sin configuración):** Guarda todo automáticamente en **IndexedDB** (`recuerdos-contigo-db`) y **localStorage** (`recuerdos-contigo-state-v1`).
2. **Modo nube (Supabase):** Al configurar `.env`, sincroniza automáticamente en PostgreSQL y sube fotos, notas de voz y vídeos a **Supabase Storage** (`calendar-media`), permitiendo compartir enlaces reales (`?regalo=<slug>` y `?edit=<token>`) que funcionan desde cualquier dispositivo.

### Cómo crear la base de datos en Supabase

1. Crea un proyecto gratuito en [Supabase](https://supabase.com/).
2. En el menú lateral ve a **SQL Editor → New Query**.
3. Copia y pega el contenido completo de [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**. Esto creará:
   - Tablas: `public.calendars`, `public.calendar_doors` y `public.door_photos` (con índices y triggers `updated_at`).
   - Políticas **Row Level Security (RLS)**.
   - El bucket público de Storage **`calendar-media`** con políticas de lectura y subida.
4. *(Opcional)* Para cargar los datos de ejemplo iniciales, abre otra query, pega [`supabase/seed.sql`](supabase/seed.sql) y presiona **Run**.
5. Ve a **Project Settings → API** y copia tu **Project URL** y **anon public key**.
6. Copia `.env.example` a `.env` en `e:\ALEJO\.env` y pega tus credenciales:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-public-key
```

7. Reinicia `npm.cmd run dev` para que Vite cargue las variables de `.env`.

### Exportar tu calendario actual a SQL o JSON
Dentro de **Enviar / Regalárselo ya**, tienes botones para:
- **Exportar SQL:** Descarga un archivo `.sql` listo para pegar y ejecutar en el SQL Editor de Supabase con todo tu calendario actual.
- **Exportar / Importar JSON:** Respalda o restaura el calendario completo en formato JSON.

---

### Despliegue en Netlify con Variables de Entorno

El proyecto incluye [`netlify.toml`](netlify.toml) configurado para construir y redirigir rutas SPA automáticamente.

Para conectar la base de datos en Netlify:
1. Ve a tu panel en [Netlify](https://app.netlify.com/).
2. Selecciona tu sitio (o crea uno nuevo importando tu repositorio).
3. Dirígete a **Site configuration** (o **Site settings**) → **Environment variables**.
4. Agrega las siguientes variables:
   - **`VITE_SUPABASE_URL`**: `https://lyshmhxluqyhcmogcetd.supabase.co`
   - **`VITE_SUPABASE_ANON_KEY`**: `sb_publishable_5iNzqGG6eePeG03pdu06ZQ_BW6HxlHa`
5. Haz un nuevo deploy (**Deploys** → **Trigger deploy** → **Deploy site**). Al compilarse con Vite, tomará estas variables automáticamente.

---

## Estructura principal del proyecto

```text
e:\ALEJO\
├── index.html                          # Documento HTML y carga de Google Fonts
├── vite.config.ts                      # Configuración de Vite + Tailwind CSS
├── package.json                        # Dependencias y scripts
├── .env.example                        # Plantilla de variables para Supabase
├── supabase/
│   ├── schema.sql                      # Tablas, índices, triggers, RLS y bucket Storage
│   └── seed.sql                        # Datos iniciales de ejemplo (puertas 1 a 3)
└── src/
    ├── App.tsx                         # Estado global, modos y sincronización nube/local
    ├── index.css                       # Paleta, tipografías, estilos de <dialog> y patrones
    ├── lib/
    │   └── supabase.ts                 # Cliente de Supabase conectado vía .env
    ├── types/calendar.ts               # Tipos TypeScript del calendario
    ├── data/prompts.ts                 # Ideas para los 24 días, vales y datos iniciales
    ├── utils/
    │   ├── storage.ts                  # Persistencia en IndexedDB / localStorage y JSON
    │   ├── cloudSync.ts                # Sincronización Supabase, Storage y exportador SQL
    │   └── sound.ts                    # Efectos de sonido con Web Audio API
    └── components/
        ├── EditorView.tsx              # Vista principal del editor y progreso
        ├── CustomizeModal.tsx          # Modal de nombres, envoltorio y diseño
        ├── DoorEditorModal.tsx         # Modal de edición de puerta y grabadora de voz
        ├── RecipientView.tsx           # Portada de regalo y calendario del destinatario
        ├── SendModal.tsx               # Compartir enlace, modo limpio y exportar SQL/JSON
        ├── WrapperIllustration.tsx     # Ilustraciones SVG animadas de envoltorios
        ├── ThemeThumbnail.tsx          # Miniaturas de temas visuales
        └── ModalDialog.tsx             # Contenedor accesible con <dialog> nativo
```
