import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Content from '../views/Content.vue'
import Publish from '../views/Publish.vue'
import Auth from '../views/Auth.vue'
import Search from '../views/Search.vue'
import Profile from '../views/Profile.vue'

const routes = [
  {
    path: '/echo',
    name: 'Echo',
    component: () => import('../views/Echo.vue'),
    meta: { requireAuth: true }
  },
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/post/:id',
    name: 'Content',
    component: Content
  },
  {
    path: '/publish',
    name: 'Publish',
    component: Publish,
    meta: { requireAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Auth
  },
  {
    path: '/signup',
    name: 'SignUp',
    component: Auth
  },
  {
    path: '/search',
    name: 'Search',
    component: Search
  },
  {
    path: '/user/:id',
    name: 'Profile',
    component: Profile,
    meta: { requireAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
