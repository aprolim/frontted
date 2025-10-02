import { createRouter, createWebHistory } from 'vue-router'
import AdminDashboard from '../views/AdminDashboard.vue'
import EmployeeView from '../views/EmployeeView.vue'
import TasksView from '../views/TasksView.vue'
import LocationView from '../views/LocationView.vue'
import MessagesView from '../views/MessagesView.vue'
import EmployeeSelector from '../views/EmployeeSelector.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/admin'
    },
    {
      path: '/select-employee',
      name: 'select-employee',
      component: EmployeeSelector
    },
    {
      path: '/admin',
      name: 'admin',
      component: AdminDashboard
    },
    {
      path: '/employee',
      name: 'employee', 
      component: EmployeeView
    },
    {
      path: '/tasks',
      name: 'tasks',
      component: TasksView
    },
    {
      path: '/location',
      name: 'location',
      component: LocationView
    },
    {
      path: '/messages',
      name: 'messages',
      component: MessagesView
    }
  ]
})

export default router