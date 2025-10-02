<template>
  <div class="space-y-6">
    <!-- Header del Empleado -->
    <div class="bg-white rounded-lg shadow-sm border p-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Panel del Empleado</h2>
          <p class="text-gray-600">Bienvenido, {{ employee?.name }}</p>
        </div>
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 rounded-full bg-green-500"></div>
            <span class="text-sm text-gray-600">En línea</span>
          </div>
          <button 
            @click="updateLocation"
            :disabled="updatingLocation"
            class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-300 flex items-center space-x-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span>{{ updatingLocation ? 'Actualizando...' : 'Actualizar Ubicación' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mis Tareas -->
    <div class="bg-white rounded-lg shadow-sm border">
      <div class="p-4 border-b">
        <h3 class="text-lg font-semibold text-gray-900">Mis Tareas</h3>
      </div>
      <div class="divide-y">
        <div 
          v-for="task in myTasks" 
          :key="task._id"
          class="p-4 hover:bg-gray-50"
        >
          <div class="flex items-center justify-between">
            <div>
              <h4 class="font-medium text-gray-900">{{ task.title }}</h4>
              <p class="text-sm text-gray-600 mt-1">{{ task.description || 'Sin descripción' }}</p>
            </div>
            <div class="flex items-center space-x-3">
              <span :class="getTaskStatusClass(task.status)">
                {{ getTaskStatusText(task.status) }}
              </span>
              <span :class="getPriorityClass(task.priority)">
                {{ getPriorityText(task.priority) }}
              </span>
            </div>
          </div>
        </div>
        <div v-if="myTasks.length === 0" class="p-8 text-center text-gray-500">
          No tienes tareas asignadas
        </div>
      </div>
    </div>

    <!-- Mensajes Recibidos -->
    <div class="bg-white rounded-lg shadow-sm border">
      <div class="p-4 border-b flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-900">Mensajes Recibidos</h3>
        <span class="bg-blue-500 text-white rounded-full px-3 py-1 text-sm">
          {{ unreadMessagesCount }} sin leer
        </span>
      </div>
      <div class="divide-y max-h-96 overflow-y-auto">
        <div 
          v-for="message in receivedMessages" 
          :key="message._id"
          :class="['p-4 cursor-pointer transition-colors', message.status === 'read' ? 'bg-white' : 'bg-blue-50']"
          @click="openMessage(message)"
        >
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="flex items-center space-x-2 mb-2">
                <span class="font-medium text-gray-900">Administrador</span>
                <span :class="getPriorityBadgeClass(message.priority)">
                  {{ getPriorityText(message.priority) }}
                </span>
                <span v-if="message.status !== 'read'" class="bg-red-500 text-white rounded-full px-2 py-1 text-xs">
                  NUEVO
                </span>
              </div>
              <p class="text-gray-700">{{ message.content }}</p>
              <p class="text-sm text-gray-500 mt-2">
                {{ formatDate(message.createdAt) }}
              </p>
            </div>
          </div>
        </div>
        <div v-if="receivedMessages.length === 0" class="p-8 text-center text-gray-500">
          No hay mensajes recibidos
        </div>
      </div>
    </div>

    <!-- Responder Mensaje (Modal) -->
    <div v-if="selectedMessage" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div class="p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Responder Mensaje</h3>
          
          <!-- Mensaje Original -->
          <div class="bg-gray-50 p-4 rounded-lg mb-4">
            <p class="text-sm text-gray-600 mb-1">De: Administrador</p>
            <p class="text-gray-800">{{ selectedMessage.content }}</p>
            <p class="text-xs text-gray-500 mt-2">{{ formatDate(selectedMessage.createdAt) }}</p>
          </div>

          <!-- Respuesta -->
          <textarea
            v-model="replyText"
            placeholder="Escribe tu respuesta..."
            class="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-32"
          ></textarea>

          <div class="flex justify-end space-x-3 mt-4">
            <button
              @click="closeMessage"
              class="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancelar
            </button>
            <button
              @click="sendReply"
              :disabled="!replyText.trim()"
              class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-300"
            >
              Enviar Respuesta
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '../stores/appStore'
import type { Message, Task } from '../../../shared/types'

const appStore = useAppStore()
const employee = computed(() => appStore.currentUser || { _id: '1', name: 'Juan Pérez', role: 'employee' })
const updatingLocation = ref(false)
const selectedMessage = ref<Message | null>(null)
const replyText = ref('')

// Computed
const myTasks = computed(() => {
  return appStore.tasks.filter(task => task.assignedTo === employee.value._id)
})

const receivedMessages = computed(() => {
  return appStore.messages
    .filter(msg => msg.to === employee.value._id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
})

const unreadMessagesCount = computed(() => {
  return receivedMessages.value.filter(msg => msg.status !== 'read').length
})

// Methods
const getTaskStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium',
    'in-progress': 'bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium',
    'completed': 'bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium',
    'cancelled': 'bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium'
  }
  return classes[status] || 'bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium'
}

const getTaskStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'pending': 'Pendiente',
    'in-progress': 'En Progreso',
    'completed': 'Completada',
    'cancelled': 'Cancelada'
  }
  return texts[status] || status
}

