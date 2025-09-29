<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold text-gray-900">Mis Tareas</h2>
    
    <div class="bg-white rounded-lg shadow-sm border">
      <div class="p-4 border-b">
        <h3 class="text-lg font-semibold text-gray-900">Tareas Asignadas</h3>
      </div>
      <div class="divide-y">
        <div 
          v-for="task in tasks" 
          :key="task._id"
          class="p-4 hover:bg-gray-50"
        >
          <div class="flex items-center justify-between">
            <div>
              <h4 class="font-medium text-gray-900">{{ task.title }}</h4>
              <p class="text-sm text-gray-600 mt-1">{{ task.description || 'Sin descripción' }}</p>
              <p class="text-xs text-gray-500 mt-2">
                Asignada: {{ formatDate(task.createdAt) }}
              </p>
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
        <div v-if="tasks.length === 0" class="p-8 text-center text-gray-500">
          No tienes tareas asignadas
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '../stores/appStore'
import type { Task } from '../../../shared/types'

const appStore = useAppStore()
const tasks = ref<Task[]>([])

const getTaskStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium',
    'in-progress': 'bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium',
    'completed': 'bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium'
  }
  return classes[status] || 'bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium'
}

const getTaskStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'pending': 'Pendiente',
    'in-progress': 'En Progreso',
    'completed': 'Completada'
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

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    'low': 'Baja',
    'medium': 'Media',
    'high': 'Alta',
    'urgent': 'Urgente'
  }
  return texts[priority] || priority
}

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('es-ES')
}

onMounted(async () => {
  await appStore.loadTasks()
  // Filtrar tareas del usuario actual (simulado)
  tasks.value = appStore.tasks.filter(task => task.assignedTo === '1') // Juan Pérez
})
</script>