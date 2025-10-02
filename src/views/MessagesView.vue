<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold text-gray-900">Mensajes del Personal</h2>
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Lista de Empleados -->
      <div class="lg:col-span-1 bg-white rounded-lg shadow-sm border">
        <div class="p-4 border-b">
          <h3 class="text-lg font-semibold text-gray-900">Personal</h3>
        </div>
        <div class="divide-y max-h-96 overflow-y-auto">
          <div 
            v-for="employee in appStore.employees" 
            :key="employee._id"
            @click="selectConversation(employee)"
            :class="['p-4 cursor-pointer hover:bg-gray-50 transition-colors', 
                     selectedUser?._id === employee._id ? 'bg-blue-50 border-r-4 border-blue-500' : '']"
          >
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <span class="text-white font-medium text-sm">
                  {{ employee.name.charAt(0) }}
                </span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex justify-between items-start">
                  <p class="font-medium text-gray-900 truncate">{{ employee.name }}</p>
                  <span class="text-xs text-gray-500">
                    {{ employee.isOnline ? 'En línea' : 'Offline' }}
                  </span>
                </div>
                <p class="text-sm text-gray-600 truncate mt-1">
                  {{ getLastMessagePreview(employee._id) }}
                </p>
                <!-- Badge para mensajes no leídos -->
                <div v-if="getUnreadCount(employee._id) > 0" class="mt-1">
                  <span class="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {{ getUnreadCount(employee._id) }} sin leer
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Área de Mensajes -->
      <div class="lg:col-span-2 bg-white rounded-lg shadow-sm border flex flex-col">
        <div v-if="selectedUser" class="flex-1 flex flex-col">
          <!-- Header de la conversación -->
          <div class="p-4 border-b flex items-center justify-between bg-gray-50">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span class="text-white font-medium text-xs">
                  {{ selectedUser.name.charAt(0) }}
                </span>
              </div>
              <div>
                <h4 class="font-semibold text-gray-900">{{ selectedUser.name }}</h4>
                <p class="text-sm text-gray-500">
                  {{ selectedUser.isOnline ? 'En línea' : 'Desconectado' }}
                </p>
              </div>
            </div>
            <div v-if="getUnreadCount(selectedUser._id) > 0" class="bg-red-500 text-white px-3 py-1 rounded-full text-sm">
              {{ getUnreadCount(selectedUser._id) }} sin leer
            </div>
          </div>

          <!-- Mensajes -->
          <div class="flex-1 p-4 space-y-4 overflow-y-auto max-h-96 bg-gray-50" ref="messagesContainer">
            <div 
              v-for="message in conversationMessages" 
              :key="message._id"
              :class="['flex', message.from === 'admin' ? 'justify-start' : 'justify-end']"
            >
              <div 
                :class="['max-w-xs lg:max-w-md px-4 py-3 rounded-lg shadow-sm', 
                         message.from === 'admin' ? 'bg-white border border-gray-200 text-gray-800' : 'bg-blue-500 text-white']"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium">
                    {{ message.from === 'admin' ? 'Tú' : selectedUser.name }}
                  </span>
                  <span 
                    v-if="message.priority !== 'normal'" 
                    :class="['text-xs px-2 py-1 rounded', 
                             message.from === 'admin' 
                               ? 'bg-yellow-100 text-yellow-800' 
                               : 'bg-yellow-200 text-yellow-900']"
                  >
                    {{ message.priority === 'high' ? 'Alta' : 'Urgente' }}
                  </span>
                </div>
                
                <p class="text-sm whitespace-pre-wrap">{{ message.content }}</p>
                
                <div class="flex justify-between items-center mt-2 pt-2 border-t" 
                     :class="message.from === 'admin' ? 'border-gray-200' : 'border-blue-400'">
                  <p :class="['text-xs', message.from === 'admin' ? 'text-gray-500' : 'text-blue-100']">
                    {{ formatTime(message.createdAt) }}
                  </p>
                  
                  <div class="flex items-center space-x-1">
                    <div v-if="message.from === 'admin'">
                      <span v-if="message.status === 'read'" class="text-xs text-green-500">✓✓ Leído</span>
                      <span v-else-if="message.status === 'delivered'" class="text-xs text-gray-500">✓✓ Entregado</span>
                      <span v-else class="text-xs text-gray-400">✓ Enviado</span>
                    </div>
                    
                    <div v-else>
                      <span v-if="message.status !== 'read'" class="text-xs text-red-300 animate-pulse">● Nuevo</span>
                      <span v-else class="text-xs text-green-300">✓✓ Leído</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-if="conversationMessages.length === 0" class="text-center py-8 text-gray-500">
              <svg class="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
              <p>No hay mensajes en esta conversación</p>
              <p class="text-sm mt-1">Envía el primer mensaje para comenzar</p>
            </div>
          </div>

          <!-- Input para enviar mensaje -->
          <div class="p-4 border-t bg-white">
            <div class="flex space-x-3">
              <input
                v-model="newMessage"
                @keypress.enter="sendMessage"
                placeholder="Escribe tu mensaje..."
                class="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                @click="sendMessage"
                :disabled="!newMessage.trim()"
                class="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>

        <div v-else class="flex-1 flex items-center justify-center p-8 bg-gray-50">
          <div class="text-center">
            <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
            <h3 class="text-lg font-medium text-gray-900 mb-2">Selecciona un empleado</h3>
            <p class="text-gray-500">Elige un empleado de la lista para ver y enviar mensajes</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch, onUnmounted } from 'vue'
