import http from '../util/request.js'

export default {
    add: (obj) => {
        return http(
            {
                url:'/api/notification',
                method:'POST',
                data:obj,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    },

    del: (id) => {
        return http(
            {
                url:'/api/notification/'+id,
                method:'DELETE'
            }
        );
    },

    findByEventId: (id) => {
        return http(
            {
                url:'/api/notification/findByEventId/'+id,
                method:'GET',
            }
        );
    },

    edit: (obj) => {
        return http(
            {
                url:'/api/notification',
                method:'PUT',
                data:obj,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    },

    page: (obj) => {
        return http(
            {
                url:'/api/notification/page',
                method:'GET',
                params: obj
            }
        );
    }
}
