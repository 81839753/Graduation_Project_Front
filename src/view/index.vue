<script setup>
import { reactive, ref, computed } from 'vue';
import {ElMessage, ElMessageBox} from "element-plus";
import router from '@/router';
import loginApi from '../api/login_api.js';
import userAPI from '../api/user_api.js';



const activeIndex = ref('1')

// 取出当前登录用户的信息
const loginAdmin = ref({
  username: "未登录",
});
// file:/D:/workspace/demoB/src/view/
getLogin();

// 菜单  用户管理， 分类管理， 商品管理
// 原始菜单（不变更，不在运行时被修改）
const allMenus = [
  { name: '用户管理', icon: 'User', children: [ {name:'用户列表', icon:'UserFilled', path:'/user'} ] },
  { name: '通知管理', icon: 'Bell', children: [ {name:'通知列表', icon:'Menu', path:'/notification'}, {name:'阅读记录', icon:'TrendCharts', path:'/notificationread'} ] },
  { name: '活动管理', icon: 'Notebook', children: [ {name:'活动列表', icon:'Document', path:'/event'}, {name:'活动评论', icon:'ChatLineRound', path:'/comment'}, {name:'活动参与情况', icon:'Connection', path:'/participant'} ] },
  { name: '审核管理', icon: 'EditPen', children: [ {name:'审核列表', icon:'Notification', path:'/approval'} ] },
];


// 基于角色动态“计算”需要展示的菜单（不改原数组）
const menuData = computed(() => {
  return (loginAdmin.value?.roles === 1)
      ? allMenus
      : allMenus.filter(m => !['用户管理', '审核管理'].includes(m.name));
});


async function getLogin() {
  let token = localStorage.getItem('token');
  if (!token) {
    router.push('/login');
  }
  const res = await loginApi.logininfo();
  loginAdmin.value = res;
}


const editDialogVisible = ref(false);
const editFormRef = ref();
const editForm = reactive({
  id: '',          // ← 新增
  username: '',
  email: '',
  phone: '',
  photo: ''
});

const editRules = {
  username: [{required: true, message: '请输入用户名', trigger: 'blur'}],
  email: [{type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change']}],
  phone: [{pattern: /^1\d{10}$/, message: '请输入11位手机号', trigger: 'blur'}]
};

// 用户下拉菜单的点击
function handleSelect(key) {
  if (key === 'logout') return logout();
  if (key === '1-1') return openEditDialog();
  if (key === '1-2') return quickResetPwd();
}

async function openEditDialog() {
  // 先设置当前编辑对象为“自己”
  editForm.id = loginAdmin.value?.id;

  // 普通用户只能改自己（管理员不受限）
  if (loginAdmin.value.roles !== 1 && loginAdmin.value.id !== editForm.id) {
    ElMessage.error('普通用户不能修改其他用户的信息');
    return;
  }

  editForm.username = loginAdmin.value?.username || '';
  editForm.email = loginAdmin.value?.email || '';
  editForm.phone = loginAdmin.value?.phone || '';
  editForm.photo = loginAdmin.value?.photo || '';
  editDialogVisible.value = true;
}



async function submitEdit() {
  editFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      // 直接调用你已有的编辑接口
      await userAPI.edit({
        id: loginAdmin.value.id,  // ← 新增
        username: editForm.username,
        email: editForm.email,
        phone: editForm.phone,
        photo: editForm.photo
      });

      ElMessage.success('保存成功');
      editDialogVisible.value = false;
      await getLogin(); // 刷新头部昵称等
    } catch (e) {
      ElMessage.error('保存失败');
    }
  });
}

//---------
const authToken = localStorage.getItem('token') || '';
const authHeaders = { Authorization: authToken };



function beforeAvatarUpload(file) {
  const isImage = file.type.startsWith('image/');
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isImage) ElMessage.error('请上传图片文件');
  if (!isLt2M) ElMessage.error('图片需小于 2MB');
  return isImage && isLt2M;
}

function handleUploadSuccess(res) {
  // 有时服务端会返回字符串，这里做个兼容
  if (typeof res === 'string') {
    try {
      res = JSON.parse(res)
    } catch { /* 忽略 */
    }
  }

  // 按你的返回结构取值
  const ok = (res?.code === 200 || res?.success === true);
  const url = typeof res?.data === 'string' ? res.data : '';

  if (!ok || !url) {
    ElMessage.error('上传成功但未拿到图片地址');
    console.log('upload response:', res);
    return;
  }

  editForm.photo = url;            // 更新表单里的头像地址
  ElMessage.success('头像上传成功，记得点击“保存”提交修改');
}