import { useAppStore } from '../stores/appStore'
import type { User, Message } from '../../../shared/types'

const appStore = useAppStore()
const selectedUser = ref<User | null>(null)
const newMessage = ref('')
const messagesContainer = ref<HTMLElement>()

// En MessagesView.vue - MODIFICAR la computed property conversationMessages:
watch(appStore.messages, (newMessages) => {
  console.log('🔄 Store de mensajes actualizado. Total:', newMessages.length);
  newMessages.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.from} → ${msg.to}: "${msg.content}"`);
  });
}, { deep: true, immediate: true });

const conversationMessages = computed(() => {
  if (!selectedUser.value) {
    console.log('❌ No hay usuario seleccionado')
    return []
  }
  
  console.log('🔄 Filtrando mensajes para usuario:', selectedUser.value.name, 'ID:', selectedUser.value._id)
  
  const messages = appStore.messages.filter(msg => {
    const isAdminToUser = msg.from === 'admin' && msg.to === selectedUser.value?._id;
    const isUserToAdmin = msg.from === selectedUser.value?._id && msg.to === 'admin';
    
    console.log(`   Mensaje: ${msg.from} → ${msg.to} | Aplicable: ${isAdminToUser || isUserToAdmin}`);
    
    return isAdminToUser || isUserToAdmin;
  })
  
  console.log(`📊 Mensajes encontrados para ${selectedUser.value.name}: ${messages.length}`)
  
  // ✅ DEBUG: Mostrar detalles de cada mensaje
  messages.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.from} → ${msg.to}: "${msg.content}" (${msg._id})`);
  });
  
  const sorted = messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  return sorted
})

// Obtener preview del último mensaje
const getLastMessagePreview = (employeeId: string): string => {
  const messages = appStore.messages.filter(msg => 
    (msg.from === 'admin' && msg.to === employeeId) ||
    (msg.from === employeeId && msg.to === 'admin')
  )
  
  if (messages.length === 0) return 'Sin mensajes'
  
  const sortedMessages = messages.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  
  const lastMessage = sortedMessages[0]
  const content = lastMessage?.content ?? 'Mensaje sin contenido'
  
  return content.length > 30 
    ? content.substring(0, 30) + '...' 
    : content
}

// Contador de mensajes no leídos por empleado
const getUnreadCount = (employeeId: string): number => {
  return appStore.messages.filter(msg => 
    msg.from === employeeId && 
    msg.to === 'admin' && 
    msg.status !== 'read'
  ).length
}

