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
import { ref } from 'vue'
import { useAppStore } from '../stores/appStore'  // ✅ Ruta relativa corregida

const appStore = useAppStore()
const selectedEmployee = ref('')
const messageText = ref('')

const sendMessage = async (priority: 'normal' | 'urgent') => {
  if (!selectedEmployee.value || !messageText.value) return
  
  try {
    await appStore.sendMessage(selectedEmployee.value, messageText.value, priority)
    messageText.value = ''
    selectedEmployee.value = ''
    alert('Mensaje enviado!')
  } catch (error) {
    alert('Error enviando mensaje')
  }
}
</script>