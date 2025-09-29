<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold text-gray-900">Mi Ubicación</h2>
    
    <div class="bg-white rounded-lg shadow-sm border p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold text-gray-900">Seguimiento de Ubicación</h3>
        <div class="flex items-center space-x-2">
          <div 
            class="w-3 h-3 rounded-full"
            :class="isTracking ? 'bg-green-500' : 'bg-gray-400'"
          ></div>
          <span class="text-sm text-gray-600">
            {{ isTracking ? 'Rastreo activo' : 'Rastreo inactivo' }}
          </span>
        </div>
      </div>

      <div v-if="currentLocation" class="space-y-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="font-medium text-gray-900 mb-2">Ubicación Actual</h4>
            <p class="text-sm text-gray-600">{{ currentLocation.address }}</p>
          </div>
          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="font-medium text-gray-900 mb-2">Coordenadas</h4>
            <p class="text-sm text-gray-600">
              Lat: {{ currentLocation.lat.toFixed(6) }}, Lng: {{ currentLocation.lng.toFixed(6) }}
            </p>
          </div>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="font-medium text-gray-900 mb-2">Detalles</h4>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span class="text-gray-600">Precisión:</span>
              <p class="font-medium">{{ currentLocation.accuracy }}m</p>
            </div>
            <div>
              <span class="text-gray-600">Última actualización:</span>
              <p class="font-medium">{{ lastUpdate }}</p>
            </div>
            <div>
              <span class="text-gray-600">Estado:</span>
              <p class="font-medium text-green-600">Activa</p>
            </div>
            <div>
              <span class="text-gray-600">Modo:</span>
              <p class="font-medium">{{ isTracking ? 'Automático' : 'Manual' }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-8">
        <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
        </svg>
        <p class="text-gray-500">Ubicación no disponible</p>
        <p class="text-sm text-gray-400 mt-1">Actualiza tu ubicación para comenzar</p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          @click="updateLocation"
          :disabled="updatingLocation"
          class="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 flex items-center justify-center space-x-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          <span>{{ updatingLocation ? 'Actualizando...' : 'Actualizar Ubicación' }}</span>
        </button>
        
        <button
          @click="toggleTracking"
          :class="['px-6 py-3 rounded-lg border flex items-center justify-center space-x-2', 
                   isTracking ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100']"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span>{{ isTracking ? 'Detener Rastreo' : 'Iniciar Rastreo' }}</span>
        </button>
      </div>

      <div v-if="locationError" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-700 text-sm">{{ locationError }}</p>
      </div>
    </div>

    <!-- Historial de Ubicaciones -->
    <div class="bg-white rounded-lg shadow-sm border">
      <div class="p-4 border-b">
        <h3 class="text-lg font-semibold text-gray-900">Historial de Ubicaciones</h3>
      </div>
      <div class="divide-y">
        <div 
          v-for="location in locationHistory" 
          :key="location.id"
          class="p-4 hover:bg-gray-50"
        >
          <div class="flex justify-between items-start">
            <div>
              <p class="font-medium text-gray-900">{{ location.address }}</p>
              <p class="text-sm text-gray-600 mt-1">
                {{ formatTime(location.timestamp) }}
              </p>
            </div>
            <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {{ location.accuracy }}m precisión
            </span>
          </div>
        </div>
        <div v-if="locationHistory.length === 0" class="p-8 text-center text-gray-500">
          No hay historial de ubicaciones
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useAppStore } from '../stores/appStore'

const appStore = useAppStore()
const updatingLocation = ref(false)
const isTracking = ref(false)
const locationError = ref<string | null>(null)
const currentLocation = ref<{ lat: number; lng: number; accuracy: number; address: string } | null>(null)

interface LocationHistoryItem {
  id: string
  lat: number
  lng: number
  accuracy: number
  address: string
  timestamp: Date
}

const locationHistory = ref<LocationHistoryItem[]>([])

let watchId: number | null = null

const lastUpdate = computed(() => {
  return new Date().toLocaleTimeString('es-ES')
})

const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
  try {
    const addresses = [
      'Av. América #123, La Paz, Bolivia',
      'Calle Comercio #456, El Alto, Bolivia', 
      'Zona Sur, Calacoto, La Paz, Bolivia',
      'Centro Histórico, La Paz, Bolivia'
    ]
    
    // ✅ CORREGIDO: Asegurar que siempre retorne un string
    const randomIndex = Math.floor(Math.random() * addresses.length)
    const address = addresses[randomIndex]
    
    // Verificar que la dirección no sea undefined
    if (!address) {
      return 'Dirección no disponible'
    }
    
    return address
  } catch (error) {
    return 'Dirección no disponible'
  }
}

const updateLocation = async () => {
  updatingLocation.value = true
  locationError.value = null
  
  try {
    const mockLocation = {
      lat: -16.4897 + (Math.random() - 0.5) * 0.01,
      lng: -68.1193 + (Math.random() - 0.5) * 0.01,
      accuracy: 25 + Math.random() * 50
    }
    
    const address = await getAddressFromCoords(mockLocation.lat, mockLocation.lng)
    
    currentLocation.value = {
      ...mockLocation,
      address
    }

    locationHistory.value.unshift({
      id: Date.now().toString(),
      ...mockLocation,
      address,
      timestamp: new Date()
    })

    if (locationHistory.value.length > 10) {
      locationHistory.value = locationHistory.value.slice(0, 10)
    }

    await appStore.updateLocation(mockLocation, address)

  } catch (error) {
    locationError.value = 'Error obteniendo ubicación'
    console.error('Error:', error)
  } finally {
    updatingLocation.value = false
  }
}

const toggleTracking = () => {
  if (isTracking.value) {
    stopTracking()
  } else {
    startTracking()
  }
}

const startTracking = () => {
  isTracking.value = true
  console.log('Iniciando rastreo de ubicación...')
}

const stopTracking = () => {
  isTracking.value = false
  console.log('Deteniendo rastreo de ubicación...')
}

const formatTime = (date: Date) => {
  return date.toLocaleString('es-ES')
}

onMounted(() => {
  updateLocation()
})

onUnmounted(() => {
  if (watchId) {
    navigator.geolocation.clearWatch(watchId)
  }
})
</script>