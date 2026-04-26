const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Configurar directorios
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const CHATS_DIR = path.join(__dirname, 'chats');
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}
if (!fs.existsSync(CHATS_DIR)) {
    fs.mkdirSync(CHATS_DIR);
}
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Servir archivos estáticos
app.use(express.static(__dirname));
app.use('/uploads', express.static(UPLOADS_DIR));

// Rutas especiales
app.get('/android-setup', (req, res) => {
    res.sendFile(path.join(__dirname, 'android-setup.html'));
});

app.get('/test-connection', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-connection.html'));
});

// Ruta para información de red
app.get('/network-info', (req, res) => {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    let localIp = 'localhost';
    
    for (const name of Object.keys(interfaces)) {
        for (const interface of interfaces[name]) {
            if (interface.family === 'IPv4' && !interface.internal && interface.address.startsWith('192.168.')) {
                localIp = interface.address;
                break;
            }
        }
    }
    
    res.json({
        localIp: localIp,
        port: PORT,
        serverUrl: `http://${localIp}:${PORT}`,
        androidUrl: `http://${localIp}:${PORT}/android-setup`,
        websocketUrl: `ws://${localIp}:${PORT}`
    });
});

// Ruta para obtener historial de conversaciones
app.get('/chat-history/:userId1/:userId2', (req, res) => {
    const { userId1, userId2 } = req.params;
    const chatId = getChatId(userId1, userId2);
    const chatFile = path.join(CHATS_DIR, `${chatId}.json`);
    
    if (fs.existsSync(chatFile)) {
        try {
            const messages = JSON.parse(fs.readFileSync(chatFile, 'utf8'));
            res.json({ success: true, messages });
        } catch (error) {
            res.json({ success: false, messages: [] });
        }
    } else {
        res.json({ success: true, messages: [] });
    }
});

// Archivo para persistencia de usuarios
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Función para cargar usuarios desde archivo
function loadUsers() {
    if (fs.existsSync(USERS_FILE)) {
        try {
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            const usersArray = JSON.parse(data);
            return new Map(usersArray.map(u => [u.id, u]));
        } catch (error) {
            console.error('Error cargando usuarios:', error);
        }
    }
    return new Map();
}

// Función para guardar usuarios en archivo
function saveUsers() {
    try {
        const usersArray = Array.from(users.values());
        fs.writeFileSync(USERS_FILE, JSON.stringify(usersArray, null, 2), 'utf8');
    } catch (error) {
        console.error('Error guardando usuarios:', error);
    }
}

// Cargar usuarios guardados
const users = loadUsers();

// Mapa de conexiones activas (userId -> ws)
const activeConnections = new Map();

// Función para obtener ID de chat entre dos usuarios
function getChatId(userId1, userId2) {
    const sortedIds = [userId1, userId2].sort();
    return `${sortedIds[0]}_${sortedIds[1]}`;
}

// Función para guardar mensaje en archivo
function saveMessageToHistory(message) {
    if (message.type === 'private_message') {
        const chatId = getChatId(message.senderId, message.receiverId);
        const chatFile = path.join(CHATS_DIR, `${chatId}.json`);
        
        let messages = [];
        if (fs.existsSync(chatFile)) {
            try {
                messages = JSON.parse(fs.readFileSync(chatFile, 'utf8'));
            } catch (error) {
                console.error('Error leyendo historial:', error);
            }
        }
        
        messages.push(message);
        
        // Mantener solo los últimos 1000 mensajes por conversación
        if (messages.length > 1000) {
            messages = messages.slice(-1000);
        }
        
        fs.writeFileSync(chatFile, JSON.stringify(messages, null, 2), 'utf8');
    }
}

// Función para enviar mensaje a todos excepto el remitente
function broadcast(message, senderId) {
    activeConnections.forEach((ws, userId) => {
        if (userId !== senderId && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    });
}

// Función para enviar mensaje a un usuario específico
function sendToUser(targetUserId, message) {
    const ws = activeConnections.get(targetUserId);
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
    } else {
        console.log(`No se pudo enviar mensaje a usuario offline: ${targetUserId}`);
    }
}

// Función para obtener TODOS los usuarios (conectados y desconectados)
function getAllUsers() {
    return Array.from(users.values())
        .map(user => ({
            id: user.id,
            username: user.username,
            status: user.status || 'offline',
            avatar: user.avatar,
            joinedAt: user.joinedAt,
            lastSeen: user.lastSeen
        }))
        .sort((a, b) => a.username.localeCompare(b.username));
}

// Función para obtener solo usuarios conectados
function getConnectedUsers() {
    return getAllUsers().filter(user => user.status === 'online' || user.status === 'away' || user.status === 'busy');
}

