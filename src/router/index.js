import { createWebHashHistory, createRouter } from "vue-router"
import index from '../view/index.vue'       // 导入管理员首页
import login from '../view/Login.vue'       // 导入登录页
import user from '../view/user.vue'         // 导入用户页
import event from '../view/event.vue'       // 导入活动页
import comment from '../view/comment.vue'   // 导入评论页
import approval from '../view/approval.vue' // 导入审批页
import notification from '../view/notification.vue' // 导入通知页
import notificationread from '../view/notificationread.vue' // 导入通知阅读情况页
import participant from '../view/participant.vue'   // 导入参与情况页面
import client from '../view/client.vue'    // 导入普通用户首页（client）


const routes = [
    {
        path: '/login',
        component: login
    },
    {
        path: '/',
        component: index,
        children: [
            { path: '', redirect: 'event' },      // ← 默认跳到 /event
            { path: 'user', component: user },          // 用户管理
            { path: 'event', component: event },        // 活动列表
            { path: 'comment', component: comment },    // 活动评论
            { path: 'approval', component: approval },    // 活动审批
            { path: 'notification', component: notification }, // 活动通知
            { path: 'notificationread', component: notificationread },
            { path: 'participant', component: participant }
        ]
    },
    {
        path: '/client',        // 普通用户主页
        component: client   // 普通用户首页的组件
    },
    { path: '/:pathMatch(.*)*', redirect: '/login' }  // 其他路径都重定向到登录页
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

// 路由守卫：根据角色判断访问权限
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token');
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const publicPaths = ['/login'];           // 公开路由白名单

    // ① 未登录先拦
    if (!token && !publicPaths.includes(to.path)) {
        return next('/login');
    }

    // ② 管理员白名单
    const adminOnly = ['/user', '/approval'];
    if (adminOnly.includes(to.path) && userInfo.roles !== 1) {
        return next('/client');  // 非管理员用户不允许访问管理员页面，跳转到 client
    }

    // ③ 已登录访问登录页 → 分流
    if (token && to.path === '/login') {
        return next(userInfo.roles === 1 ? '/index' : '/client');  // 跳到管理员首页或普通用户首页
    }

    next();
});

export default router