function openResetPwdDialog() {
  ElMessage.info('这里可以打开“重置密码”对话框（留待实现）');
}

// 左侧菜单动作
function handleMenu(key) {
  if (key) {
    router.push(key);
  }
}

// 退出
function logout() {
  // 清除Token
  localStorage.removeItem('token');
  localStorage.removeItem('userInfo');
  // 跳转到登录
  router.push('/login');
}


// 左侧菜单展开折叠
const isCollapse = ref(false);


async function quickResetPwd() {
  try {
    console.log('开始重置密码流程')
    // 检查用户是否有邮箱
    if (!loginAdmin.value?.email) {
      ElMessage.error('您尚未设置邮箱，请先完善个人信息');
      return;
    }

    await sendVerificationCode();
    console.log('验证码发送完成')

    // 输入验证码
    const { value: code } = await ElMessageBox.prompt(
        `验证码已发送至您的邮箱：${loginAdmin.value.email}，请输入验证码`,
        '邮箱验证', {
          confirmButtonText: '验证',
          cancelButtonText: '取消',
          inputPlaceholder: '请输入6位验证码',
          inputValidator: v => (v && v.length === 6) || '请输入6位验证码',
        }
    );

    console.log('用户输入的验证码:',code);
    // 验证验证码
    console.log('开始验证验证码');
    await verifyCode(code);
    console.log('验证码验证完成,准备输入新密码');

    // 第一次输入：新密码
    console.log('开始输入新密码');
    const {value: pwd1} = await ElMessageBox.prompt('请输入新密码', '重置密码', {
      inputType: 'password',
      confirmButtonText: '下一步',
      cancelButtonText: '取消',
      inputValidator: v => (v && v.length >= 6) || '至少 6 位',
    });
    console.log('第一次密码输入完成:',pwd1);

    // 第二次输入：确认新密码（必须与第一次一致）
    const {value: pwd2} = await ElMessageBox.prompt('请再次输入新密码确认', '确认新密码', {
      inputType: 'password',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValidator: v => (v === pwd1) || '两次输入不一致',
    });
    console.log('第二次密码输入完成:',pwd2);

    // 一致则调用现有编辑接口（一定要带 id）
    await userAPI.edit({
      id: loginAdmin.value.id,
      password: pwd1
    });

    ElMessage.success('密码已更新');
    logout(); // 改密后强制重新登录
  } catch (error) {
    console.error('重置密码过程中发生错误',error);
    if (error.message && error.message !== 'cancel') {
      ElMessage.error(error.message);
    }
  }
}

// 发送验证码函数
async function sendVerificationCode() {
  try {
    // 假设有一个发送验证码的API
    // 这里需要替换为实际的API调用
    await userAPI.sendVerificationCode({ email: loginAdmin.value.email });
    ElMessage.success('验证码已发送，请查收邮件');
  } catch (error) {
    throw new Error('验证码发送失败，请稍后重试');
  }
}



