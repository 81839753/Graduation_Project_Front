import http from '../util/request.js'; // 引入封装好的 HTTP 请求工具

export const api = {
    // 新增活动
    add: (obj) => {
        return http({
            url: '/api/event',          // 后端活动新增接口地址
            method: 'POST',             // HTTP 请求方式：新增用 POST
            data: obj,                  // 请求体数据（活动信息对象）
            headers: {
                'Content-Type': 'application/json' // 以 JSON 格式传递数据
            }
        });
    },

    // 编辑活动
    edit: (obj) => {
        return http({
            url: '/api/event',          // 后端活动更新接口地址
            method: 'PUT',              // HTTP 请求方式：修改用 PUT
            data: obj,                  // 请求体数据（修改后的活动信息）
            headers: {
                'Content-Type': 'application/json'
            }
        });
    },

    // 删除活动
    del: (id) => {
        return http({
            url: '/api/event/' + id,    // 后端活动删除接口，id 通过路径参数传递
            method: 'DELETE'            // HTTP 请求方式：删除用 DELETE
        });
    },

    // 分页查询活动列表
    // page: (obj) => {
    //     return http({
    //         url: '/api/event/page',     // 后端分页查询接口
    //         method: 'GET',              // HTTP 请求方式：获取数据用 GET
    //         params: obj                 // GET 请求参数（页码、每页数量、查询条件等）
    //     });
    // },

    // 分页查询活动列表
    page: (obj) => {
        // 处理嵌套参数，将 organizer.username 转换为正确的格式
        const params = { ...obj };

        // 如果存在 organizer.username，则将其转换为 organizer.username 参数
        if (obj.organizer && obj.organizer.username) {
            params['organizer.username'] = obj.organizer.username;
            // 删除原始的 organizer 对象，避免错误的序列化
            delete params.organizer;
        } else if (obj.organizer) {
            // 如果 organizer 存在但 username 为空，则删除整个 organizer
            delete params.organizer;
        }

        return http({
            url: '/api/event/page',     // 后端分页查询接口
            method: 'GET',              // HTTP 请求方式：获取数据用 GET
            params: params              // 处理后的参数
        });
    },


    eventsAndParticipants:() => {
        return http({
            url: '/api/event/eventsAndParticipants',
            method: 'GET'
        })
    }
};
