<!-- Crear un nuevo componente: src/views/EmployeeSelector.vue -->
<template>
  <div class="min-h-screen bg-gray-100 p-6">
    <div class="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 class="text-2xl font-bold text-center mb-6">Seleccionar Empleado</h2>
      
      <div class="space-y-4">
        <div 
          v-for="employee in employees" 
          :key="employee._id"
          @click="selectEmployee(employee)"
          class="p-4 border rounded-lg cursor-pointer hover:bg-blue-50 transition-colors"
        >
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-semibold">{{ employee.name }}</h3>
              <p class="text-sm text-gray-600">{{ employee.role }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <div 
                class="w-3 h-3 rounded-full"
                :class="employee.isOnline ? 'bg-green-500' : 'bg-gray-400'"
              ></div>
              <span class="text-sm text-gray-500">
                {{ employee.isOnline ? 'En línea' : 'Offline' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/appStore'
import type { User } from '../../../shared/types'

const router = useRouter()
const appStore = useAppStore()
const employees = ref<User[]>([])

const selectEmployee = (employee: User) => {
  // Guardar el empleado seleccionado en el store
  appStore.currentUser = employee
  // Redirigir a la vista del empleado
  router.push('/employee')
}

onMounted(async () => {
  await appStore.loadUsers()
  employees.value = appStore.employees
})
</script>