const getPriorityClass = (priority: string) => {
  const classes: Record<string, string> = {
    'low': 'bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium',
    'medium': 'bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium',
    'high': 'bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium',
    'urgent': 'bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium'
}

const getPriorityBadgeClass = (priority: string) => {
  const classes: Record<string, string> = {
    'normal': 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs',
    'high': 'bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs',
    'urgent': 'bg-red-100 text-red-800 px-2 py-1 rounded text-xs'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs'
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    'low': 'Baja',
    'medium': 'Media',
    'high': 'Alta',
    'urgent': 'Urgente',
    'normal': 'Normal'
  }
  return texts[priority] || priority
}

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleString('es-ES')
}

const updateLocation = async () => {
  updatingLocation.value = true
  try {
    // Simular obtención de ubicación
    const mockLocation = {
      lat: 40.4168 + (Math.random() - 0.5) * 0.01,
      lng: -3.7038 + (Math.random() - 0.5) * 0.01,
      accuracy: 50
    }
    const mockAddress = 'Madrid, España'
    
    await appStore.updateLocation(mockLocation, mockAddress)
    alert('Ubicación actualizada correctamente')
  } catch (error) {
    console.error('Error actualizando ubicación:', error)
    alert('Error al actualizar la ubicación')
  } finally {
    updatingLocation.value = false
  }
}

const openMessage = (message: Message) => {
  selectedMessage.value = message
  // Marcar como leído - CORREGIDO con verificación segura
  if (message.status !== 'read') {
    const messageIndex = appStore.messages.findIndex(m => m._id === message._id)
    if (messageIndex !== -1) {
      // ✅ Verificación segura del elemento del array
      const foundMessage = appStore.messages[messageIndex]
      if (foundMessage) {
        foundMessage.status = 'read'
      }
    }
  }
}

const closeMessage = () => {
  selectedMessage.value = null
  replyText.value = ''
}

// En EmployeeView.vue - CORREGIR sendReply:

const sendReply = async () => {
  if (!selectedMessage.value || !replyText.value.trim()) return

  try {
    console.log('Enviando respuesta desde empleado...')
    
    // ✅ OPCIÓN 1: Usar el store correctamente (recomendado)
    const result = await appStore.sendMessage('admin', replyText.value, 'normal');
    
    if (result) {
      alert('✅ Respuesta enviada al administrador')
      console.log('Respuesta enviada exitosamente:', result)
      closeMessage()
    } else {
      throw new Error('No se pudo enviar el mensaje')
    }
    
  } catch (error) {
    console.error('❌ Error enviando respuesta:', error)
    alert('Error al enviar la respuesta: ' + (error as Error).message)
  }
}

const setupWebSocket = () => {
  if (appStore.socket) {
    appStore.socket.emit('join-user', employee.value._id);
    
    // Escuchar nuevos mensajes del admin
    appStore.socket.on('new-message', (message: Message) => {
      console.log('📨 Empleado recibió mensaje:', message)
      
      if (message.to === employee.value._id) {
        // Agregar al store si no existe
        const exists = appStore.messages.some(msg => msg._id === message._id);
        if (!exists) {
          appStore.messages.push(message);
        }
        
        // Mostrar notificación
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Nuevo mensaje del administrador', {
            body: message.content
          });
        }
      }
    });
  }
};

onMounted(() => {
  appStore.loadTasks()
  appStore.loadUsers()
  setupWebSocket()
})

onUnmounted(() => {
  // Limpiar listeners de WebSocket si es necesario
})
</script>