wss.on('connection', (ws) => {
    let userId = null;
    
    // Enviar lista completa de usuarios (todos los dispositivos) al conectar
    function sendAllUsersList() {
        ws.send(JSON.stringify({
            type: 'users_list',
            users: getAllUsers()
        }));
    }
    
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            
            switch (message.type) {
                case 'join':
                    // Usar ID existente si se proporciona, o crear nuevo
                    userId = message.userId || uuidv4();
                    const username = message.username || `Usuario${Math.floor(Math.random() * 1000)}`;
                    const avatar = message.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${username}`;
                    
                    // Si el usuario ya existía, actualizar conexión
                    let user;
                    if (users.has(userId)) {
                        user = users.get(userId);
                        user.status = 'online';
                        user.lastSeen = new Date().toISOString();
                        console.log(`Usuario reconectado: ${username} (${userId})`);
                    } else {
                        user = {
                            id: userId,
                            username,
                            avatar,
                            status: 'online',
                            joinedAt: new Date().toISOString(),
                            lastSeen: new Date().toISOString()
                        };
                        users.set(userId, user);
                        console.log(`Nuevo usuario conectado: ${username} (${userId})`);
                    }
                    
                    // Guardar conexión activa
                    activeConnections.set(userId, ws);
                    
                    // Guardar usuarios en archivo
                    saveUsers(users);

                    // Enviar confirmación al usuario
                    ws.send(JSON.stringify({
                        type: 'joined',
                        userId,
                        username,
                        avatar
                    }));

                    // Notificar a todos los usuarios sobre el nuevo usuario
                    broadcast({
                        type: 'user_joined',
                        user: {
                            id: userId,
                            username,
                            avatar,
                            status: 'online',
                            joinedAt: new Date().toISOString()
                        }
                    }, userId);
                    
                    // Enviar lista completa a todos los usuarios conectados
                    activeConnections.forEach((clientWs, clientId) => {
                        if (clientWs.readyState === WebSocket.OPEN) {
                            clientWs.send(JSON.stringify({
                                type: 'users_list',
                                users: getAllUsers()
                            }));
                        }
                    });

                    break;

                case 'global_message':
                    // Mensaje global
                    const sender = users.get(userId);
                    if (!sender) return;
                    
                    const globalMsg = {
                        type: 'global_message',
                        id: uuidv4(),
                        sender: sender.username,
                        senderId: userId,
                        avatar: sender.avatar,
                        content: message.content,
                        timestamp: new Date().toISOString(),
                        messageType: 'text'
                    };
                    
                    // Enviar a todos los usuarios incluyendo el remitente
                    wss.clients.forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(JSON.stringify(globalMsg));
                        }
                    });
                    break;

                case 'private_message':
                    // Mensaje privado
                    const senderPrivate = users.get(userId);
                    if (!senderPrivate) return;
                    
                    const privateMsg = {
                        type: 'private_message',
                        id: uuidv4(),
                        sender: senderPrivate.username,
                        senderId: userId,
                        avatar: senderPrivate.avatar,
                        receiver: message.receiver,
                        receiverId: message.receiverId,
                        content: message.content,
                        timestamp: new Date().toISOString(),
                        messageType: 'text'
                    };
                    
                    // Guardar en historial
                    saveMessageToHistory(privateMsg);
                    
                    // Enviar al remitente y al destinatario
                    ws.send(JSON.stringify(privateMsg));
                    sendToUser(message.receiverId, privateMsg);
                    break;

                case 'file_upload':
                    // Manejar carga de archivos
                    const fileData = message.file;
                    const fileName = `${uuidv4()}_${message.fileName}`;
                    const filePath = path.join(UPLOADS_DIR, fileName);
                    
                    fs.writeFile(filePath, Buffer.from(fileData, 'base64'), (err) => {
                        if (err) {
                            ws.send(JSON.stringify({
                                type: 'error',
                                message: 'Error al guardar el archivo'
                            }));
                            return;
                        }

                        const senderFile = users.get(userId);
                        if (!senderFile) return;

                        const fileMessage = {
                            type: message.isPrivate ? 'private_message' : 'global_message',
                            id: uuidv4(),
                            sender: senderFile.username,
                            senderId: userId,
                            avatar: senderFile.avatar,
                            receiver: message.receiver,
                            receiverId: message.receiverId,
                            content: message.fileName,
                            fileUrl: `/uploads/${fileName}`,
                            fileSize: message.fileSize,
                            fileType: message.fileType,
                            timestamp: new Date().toISOString(),
                            messageType: 'file'
                        };

                        if (message.isPrivate) {
                            // Guardar en historial
                            saveMessageToHistory(fileMessage);
                            ws.send(JSON.stringify(fileMessage));
                            sendToUser(message.receiverId, fileMessage);
                        } else {
                            wss.clients.forEach(client => {
                                if (client.readyState === WebSocket.OPEN) {
                                    client.send(JSON.stringify(fileMessage));
                                }
                            });
                        }
                    });
                    break;

                case 'status_change':
                    // Cambio de estado del usuario
                    const statusUser = users.get(userId);
                    if (statusUser) {
                        statusUser.status = message.status;
                        saveUsers();
                        broadcast({
                            type: 'user_status_changed',
                            userId,
                            status: message.status
                        }, userId);
                    }
                    break;

                case 'typing':
                    // Usuario escribiendo
                    broadcast({
                        type: 'typing',
                        userId,
                        username: users.get(userId)?.username,
                        isTyping: message.isTyping,
                        targetUserId: message.targetUserId
                    }, userId);
                    break;

                case 'get_users':
                    // Solicitar lista de usuarios
                    console.log('📡 Cliente solicitó la lista de usuarios');
                    ws.send(JSON.stringify({
                        type: 'users_list',
                        users: getAllUsers()
                    }));
                    break;
                    
                case 'get_history':
                    // Solicitar historial de conversación
                    const chatId = getChatId(userId, message.targetUserId);
                    const chatFile = path.join(CHATS_DIR, `${chatId}.json`);
                    
                    let historyMessages = [];
                    if (fs.existsSync(chatFile)) {
                        try {
                            historyMessages = JSON.parse(fs.readFileSync(chatFile, 'utf8'));
                        } catch (error) {
                            console.error('Error leyendo historial:', error);
                        }
                    }
                    
                    ws.send(JSON.stringify({
                        type: 'chat_history',
                        targetUserId: message.targetUserId,
                        messages: historyMessages
                    }));
                    break;
            }
        } catch (error) {
            console.error('Error procesando mensaje:', error);
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Error procesando el mensaje'
            }));
        }
    });

    ws.on('close', () => {
        if (userId) {
            console.log(`Usuario desconectado: ${userId}`);
            
            // Eliminar de conexiones activas
            activeConnections.delete(userId);
            
            // Actualizar estado a offline
            const offlineUser = users.get(userId);
            if (offlineUser) {
                offlineUser.status = 'offline';
                offlineUser.lastSeen = new Date().toISOString();
                saveUsers();
                
                broadcast({
                    type: 'user_status_changed',
                    userId,
                    status: 'offline',
                    username: offlineUser.username
                }, userId);
                
                // Enviar lista actualizada a todos los usuarios conectados
                activeConnections.forEach((clientWs, clientId) => {
                    if (clientWs.readyState === WebSocket.OPEN) {
                        clientWs.send(JSON.stringify({
                            type: 'users_list',
                            users: getAllUsers()
                        }));
                    }
                });
                
                console.log(`Usuario marcado como offline: ${offlineUser.username} (${userId})`);
            }
        }
    });

    ws.on('error', (error) => {
        console.error('Error en WebSocket:', error);
    });
});

// Limpiar archivos temporales cada hora
setInterval(() => {
    fs.readdir(UPLOADS_DIR, (err, files) => {
        if (err) return;
        
        const now = Date.now();
        const maxAge = 24 * 60 * 60 * 1000; // 24 horas
        
        files.forEach(file => {
            const filePath = path.join(UPLOADS_DIR, file);
            fs.stat(filePath, (err, stats) => {
                if (err) return;
                
                if (now - stats.mtime.getTime() > maxAge) {
                    fs.unlink(filePath, err => {
                        if (err) console.error('Error eliminando archivo antiguo:', err);
                    });
                }
            });
        });
    });
}, 60 * 60 * 1000);

// Configuración de red
const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
    console.log(`🕹️  Servidor Retro Messenger ejecutándose en:`);
    console.log(`   📡 Local: http://localhost:${PORT}`);
    console.log(`   🌐 Red:   http://${getLocalIp()}:${PORT}`);
    console.log('');
    console.log('✨ Características habilitadas:');
    console.log('   💬 Mensajes privados con historial');
    console.log('   📱 Persistencia de sesión');
    console.log('   👥 Todos los usuarios visibles en la lista');
});

function getLocalIp() {
    const interfaces = require('os').networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const interface of interfaces[name]) {
            if (interface.family === 'IPv4' && !interface.internal) {
                return interface.address;
            }
        }
    }
    return 'localhost';
}