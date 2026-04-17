# AI Proxy Platform - Frontend

Interfaz web interactiva para la plataforma de consumo de IA con patrón Proxy.

## Características

✅ **Chat Interface** - Interfaz tipo chat para interactuar con el servicio de IA
✅ **Quota Monitoring** - Monitoreo en tiempo real de tokens utilizados
✅ **Rate Limit Display** - Contador de requests por minuto
✅ **Plan Management** - Cambio de plan en tiempo real
✅ **Usage Chart** - Gráfica de uso de los últimos 7 días
✅ **Error Handling** - Manejo visual de errores (429, 402)
✅ **Responsive Design** - Diseño adaptable a diferentes pantallas
✅ **Dark Mode** - Interfaz moderna y atractiva

## Tecnologías Utilizadas

- **HTML5** - Estructura semántica
- **CSS3** - Estilos avanzados con gradientes y animaciones
- **JavaScript Es6+** - Lógica de la aplicación
- **Bootstrap 5** - Framework CSS
- **Chart.js** - Gráficas de datos
- **Font Awesome** - Iconos

## Instalación

### Opción 1: Servidor HTTP Simple (Recomendado para desarrollo)

```bash
cd frontend

# En Windows
python -m http.server 8000

# En macOS/Linux
python3 -m http.server 8000
```

Luego abre en tu navegador: `http://localhost:8000`

### Opción 2: Usar Visual Studio Code Live Server

1. Instala la extensión "Live Server" en VS Code
2. Click derecho en `index.html` → "Open with Live Server"

### Opción 3: Servidor Node.js (si tienes Node instalado)

```bash
cd frontend
npx http-server -p 8000
```

## Configuración

El archivo `app.js` contiene la configuración de la API:

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

Si tu backend está en otra dirección, actualiza esta variable.

## Estructura de Archivos

```
frontend/
├── index.html       # HTML principal
├── styles.css       # Estilos personalizados
├── app.js          # Lógica de la aplicación
└── README.md       # Este archivo
```

## Flujo de Uso

### 1. **Ingresa tu Usuario ID**
Ingresa un ID único de usuario. Si lo dejas vacío, se generará uno automáticamente.

```
Ejemplo: user123
```

### 2. **Escribe tu Prompt**
En el área de input, escribe la pregunta o texto que quieres que el servicio procese.

```
Ejemplo: "¿Cuáles son los beneficios del patrón Proxy?"
```

### 3. **Ajusta Max Tokens**
Define el máximo de tokens que puede usar esta solicitud.

```
Valor por defecto: 100
```

### 4. **Haz Clic en "Generar"**
Se enviará la solicitud al backend y verás el resultado en el chat.

### 5. **Monitorea tu Cuota**
- **Barra de progreso azul** - Tokens utilizados este mes
- **Barra de progreso cyan** - Requests hechos este minuto
- Las barras cambiarán de color si estás cerca del límite

### 6. **Cambia de Plan**
- Usa el selector en el sidebar para cambiar a PRO o ENTERPRISE
- Los límites se actualizarán inmediatamente

## Mensajes de Error

### ⚠️ Rate Limit (429)
```
Límite de requests por minuto excedido
Plan: FREE
Reintentar en: 60 segundos
```

**Solución**: Espera o actualiza a un plan superior

### 💳 Quota Exceeded (402)
```
Cuota de tokens excedida
Plan: FREE
Haz upgrade a un plan superior
```

**Solución**: Actualiza tu plan a PRO o ENTERPRISE

## Paneles Informativos

### Sidebar Izquierdo
- **Usuario ID**: Tu identificador único
- **Plan Actual**: Tu plan activo
- **Uso de Tokens**: Barra de progreso y contador
- **Requests/Minuto**: Contador de requests en el minuto actual
- **Últimos 7 Días**: Gráfica de uso histórico
- **Estadísticas**: Total de requests, último uso, tokens utilizados

### Área Principal
- **Chat Container**: Historial de mensajes
- **Input Area**: Campo para escribir prompts
- **Status Messages**: Mensajes informativos

## Endpoints que Consume

```
GET  /api/quota/status?userId=user123
POST /api/ai/generate
POST /api/quota/upgrade
GET  /api/quota/history?userId=user123
```

Todos estos endpoints son llamados automáticamente por el frontend.

## Desarrollo

### Logs en el navegador
Abre la consola del navegador (`F12` → Console) para ver logs de depuración:

```javascript
// Logs automáticos
🚀 AI Proxy Platform - Frontend Inicializado
🎨 AI Proxy Platform - Frontend JS Cargado
📝 API URL: http://localhost:8080/api
```

### Debugging
Si hay problemas de conexión:

1. Asegúrate que el backend está corriendo en `http://localhost:8080`
2. Verifica que CORS está configurado correctamente
3. Abre la pestaña Network en DevTools (F12)
4. Busca los errores en la consola

## Características Avanzadas

### Auto-refresh de Estado
El estado de la cuota se actualiza automáticamente cada 5 segundos. Esto te permite ver en tiempo real cómo se gastan tus tokens.

### Animaciones
- Las nuevas respuestas se animan con slide-in
- Los botones tienen hover effects
- Las barras de progreso tienen animaciones

### Validaciones
- No permite enviar prompts vacíos
- Valida el rango de tokens
- Deshabilita el botón si no hay cuota disponible

## Despliegue en Vercel

1. **Crea un repositorio en GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/tu-usuario/ai-proxy-platform.git
   git push -u origin main
   ```

2. **Conecta con Vercel**
   - Abre https://vercel.com
   - Click en "New Project"
   - Selecciona tu repositorio
   - Configura el directorio raíz como `frontend`
   - Deploy

3. **Actualiza la API_BASE_URL**
   En `app.js`, cambia:
   ```javascript
   const API_BASE_URL = 'https://tu-backend.railway.app/api';
   ```

## Solución de Problemas

### "Cannot GET /api/quota/status"
- El backend no está corriendo
- La URL de la API es incorrecta
- CORS no está configurado

### "Failed to fetch"
- Verifica la conexión a internet
- El backend está caído
- Puerto incorrecto

### Tokens no se restan
- Espera un momento a que se procese la solicitud
- Actualiza manualmente con "Actualizar Estado"
- Verifica los logs del backend

## Contribuir

Para mejorar el frontend:
1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Haz tus cambios
4. Commit y push
5. Abre un Pull Request

## Licencia

MIT - Libre para usar en proyectos personales

---

**¿Necesitas ayuda?** Consulta los logs en DevTools y el README del backend.
