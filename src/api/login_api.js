import http from '../util/request.js'

export default{
    captcha:(obj)=>{
        return http({
            url:'api/login/captcha',
            method:'get',
        });
    },

    login:(obj)=>{
        return http({
            url:'api/login/dologin',
            method:'post',
            params:obj
        });
    },

    logininfo:()=>{
        return http({
            url:'api/login/logininfo',
            method:'get',
        });
    },
}