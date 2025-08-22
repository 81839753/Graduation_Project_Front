<script setup>
import {reactive, ref, onMounted} from 'vue';
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
// import { adminStore, tokenStore } from '../store/store.js';
import loginApi from '../api/login_api.js'

const user = ref({
  phone: '',
  password: '',
  captcha: '',
  key: ''
});
onMounted(function () {
  localStorage.removeItem("token");
  // 加载验证码
  loadCaptcha();
})

// 获取路由对象
const router = useRouter();

// 验证码图片数据
const captcha = ref("");


const onSubmit = async () => {
  const res = await loginApi.login(user.value);
  if (res) {
    router.push("/")
    localStorage.setItem("token",res);
  }
}

// 加载验证码
const loadCaptcha = async () => {
  const res = await loginApi.captcha();
  user.value.key = res.key;
  captcha.value = res.base;
}

</script>


<template>
  <div class="login-bg">
    <el-form class="form-login" :model="admin">
      <el-row>
        <el-col :span="10">
          <img style="width: 100px" src="@/assets/logo.png" alt="易视界"/>
        </el-col>
        <el-col :span="14">
          <h1>系统登录</h1>
        </el-col>
      </el-row>
      <el-form-item>
        <el-input v-model="user.phone"
                  placeholder="请输入手机号"
                  :prefix-icon="User"
                  maxlength="16"></el-input>
      </el-form-item>
      <el-form-item>
        <el-input v-model="user.password"
                  placeholder="请输入密码"
                  show-password
                  :prefix-icon="Lock"
                  maxlength="16"></el-input>
      </el-form-item>
      <el-form-item>
        <el-input v-model="user.captcha"
                  placeholder="验证码"
                  :prefix-icon="Key"
                  maxlength="5"
                  class="input-verCode"></el-input>
        <img :src="captcha"
             class="img-verCode" @click="loadCaptcha">
      </el-form-item>
      <el-form-item>
        <el-button class="btn-login" type="success" @click="onSubmit">登录</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.login-bg {
  height: 100vh;
  background-image: url('../assets/welcome.jpg');
  background-repeat: no-repeat;
  background-position: center;
  background-attachment: fixed;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

/* 给背景加一层遮罩，提升对比度 */
.login-bg::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
}

/* 登录框 */
.form-login {
  width: 340px;
  padding: 30px 25px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease;
}

/* 标题 */
h1 {
  text-align: center;
  font-size: 26px;
  margin-bottom: 25px;
  font-weight: bold;
  color: #333;
}

/* 输入框 */
.el-input {
  border-radius: 6px;
}

/* 验证码输入和图片并排美化 */
.input-verCode {
  width: 180px;
  margin-right: 8px;
}

.img-verCode {
  width: 90px;
  height: 36px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.3s;
}

.img-verCode:hover {
  transform: scale(1.05);
}

/* 登录按钮 */
.btn-login {
  width: 100%;
  height: 40px;
  font-size: 16px;
  font-weight: bold;
  border-radius: 6px;
  transition: all 0.3s;
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 128, 0, 0.4);
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

</style>