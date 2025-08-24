import { createWebHashHistory, createRouter } from "vue-router"
import index from '../view/index.vue'       //导入目录页
import login from '../view/Login.vue'       //导入登录页

import user from '../view/user.vue'         //导入用户页
import event from '../view/event.vue'       //导入活动页
import comment from '../view/comment.vue'   //导入评论页
import approval from '../view/approval.vue' //导入审批页
import notification from '../view/notification.vue' //导入通知页
import notificationread from '../view/notificationread.vue' //导入通知阅读情况页
import participant from '../view/participant.vue'   //导入参与情况页面

const routes = [
    {
        path: '/login',
        name: 'login',
        component: login
    },
    {
        path: '/',
        name: 'index',
        component: index,
        children: [
            { path: 'user', component: user },          // 用户管理
            { path: 'event', component: event },        // 活动列表
            { path: 'comment', component: comment },    // 活动评论
            { path: 'approval', component: approval},    // 活动审批
            { path: 'notification', component: notification},// 活动通知
            { path: 'notificationread', component: notificationread},
            { path: 'participant', component: participant}
        ]
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router