// Seleccionar conversación
const selectConversation = (user: User) => {
  console.log('👤 Seleccionando conversación:', user.name)
  selectedUser.value = user
  
  // Marcar mensajes como leídos
  let markedAsRead = 0
  appStore.messages.forEach(msg => {
    if (msg.from === user._id && msg.to === 'admin' && msg.status !== 'read') {
      msg.status = 'read'
      markedAsRead++
    }
  })
  
  if (markedAsRead > 0) {
    console.log(`✅ ${markedAsRead} mensajes marcados como leídos`)
  }
  
  // Auto-scroll al fondo
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// En MessagesView.vue - AGREGAR más logs en sendMessage:

const sendMessage = async () => {
  if (!selectedUser.value || !newMessage.value.trim()) return

  let messageContent = '';
  
  try {
    console.log('📤 MessagesView: Admin enviando mensaje a:', selectedUser.value.name, 'ID:', selectedUser.value._id)
    
    messageContent = newMessage.value.trim();
    
    const localMessage: Message = {
      _id: `temp-${Date.now()}`,
      from: 'admin',
      to: selectedUser.value._id, // ✅ Verificar que este ID es correcto
      content: messageContent,
      priority: 'normal',
      status: 'sent',
      createdAt: new Date()
    };
    
    console.log('💾 Mensaje local creado:', localMessage);
    
    appStore.messages.unshift(localMessage);
    newMessage.value = '';
    
    console.log('📤 Enviando via API...');
    const result = await appStore.sendMessage(selectedUser.value._id, messageContent, 'normal');
    console.log('✅ Respuesta API:', result);
    
    // Auto-scroll
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
      }
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    alert('Error al enviar el mensaje: ' + (error as Error).message);
  }
}

// Formatear tiempo
const formatTime = (date: string | Date) => {
  const messageDate = new Date(date)
  return messageDate.toLocaleTimeString('es-ES', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// Debug: Ver cuando cambian los mensajes
watch(appStore.messages, (newMessages) => {
  console.log('🔄 Mensajes actualizados. Total:', newMessages.length)
  console.log('📋 Lista de mensajes:')
  newMessages.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.from} → ${msg.to}: ${msg.content.substring(0, 20)}...`)
  })
}, { deep: true })

// En MessagesView.vue, modificar el mounted y agregar WebSocket:

// En MessagesView.vue - MODIFICAR el listener:

// En MessagesView.vue - onMounted CORREGIDO:

onMounted(() => {
  console.log('🚀 Inicializando MessagesView...')
  appStore.loadUsers()
  appStore.initializeSocket()
  
  // ✅ SOLO inicialización - el store maneja los mensajes
  console.log('🔕 MessagesView: No escuchando new-message (lo hace el store)');
  
  // ✅ OPCIONAL: Escuchar solo para efectos de UI (auto-scroll, etc.)
  if (appStore.socket) {
    appStore.socket.on('new-message', (message: Message) => {
      console.log('📨 MessagesView: Mensaje recibido (solo para UI)');
      
      // ✅ SOLO para auto-scroll, NO agregar al store
      if (selectedUser.value && 
          (message.from === selectedUser.value._id || message.to === selectedUser.value._id)) {
        nextTick(() => {
          if (messagesContainer.value) {
            messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
            console.log('🔄 Auto-scroll realizado');
          }
        });
      }
    });
  }
  
  // Debug: Ver mensajes iniciales
  console.log('📊 Mensajes iniciales en store:', appStore.messages.length);
  appStore.messages.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.from} → ${msg.to}: ${msg.content.substring(0, 30)}...`);
  });
});

onUnmounted(() => {
  if (appStore.socket) {
    // ✅ Solo limpiar el listener de UI, el store mantiene su listener
    appStore.socket.off('new-message');
    console.log('🧹 Listener de UI limpiado');
  }
});
</script>