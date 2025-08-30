import axios from 'axios';
import router from '../router';
import { ElMessage } from 'element-plus';

// 导出一个函数，用于统一封装 axios 请求逻辑
export default function (options) {
    // 从 localStorage 获取 token，并添加到请求头 Authorization 中
    // 如果 options.headers 里已有值，则合并（优先保留传入的值）
    options.headers = Object.assign(
        { Authorization: localStorage.getItem('token') },
        options.headers || {}
    );

    // 调用 axios 发起请求，返回 Promise 对象
    return axios(options)
        .then(({ status, data }) => {
            // 处理 HTTP 状态码
            if (status !== 200) {
                ElMessage.error('访问服务器出现异常');
                return Promise.reject(new Error('HTTP状态错误: ' + status));
            }

            // 处理业务状态码
            const { code, msg, data: businessData } = data;

            switch (code) {
                case 200:
                    // 成功：如果有消息则弹出成功提示
                    if (msg) {
                        ElMessage({
                            message: msg,
                            type: 'success',
                        });
                    }
                    return businessData; // 返回业务数据

                case 401:
                    // 未认证：提示并跳转到登录页面
                    ElMessage({
                        message: msg || '认证失败,稍后跳转到登录页面',
                        type: 'warning',
                    });
                    setTimeout(function () {
                        // 清除 localStorage 中的 token 和用户信息
                        localStorage.removeItem('token');
                        localStorage.removeItem('userInfo');
                        // 跳转到登录页面
                        router.push('/login');
                    }, 1800);
                    return Promise.reject(new Error('认证失败'));

                default:
                    // 其他错误情况
                    if (msg) {
                        ElMessage(msg);
                    }
                    return Promise.reject(new Error(msg || '未知错误'));
            }
        })
        .catch((error) => {
            console.error('请求异常:', error);
            ElMessage.error('系统出现异常,请联系管理员');
            return Promise.reject(error); // 继续传递错误
        });
}
