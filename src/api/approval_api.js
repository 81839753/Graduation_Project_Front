import http from '../util/request.js'

export default {
  add: (obj) => {
    return http(
        {
            url:'/api/approval',
            method:'POST',
            data:obj,
            headers: { 'Content-Type': 'application/json' }
        }
    );
  },

  del: (id) => {
    return http(
        {
            url:'/api/approval/'+id,
            method:'DELETE'
        }
    );
  },

  edit: (obj) => {
    return http(
        {
            url:'/api/approval',
            method:'PUT',
            data:obj,
            headers: { 'Content-Type': 'application/json' }
        }
    );
  },

  page: (obj) => {
    return http(
        {
            url:'/api/approval/page',
            method:'GET',
            params: obj
        }
    );
  }
}
