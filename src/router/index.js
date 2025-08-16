import { createWebHashHistory, createRouter } from "vue-router";
import index from '../view/index.vue'
import user from '../view/user.vue'
import event from '../view/event.vue'

const routes = [
    {
        path: '/',
        name: 'index',
        component: index,
        children: [
            { path: 'user', component: user },   // 子路由
            { path: 'event', component: event }  // 子路由
        ]
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router;

