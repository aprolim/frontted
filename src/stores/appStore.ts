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

    // Escuchar mensajes del empleado (para admin)
    socket.value.on('new-message', (message: Message) => {
      messages.value.unshift(message)
      
      // Mostrar notificación si el mensaje es para admin
      if (message.to === 'admin') {
        showLocalNotification('Nuevo mensaje del empleado', message.content)
      }
    })

    // Unirse como admin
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
        { _id: '3', name: 'Admin', role: 'admin', isOnline: true }
      ]
      
      // ✅ MENSANES DE PRUEBA COMPLETOS - ADMIN Y EMPLEADO
      // En la sección de mensajes de prueba, agregar más mensajes del empleado
      messages.value = [
        // Mensajes del ADMIN al EMPLEADO
        {
          _id: 'msg1',
          from: 'admin',
          to: '1',
          content: 'Buenos días Juan, ¿cómo va el avance de la revisión del sitio A?',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 7200000)
        },
        {
          _id: 'msg2', 
          from: 'admin',
          to: '1',
          content: 'URGENTE: Hay un cliente esperando en el sitio C, por favor ve inmediatamente',
          priority: 'urgent',
          status: 'read',
          createdAt: new Date(Date.now() - 3600000)
        },
        
        // ✅ MÁS MENSAJES DEL EMPLEADO AL ADMIN
        {
          _id: 'msg3',
          from: '1',
          to: 'admin',
          content: 'Buenos días, ya estoy revisando el sitio A. Todo parece en orden por ahora.',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 5400000)
        },
        {
          _id: 'msg4',
          from: '1', 
          to: 'admin',
          content: 'Recibido, voy para el sitio C inmediatamente. Estaré allí en 10 minutos.',
          priority: 'normal',
          status: 'read',
          createdAt: new Date(Date.now() - 3000000)
        },
        {
          _id: 'msg5',
          from: '1',
          to: 'admin', 
          content: 'Sí, recibí el documento. Lo estoy revisando ahora.',
          priority: 'normal',
          status: 'sent', // ✅ Este debería mostrarse como "Nuevo"
          createdAt: new Date(Date.now() - 900000)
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

// En stores/appStore.ts, modificar la acción sendMessage:

// En stores/appStore.ts - MEJORAR sendMessage:

  const sendMessage = async (to: string, content: string, priority: 'normal' | 'high' | 'urgent'): Promise<Message> => {
    try {
      // Determinar el remitente basado en el contexto
      const from = currentUser.value?.role === 'admin' ? 'admin' : currentUser.value?._id || '1';
      
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from, // ✅ Usar el remitente correcto
          to,
          content,
          priority,
          status: 'sent'
        })
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const newMessage = await response.json() as Message;
      
      // ✅ AGREGAR AL STORE LOCAL inmediatamente
      if (!messages.value.some(msg => msg._id === newMessage._id)) {
        messages.value.unshift(newMessage);
        console.log('✅ Mensaje agregado al store:', newMessage)
      }
      
      return newMessage;
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      
      // Crear mensaje local como fallback
      const from = currentUser.value?.role === 'admin' ? 'admin' : currentUser.value?._id || '1';
      const fallbackMessage: Message = {
        _id: `${from === 'admin' ? '' : 'emp-'}${Date.now()}`,
        from,
        to,
        content,
        priority,
        status: 'sent',
        createdAt: new Date()
      };
      
      // ✅ AGREGAR AL STORE
      messages.value.unshift(fallbackMessage);
      console.log('✅ Mensaje de fallback agregado:', fallbackMessage)
      
      // ✅ EMITIR por WebSocket si está disponible
      if (socket.value) {
        socket.value.emit('send-message', fallbackMessage);
        console.log('✅ Mensaje emitido por WebSocket (fallback)')
      }
      
      // ✅ IMPORTANTE: Seguir devolviendo el mensaje pero también podríamos rechazar
      // Depende de si quieres que se considere éxito o error
      return fallbackMessage;
      
      // O si prefieres que falle completamente:
      // throw new Error('No se pudo enviar el mensaje: ' + (error as Error).message)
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