// 验证验证码函数
async function verifyCode(code) {
  try {
    console.log('准备发送验证码请求，验证码：', code);
    const response = await userAPI.verifyCode(code);
    console.log('验证码验证响应:', response);

    // 检查业务状态码，而不是整个响应对象
    // response 是业务数据（null），我们需要检查的是 HTTP 响应中的 code 字段
    if (response === null || response === undefined) {
      // 如果业务数据是 null 或 undefined，说明 HTTP 请求成功但业务数据为空
      // 这在验证码验证成功的场景下是正常的（因为 Result.success() 的 data 字段就是 null）
      console.log('验证码验证成功');
      return { code: 200, data: null }; // 构造一个符合预期的响应
    } else if (response.code === 200) {
      console.log('验证码验证成功');
      return response;
    } else {
      const errorMsg = response?.msg || '验证码错误';
      console.log('验证码验证失败:', errorMsg);
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error('验证码验证过程中发生网络错误:', error);
    throw new Error(error.message || '验证码验证失败');
  }
}




</script>


<template>
  <div class="common-layout">

    <el-container>
      <el-header>
        <el-menu :default-active="activeIndex"
                 class="el-menu-demo"
                 mode="horizontal"
                 :ellipsis="false"
                 background-color="#f3f7ff"
                 text-color="#393939"
                 active-text-color="#ffd04b"
                 @select="handleSelect">

          <el-menu-item index="0">
            <img style="height: 80%" src="@/assets/logo.png" alt="秒聚"/>
            <span
                style="padding-left: 50px; font-size: 24px; color:#393939;">秒聚-校园活动管理系统</span>
          </el-menu-item>
          <div class="flex-grow"/>
          <el-sub-menu index="1">
            <template #title>
              <el-icon>
                <Stamp></Stamp>
              </el-icon>
              {{ loginAdmin ? loginAdmin.username : '没登录' }}
            </template>
            <el-menu-item index="1-1">修改信息</el-menu-item>
            <el-menu-item index="1-2">重置密码</el-menu-item>
            <el-menu-item index="logout">退出
              <el-icon>
                <SwitchButton></SwitchButton>
              </el-icon>
            </el-menu-item>
          </el-sub-menu>

        </el-menu>
      </el-header>
      <el-container>
        <el-aside
            width="200px"
            style="height: calc(100vh - 60px); position: fixed; top: 60px; left: 0; bottom: 0; overflow-y: auto; z-index: 1000; background-color: #0c1d40;">

          <div
              style="height: 60px;line-height: 60px; text-align: right; color: #FFF; font-size: 20px; margin-right: 24px;">
            <el-icon @click="isCollapse=!isCollapse">
              <Expand v-if="isCollapse"></Expand>
              <Fold v-else></Fold>
            </el-icon>
          </div>
          <el-menu active-text-color="#ffd04b" background-color="#0c1d40" class="el-menu-vertical-demo"
                   default-active="/charts" text-color="#fff" :collapse="isCollapse"
                   @select="handleMenu">
            <!-- 动态生成菜单 -->
            <el-sub-menu v-for="(menu, index) in menuData" :index="index.toString()" :key="menu.name">
              <template #title>
                <component
                    class="icons"
                    :is="menu.icon"
                    style="width: 1em; height: 1em; margin-right: 8px">
                </component>
                <span>{{ menu.name }}</span>
              </template>
              <el-menu-item v-for="(child, ind) in menu.children" :index="child.path" :key="child.path">
                <el-icon>
                  <component
                      :is="child.icon">
                  </component>
                </el-icon>
                <span>{{ child.name }}</span>
              </el-menu-item>
            </el-sub-menu>

          </el-menu>
        </el-aside>
        <el-main style="margin-left: 200px; margin-top: 0; padding-top: 60px;">
          <router-view></router-view>
        </el-main>
      </el-container>
    </el-container>


    <!-- 修改信息对话框 -->
    <el-dialog
        v-model="editDialogVisible"
        title="修改信息"
        width="520px"
        destroy-on-close>
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="90px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editForm.username" placeholder="请输入用户名"/>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="example@domain.com"/>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" placeholder="11位手机号"/>
        </el-form-item>
        <!-- 头像上传：点击当前头像即可更换 -->
        <el-form-item label="头像">
          <el-upload
              class="avatar-uploader"
              action="/api/upload/file"
              name="file"
              :headers="authHeaders"
              :show-file-list="false"
              accept="image/*"
              :before-upload="beforeAvatarUpload"
              :on-success="handleUploadSuccess"
          >
            <!-- slot 区域就是可点击区域 -->
            <img
                v-if="editForm.photo"
                :src="editForm.photo"
                class="avatar"
                alt="avatar"
            />
            <div v-else class="avatar placeholder">
              <el-icon>
                <Plus/>
              </el-icon>
              <span>上传头像</span>
            </div>
          </el-upload>
          <div class="hint">点击头像选择图片，上传后需要点“保存”才会写入数据库。</div>
        </el-form-item>

      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible=false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style>
/* 侧边栏样式 - 固定位置，占满全高但不覆盖头部 */
.sidebar {
  height: calc(100vh - 60px) !important;
  position: fixed !important;
  top: 60px !important;
  left: 0 !important;
  bottom: 0 !important;
  width: 200px !important;
  overflow-y: auto !important;
  z-index: 1000 !important;
  background-color: #0c1d40 !important;
}

.el-menu--collapse + .el-main {
  margin-left: 64px !important;
}

/* 菜单样式 */
.el-menu-vertical-demo {
  border-right: none !important;
  min-height: 100% !important;
}

/* 其他原有样式保持不变 */
.flex-grow {
  flex-grow: 1;
}

.common-layout,
.el-menu-demo {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
}

.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 50%;
  cursor: pointer;
  overflow: hidden;
  transition: .2s;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
  border-radius: 50%;
  object-fit: cover;
}

.avatar.placeholder {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #909399;
}

.hint {
  font-size: 12px;
  color: #909399;
  margin-left: 12px;
}
</style>
