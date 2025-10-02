import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { io, type Socket } from 'socket.io-client'
import type { User, Task, Message } from '../../../shared/types'

export const useAppStore = defineStore('app', () => {
  // State
  const currentUser = ref<User | null>(null)
  const users = ref<User[]>([])
  const tasks = ref<Task[]>([])
  const messages = ref<Message[]>([])
  const socket = ref<Socket | null>(null)

  // Getters
  const employees = computed(() => 
    users.value.filter(user => user.role === 'employee')
  )
  
  const onlineEmployees = computed(() => 
    employees.value.filter(emp => emp.isOnline)
  )

  // Actions
  const initializeSocket = () => {
    socket.value = io()
    
    socket.value.on('connect', () => {
      console.log('Conectado al servidor WebSocket')
    })

    socket.value.on('new-message', (message: Message) => {
      console.log('📨 Store: Nuevo mensaje recibido');
      
      // ✅ VERIFICAR que no existe antes de agregar
      const exists = messages.value.some(msg => msg._id === message._id);
      if (!exists) {
        messages.value.unshift(message);
        console.log('✅ Store: Mensaje agregado (no duplicado):', message._id);
      } else {
        console.log('⚠️ Store: Mensaje duplicado ignorado:', message._id);
      }
      
      // Mostrar notificación si el mensaje es para admin
      if (message.to === 'admin') {
        showLocalNotification('Nuevo mensaje del empleado', message.content);
      }
    });
    socket.value.emit('join-admin')
  }

  const loadUsers = async () => {
    try {
      const response = await fetch('/api/users')
      if (response.ok) {
        users.value = await response.json()
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error)
      users.value = [
        { _id: '1', name: 'Juan Pérez', role: 'employee', isOnline: true },
        { _id: '2', name: 'María García', role: 'employee', isOnline: false },
        { _id: '3', name: 'Carlos López', role: 'employee', isOnline: true },
        { _id: 'admin', name: 'Admin', role: 'admin', isOnline: true }
      ]
        
      // ✅ MÁS MENSAJES DE PRUEBA - INCLUYENDO DEL ADMIN
      messages.value = [
        // Mensajes del ADMIN a diferentes empleados
        {
          _id: 'msg-admin-1',
          from: 'admin',
          to: '1',
          content: 'Buenos días Juan, ¿cómo va el avance de la revisión del sitio A?',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 7200000) // 2 horas atrás
        },
        {
          _id: 'msg-admin-2', 
          from: 'admin',
          to: '2',
          content: 'María, necesito el reporte de documentación para hoy',
          priority: 'high',
          status: 'sent',
          createdAt: new Date(Date.now() - 3600000) // 1 hora atrás
        },
        {
          _id: 'msg-admin-3',
          from: 'admin', 
          to: '3',
          content: 'Carlos, el equipo B requiere mantenimiento urgente',
          priority: 'urgent',
          status: 'read',
          createdAt: new Date(Date.now() - 1800000) // 30 min atrás
        },
        
        // Respuestas de los empleados
        {
          _id: 'msg-emp-1',
          from: '1',
          to: 'admin',
          content: 'Buenos días, ya estoy revisando el sitio A. Todo parece en orden por ahora.',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 5400000)
        },
        {
          _id: 'msg-emp-2',
          from: '3', 
          to: 'admin',
          content: 'Entendido, voy a revisar el equipo B inmediatamente',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 1500000)
        }
      ]
    }
  }

  const loadTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        tasks.value = await response.json()
      }
    } catch (error) {
      console.error('Error cargando tareas:', error)
      tasks.value = [
        { 
          _id: '1', 
          title: 'Revisión de sitio A', 
          description: 'Realizar inspección completa del sitio de construcción A',
          assignedTo: '1', 
          status: 'pending',
          priority: 'high',
          createdAt: new Date()
        },
        { 
          _id: '2', 
          title: 'Entrega de documentos', 
          description: 'Entregar documentación en oficina central',
          assignedTo: '2', 
          status: 'completed',
          priority: 'medium',
          createdAt: new Date()
        },
        { 
          _id: '3', 
          title: 'Mantenimiento equipo B', 
          description: 'Realizar mantenimiento preventivo al equipo B',
          assignedTo: '3', 
          status: 'in-progress',
          priority: 'urgent',
          createdAt: new Date()
        }
      ] as Task[] // ✅ Type assertion
    }
  }

// En stores/appStore.ts - MODIFICAR la función sendMessage:

const sendMessage = async (to: string, content: string, priority: 'normal' | 'high' | 'urgent'): Promise<Message> => {
  try {
    const from = currentUser.value?.role === 'admin' ? 'admin' : currentUser.value?._id || '1';
    
    console.log('📤 FRONTEND: Enviando mensaje via API...');
    console.log('   From:', from, 'To:', to, 'Content:', content);
    
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to,
        content,
        priority,
        status: 'sent'
      })
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const newMessage = await response.json() as Message;
    
    console.log('✅ FRONTEND: Mensaje enviado via API, respuesta recibida:', newMessage._id);
    
    // ⚠️ IMPORTANTE: NO agregar al store aquí - lo hará el WebSocket
    // El backend ya emitió el mensaje por WebSocket y el listener lo agregará
    console.log('   ❌ NO agregando al store manualmente - lo hará WebSocket');
    
    return newMessage;
  } catch (error) {
    console.error('❌ FRONTEND: Error enviando mensaje:', error);
    
    // Solo en caso de error, usar fallback
    const from = currentUser.value?.role === 'admin' ? 'admin' : currentUser.value?._id || '1';
    const fallbackMessage: Message = {
      _id: `${from === 'admin' ? 'admin-fallback-' : 'emp-fallback-'}${Date.now()}`,
      from,
      to,
      content,
      priority,
      status: 'sent',
      createdAt: new Date()
    };
    
    console.log('🔄 FRONTEND: Usando fallback, agregando al store:', fallbackMessage._id);
    messages.value.unshift(fallbackMessage);
    
    // En fallback, sí emitir por WebSocket
    if (socket.value) {
      socket.value.emit('send-message', fallbackMessage);
    }
    
    return fallbackMessage;
  }
};

  const updateLocation = async (location: { lat: number; lng: number; accuracy: number }, address: string) => {
    if (!currentUser.value) return

    try {
      const response = await fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.value._id,
          location,
          address
        })
      })

      if (response.ok) {
        const locationData = await response.json()
        socket.value?.emit('location-update', locationData)
      }
    } catch (error) {
      console.error('Error actualizando ubicación:', error)
    }
  }

  const showLocalNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body })
    }
  }

  return {
    // State
    currentUser,
    users,
    tasks,
    messages,
    socket,
    
    // Getters
    employees,
    onlineEmployees,
    
    // Actions
    initializeSocket,
    loadUsers,
    loadTasks,
    sendMessage,
    updateLocation
  }
})