import http from '../util/request.js'; // 引入封装好的 HTTP 请求工具

export default {
    // 新增用户
    add: (obj) => {
        return http({
            url: '/api/user',            // 后端用户新增接口地址
            method: 'POST',              // HTTP 请求方式：新增用 POST
            data: obj,                   // 请求体数据（用户信息对象）
            headers: {
                // 明确告诉后台以 JSON 格式传递数据（Java 后台常用）
                'Content-Type': 'application/json'
            }
        });
    },

    // 编辑用户
    edit: (obj) => {
        return http({
            url: '/api/user',            // 后端用户更新接口地址
            method: 'PUT',               // HTTP 请求方式：修改用 PUT
            data: obj,                   // 请求体数据（修改后的用户信息）
            headers: {
                'Content-Type': 'application/json'
            }
        });
    },

    // 删除用户
    del: (id) => {
        return http({
            url: '/api/user/' + id,      // 后端用户删除接口，id 通过路径参数传递
            method: 'DELETE'             // HTTP 请求方式：删除用 DELETE
        });
    },

    // 分页查询用户列表
    page: (obj) => {
        return http({
            url: '/api/user/page',       // 后端分页查询接口
            method: 'GET',               // HTTP 请求方式：获取数据用 GET
            params: obj                  // GET 请求参数（例如页码、每页数量、查询条件等）
        });
    },

    // 发送验证码
    sendVerificationCode: (obj) => {
        return http({
            url: '/api/user/sendCode',
            method: 'POST',
            data: obj,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    },


// 验证验证码
    verifyCode: (code) => {
        console.log('API调用 verifyCode，参数:', code);
        return http({
            url: '/api/user/verifyCode',
            method: 'POST',
            params: { code: code },
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        }).then(response => {
            console.log('API响应:', response);
            return response;
        }).catch(error => {
            console.error('API调用错误:', error);
            throw error;
        });
    }



}
