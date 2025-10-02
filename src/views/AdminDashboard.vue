<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold">Panel de Control</h2>
    
    <!-- Estadísticas simples -->
    <div class="grid grid-cols-3 gap-4">
      <div class="bg-white p-4 rounded shadow">
        <div class="text-xl font-bold text-blue-600">{{ appStore.onlineEmployees.length }}</div>
        <div class="text-gray-600">En línea</div>
      </div>
      <div class="bg-white p-4 rounded shadow">
        <div class="text-xl font-bold text-gray-600">{{ appStore.employees.length }}</div>
        <div class="text-gray-600">Total</div>
      </div>
      <div class="bg-white p-4 rounded shadow">
        <div class="text-xl font-bold text-green-600">{{ appStore.tasks.length }}</div>
        <div class="text-gray-600">Tareas</div>
      </div>
    </div>

    <!-- Lista de personal -->
    <div class="bg-white rounded shadow">
      <div class="p-4 border-b">
        <h3 class="text-lg font-semibold">Personal</h3>
      </div>
      <div class="divide-y">
        <div 
          v-for="employee in appStore.employees" 
          :key="employee._id"
          class="p-4 flex items-center justify-between"
        >
          <div class="flex items-center space-x-3">
            <div 
              class="w-3 h-3 rounded-full"
              :class="employee.isOnline ? 'bg-green-500' : 'bg-gray-400'"
            ></div>
            <span>{{ employee.name }}</span>
          </div>
          <span class="text-sm text-gray-500">
            {{ employee.isOnline ? 'En línea' : 'Offline' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Envío rápido de mensajes -->
    <div class="bg-white rounded shadow">
      <div class="p-4 border-b">
        <h3 class="text-lg font-semibold">Enviar Mensaje</h3>
      </div>
      <div class="p-4 space-y-4">
        <select v-model="selectedEmployee" class="w-full p-2 border rounded">
          <option value="">Seleccionar personal</option>
          <option 
            v-for="emp in appStore.employees" 
            :key="emp._id" 
            :value="emp._id"
          >
            {{ emp.name }}
          </option>
        </select>
        
        <textarea
          v-model="messageText"
          placeholder="Escribe tu mensaje..."
          class="w-full p-2 border rounded h-20"
        ></textarea>
        
        <div class="flex space-x-2">
          <button
            @click="sendMessage('normal')"
            :disabled="!selectedEmployee || !messageText"
            class="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
          >
            Normal
          </button>
          <button
            @click="sendMessage('urgent')"
            :disabled="!selectedEmployee || !messageText"
            class="bg-red-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
          >
            Urgente
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '../stores/appStore'
import type { User } from '../../../shared/types'

const appStore = useAppStore()
const selectedEmployee = ref<string>('')
const messageText = ref<string>('')

const sendMessage = async (priority: 'normal' | 'urgent') => {
  if (!selectedEmployee.value || !messageText.value.trim()) return
  
  try {
    console.log('📤 Admin enviando mensaje a:', selectedEmployee.value)
    
    const result = await appStore.sendMessage(selectedEmployee.value, messageText.value, priority)
    
    if (result) {
      // ✅ AGREGAR MANUALMENTE al store para persistencia inmediata
      // Esto asegura que el mensaje aparezca en MessagesView.vue
      const adminMessage = {
        _id: `admin-${Date.now()}`,
        from: 'admin',
        to: selectedEmployee.value,
        content: messageText.value,
        priority,
        status: 'sent',
        createdAt: new Date()
      }
      
      // ✅ Verificar que no existe antes de agregar
      const exists = appStore.messages.some(msg => 
        msg._id === adminMessage._id || 
        (msg.from === 'admin' && 
         msg.to === selectedEmployee.value && 
         msg.content === messageText.value &&
         Date.now() - new Date(msg.createdAt).getTime() < 1000)
      );
      
      if (!exists) {
        appStore.messages.unshift(adminMessage);
        console.log('✅ Mensaje del admin agregado al store:', adminMessage._id);
      }
      
      messageText.value = ''
      selectedEmployee.value = ''
      alert('✅ Mensaje enviado correctamente!')
      console.log('✅ Mensaje enviado exitosamente:', result)
    } else {
      throw new Error('No se pudo enviar el mensaje')
    }
  } catch (error) {
    console.error('❌ Error enviando mensaje:', error)
    alert('Error enviando mensaje: ' + (error as Error).message)
  }
}

// Inicialización del socket para admin
onMounted(() => {
  console.log('🛡️ Inicializando Panel de Administración...')
  
  // Cargar datos iniciales
  appStore.loadUsers()
  appStore.loadTasks()
  appStore.initializeSocket()
  
  // Unirse como admin en WebSocket
  if (appStore.socket) {
    appStore.socket.emit('join-admin')
    console.log('🛡️ Admin unido a admin-room')
    
    // Escuchar mensajes entrantes de empleados
    appStore.socket.on('new-message', (message) => {
      console.log('📨 Admin recibió mensaje de empleado:', message)
      
      // Mostrar notificación si el mensaje es para admin
      if (message.to === 'admin') {
        showNotification('Nuevo mensaje del empleado', message.content)
      }
    })
    
    // Escuchar confirmación de mensajes enviados
    appStore.socket.on('message-sent', (message) => {
      console.log('📤 Confirmación de mensaje enviado:', message)
    })
  }
})

onUnmounted(() => {
  if (appStore.socket) {
    appStore.socket.off('new-message')
    appStore.socket.off('message-sent')
    console.log('🧹 Listeners de admin limpiados')
  }
})

const showNotification = (title: string, body: string) => {
  if ('Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body })
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(title, { body })
        }
      })
    }
  }
  
  // Fallback: alerta simple
  alert(`📨 ${title}: ${body}`)
}
</script>