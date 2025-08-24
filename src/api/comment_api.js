import http from '../util/request.js';

export default {

    getUserNameAndCommentTextsByEventId: (eventId) => {
        return http({
            url: 'http://localhost:80/comment/getUserNameAndCommentTextsByEventId?eventId=' + eventId,
            method: 'GET',
            headers: { 'Cache-Control': 'no-cache' }
        });
    },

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
