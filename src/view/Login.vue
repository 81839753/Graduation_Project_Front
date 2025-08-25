<script setup>
import {reactive, ref, onMounted} from 'vue';
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
import loginApi from '../api/login_api.js'
import userApi from '../api/user_api.js'

const user = ref({
  phone: '',
  password: '',
  captcha: '',
  key: ''
});

const registerUser = ref({
  username: '', // 添加用户名字段
  phone: '',
  password: '',
  confirmPassword: '',
  userType: '', // 添加用户类型字段
  captcha: '',
  key: ''
});

const isRegister = ref(false);

// 用户类型选项
const userTypeOptions = [
  { label: '教师', value: 'teacher' },
  { label: '学生', value: 'student' }
];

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
  registerUser.value.key = res.key; // 同时设置注册表单的key
  captcha.value = res.base;
}

const onRegister = async () => {  // 表单验证
  if (!registerUser.value.username) {
    ElMessage.error('用户名不能为空');
    return;
  }

  if (!registerUser.value.phone || !registerUser.value.password) {
    ElMessage.error('手机号和密码不能为空');
    return;
  }

  if (registerUser.value.password !== registerUser.value.confirmPassword) {
    ElMessage.error('两次输入的密码不一致');
    return;
  }

  if (!registerUser.value.userType) {
    ElMessage.error('请选择用户类型');
    return;
  }
  // 调用正确的API方法
  try {
    const res = await userApi.add({
      username: registerUser.value.username, // 添加用户名
      phone: registerUser.value.phone,
      password: registerUser.value.password,
      user_type: registerUser.value.userType, // 添加用户类型
      captcha: registerUser.value.captcha,
      key: registerUser.value.key
    });
    if (res) {
      ElMessage.success('注册成功');
      isRegister.value = false;
      // 清空注册表单
      registerUser.value.username = '';
      registerUser.value.phone = '';
      registerUser.value.password = '';
      registerUser.value.confirmPassword = '';
      registerUser.value.userType = '';
      registerUser.value.captcha = '';
    }
  } catch (error) {
    ElMessage.error('注册失败: ' + (error.message || '请重试'));
  }
}

</script>

<!-- 系统登录界面-->
<template>
  <div class="login-bg">
    <!-- 登录表单 -->
    <el-form v-if="!isRegister" class="form-login" :model="user">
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

      <!-- 修改为文字链接 -->
      <el-form-item>
        <span class="register-link" @click="isRegister = true">没有账户？去注册</span>
      </el-form-item>
    </el-form>


    <!-- 注册表单 -->
    <el-form v-else class="form-login" :model="registerUser">
      <el-row>
        <el-col :span="10">
          <img style="width: 100px" src="@/assets/logo.png" alt="易视界"/>
        </el-col>
        <el-col :span="14">
          <h1>用户注册</h1>
        </el-col>
      </el-row>
      <!-- 注册字段 -->
      <el-form-item>
        <el-input v-model="registerUser.username"
                  placeholder="请输入姓名"
                  :prefix-icon="User"
                  maxlength="20"></el-input>
      </el-form-item>
      <el-form-item>
        <el-input v-model="registerUser.phone"
                  placeholder="请输入手机号"
                  :prefix-icon="User"
                  maxlength="16"></el-input>
      </el-form-item>
      <el-form-item>
        <el-input v-model="registerUser.password"
                  placeholder="请输入密码"
                  show-password
                  :prefix-icon="Lock"
                  maxlength="16"></el-input>
      </el-form-item>
      <el-form-item>
        <el-input v-model="registerUser.confirmPassword"
                  placeholder="请确认密码"
                  show-password
                  :prefix-icon="Lock"
                  maxlength="16"></el-input>
      </el-form-item>
      <el-form-item>
        <el-select v-model="registerUser.userType"
                   placeholder="请选择用户类型"
                   style="width: 100%">
          <el-option
              v-for="item in userTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input v-model="registerUser.captcha"
                  placeholder="验证码"
                  :prefix-icon="Key"
                  maxlength="5"
                  class="input-verCode"></el-input>
        <img :src="captcha"
             class="img-verCode" @click="loadCaptcha">
      </el-form-item>
      <el-form-item>
        <el-button class="btn-login" type="success" @click="onRegister">注册</el-button>
      </el-form-item>
      <!-- 修改为文字链接 -->
      <el-form-item>
        <span class="register-link" @click="isRegister = false">已有账户？去登录</span>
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

/* 文字链接样式 */
.register-link {
  display: block;
  text-align: center;
  font-size: 14px;
  color: #0066cc; /* 深蓝色 */
  cursor: pointer;
  margin-top: 10px;
  text-decoration: none;
  transition: color 0.3s;
}

.register-link:hover {
  color: #004080; /* 悬停时颜色加深 */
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