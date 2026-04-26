# 🕹️ Retro Messenger

Una aplicación de mensajería retro con estética vintage que combina lo mejor de los mensajeros clásicos con tecnología moderna.

## ✨ Características Principales

### 💬 Mensajería en Tiempo Real
- **Chat Global**: Conversación abierta para todos los usuarios conectados
- **Mensajería Privada**: Conversaciones privadas entre usuarios
- **Indicador de Escritura**: Veo cuándo alguien está escribiendo
- **Notificaciones en Pantalla**: Alertas visuales para nuevos mensajes

### 👥 Gestión de Usuarios
- **Nombres Personalizados**: Cada dispositivo elige su propio nombre
- **Avatar Automático**: Avatares pixelados generados automáticamente
- **Estados de Usuario**: Online, Ausente, Ocupado
- **Lista de Usuarios Conectados**: Panel lateral con todos los usuarios activos

### 📁 Transferencia de Archivos
- **Sin Límites**: Envía archivos de cualquier tamaño
- **Sin Compresión**: Los archivos se mantienen en su formato original
- **Descarga Directa**: Los archivos se pueden descargar con un clic
- **Almacenamiento Temporal**: Los archivos se guardan por 24 horas

### 🎨 Diseño Vintage
- **Estética Retro**: Interfaz inspirada en los 80s y 90s
- **CSS y JS Inline**: Todo el código está integrado en el HTML
- **Efectos Visuales**: Scanlines, gradientes y sombras retro
- **Tipografía Pixelada**: Fuente monoespaciada estilo terminal

## 🚀 Cómo Usar

### 1. Iniciar el Servidor
```bash
# Instalar dependencias
npm install

# Iniciar el servidor
npm start
```

### 2. Acceder a la Aplicación
- Abre tu navegador en: `http://localhost:3000`
- Ingresa tu nombre de usuario
- Selecciona tu estado (En línea, Ausente, Ocupado)
- ¡Comienza a chatear!

### 3. Enviar Mensajes
- **Chat Global**: Escribe en el área principal y presiona Enviar
- **Mensaje Privado**: Haz clic en un usuario del panel lateral
- **Archivos**: Presiona el botón 📎 para adjuntar archivos

## 🌟 Características Adicionales

### 🔧 Funcionalidades Extra
- **Reconexión Automática**: Se reconecta si pierde la conexión
- **Responsive**: Funciona en dispositivos móviles
- **Auto-limpieza**: Limpia archivos antiguos automáticamente
- **Animaciones Suaves**: Transiciones y efectos visuales
- **Sonido de Notificaciones**: (Puedes agregar sonidos retro)

### 🛡️ Seguridad
- **Validación de Entrada**: Todos los mensajes se sanitizan
- **Límites de Tamaño**: Protección contra archivos extremadamente grandes
- **CORS Configurado**: Seguridad en las conexiones

## 📱 Uso en Red Local

Para usar en tu red local:

1. **Encuentra tu IP local**:
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```

2. **Accede desde otros dispositivos**:
   ```
   http://[TU-IP]:3000
   Ejemplo: http://192.168.1.100:3000
   ```

3. **Asegúrate de que**:
   - El servidor esté ejecutándose
   - Los dispositivos estén en la misma red
   - El firewall permita conexiones al puerto 3000

## 🎮 Personalización

### Colores y Temas
El diseño usa CSS con variables de colores que puedes modificar:
- Colores principales: `#8b4513`, `#6d4c41`, `#5d4037`
- Colores de acento: `#ffd54f`, `#81c784`
- Fondos: `#2c1810`, `#4a2c1a`

### Sonidos (Opcional)
Puedes agregar sonidos retro agregando archivos de audio:
```javascript
// Agrega en el archivo HTML
const sounds = {
    message: new Audio('sounds/message.mp3'),
    notification: new Audio('sounds/notification.mp3'),
    file: new Audio('sounds/file.mp3')
};
```

## 🔧 Configuración Avanzada

### Variables de Entorno
```bash
PORT=3000                    # Puerto del servidor
NODE_ENV=production          # Modo de producción
```

### Modificar el Puerto
```javascript
// En server.js
const PORT = process.env.PORT || 8080; // Cambia a tu puerto preferido
```

## 🐛 Solución de Problemas

### Problemas Comunes

1. **El servidor no inicia**:
   - Verifica que Node.js esté instalado
   - Ejecuta `npm install` para instalar dependencias

2. **No se pueden conectar otros dispositivos**:
   - Verifica que estén en la misma red
   - Comprueba el firewall
   - Usa la IP correcta

3. **Los archivos no se envían**:
   - Verifica el tamaño del archivo
   - Comprueba la conexión WebSocket
   - Revisa la carpeta `uploads/`

## 🎯 Próximas Características

- [ ] **Temas Personalizables**: Múltiples esquemas de colores
- [ ] **Emojis Retro**: Pack de emojis estilo pixel art
- [ ] **Sonidos Configurables**: Efectos de sonido retro
- [ ] **Historial de Chat**: Guardar conversaciones
- [ ] **Salas de Chat**: Crear salas temáticas
- [ ] **Juegos Integrados**: Mini-juegos retro
- [ ] **Modo Oscuro/Claro**: Cambio de tema dinámico

## 📄 Licencia

Este proyecto es de código abierto. Siéntete libre de modificarlo y compartirlo.

---

**¡Disfruta de la experiencia de mensajería retro!** 🚀✨