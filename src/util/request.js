import axios from 'axios';
import router from '../router';
import {ElMessage} from 'element-plus'

// 导出一个函数，用于统一封装 axios 请求逻辑
export default function (options) {
    // 从 localStorage 获取 token，并添加到请求头 Authorization 中
    // 如果 options.headers 里已有值，则合并（优先保留传入的值）
    options.headers = Object.assign(
        {Authorization: localStorage.getItem('token')},
        options.headers || {}
    );

    // 调用 axios 发起请求，返回 Promise 对象
    return axios(options)
        // 第一次 then：处理 HTTP 层面的状态码
        .then(({status, data, statusText}) => {
            // status: HTTP 状态码，例如 200 表示成功
            // data: 后端返回的响应数据
            // statusText: HTTP 状态描述，例如 "OK"
            if (status == 200) {
                console.log(data); // 打印后端返回数据
                return data;       // 传递给下一个 then
            } else {
                ElMessage.error('访问服务器出现异常')
            }
        })
        // 第二次 then：处理业务层面的状态码（后端返回的 code）
        .then(({code, data, msg}) => {
            switch (code) {
                case 200:
                    // 成功：如果有消息则弹出成功提示
                    if (msg)
                        ElMessage({
                            message: msg,
                            type: 'success',
                        })
                    return data; // 返回业务数据
                case 401:
                    // 未认证：提示并跳转到登录页面
                    if (msg)
                        msg = '认证失败,稍后跳转到登录页面'
                    ElMessage({
                        message: msg,
                        type: 'warning',
                    })
                    setTimeout(function(){
                        sessionStorage.removeItem('token');
                        router.push("/login");
                    }, 1800);
                    break;
                default:
                    // 其他情况：如果有消息则直接提示
                    if (msg)
                        ElMessage(msg)
            }
        })
        // catch：处理网络错误或系统异常
        .catch(e => {
            ElMessage.error('系统出现异常,请联系管理员')
        });
}
