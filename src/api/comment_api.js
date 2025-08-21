import http from '../util/request.js';

export default {

    // getByEvent: (eventId) => {
    //     return http({
    //         url: `/comment/event/${eventId}`,
    //         method: 'GET',
    //         headers: { 'Cache-Control': 'no-cache' },
    //         params: { _t: Date.now() }
    //     });
    // },

    add: (obj) => {
        return http({
            url: '/api/comment',
            method: 'POST',
            data: obj,
            headers: { 'Content-Type': 'application/json' }
        });
    },

    edit: (obj) => {
        return http({
            url: '/api/comment',
            method: 'PUT',
            data: obj,
            headers: { 'Content-Type': 'application/json' }
        });
    },

    del: (id) => {
        return http({
            url: '/api/comment/' + id,
            method: 'DELETE'
        });
    },

    page: (obj) => {
        return http({
            url: '/api/comment/page',
            method: 'GET',
            params: obj // 可以传 eventId 或分页参数
        });
    }
}
