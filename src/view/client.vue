<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import router from '@/router';
import loginApi from '../api/login_api.js';
import userAPI from '../api/user_api.js';

const activeIndex = ref('1');
const loginAdmin = ref({ username: '未登录' });

getLogin();

const menuData = ref([
  {
    name: '通知管理',
    icon: 'Bell',
    children: [
      { name: '通知列表', icon: 'Menu', path: '/notification' },
      { name: '阅读记录', icon: 'TrendCharts', path: '/notificationread' },
    ],
  },
  {
    name: '活动管理',
    icon: 'Notebook',
    children: [
      { name: '活动列表', icon: 'Document', path: '/event' },
      { name: '活动评论', icon: 'ChatLineRound', path: '/comment' },
      { name: '活动参与情况', icon: 'Connection', path: '/participant' },
    ],
  },
]);

async function getLogin() {
  let token = localStorage.getItem('token');
  if (!token) {
    router.push('/login');
  }
  const res = await loginApi.logininfo();
  loginAdmin.value = res;

  // 根据用户角色来动态调整菜单项
  if (loginAdmin.value.roles !== 1) {
    // 普通用户隐藏“用户管理”和“审核管理”
    menuData.value = menuData.value.filter((menu) => menu.name !== '用户管理' && menu.name !== '审核管理');
  }
}

// 用户下拉菜单的点击
function handleSelect(key) {
  if (key === 'logout') return logout();
  if (key === '1-1') return openEditDialog();
  if (key === '1-2') return quickResetPwd();
}

function logout() {
  // 清除Token
  localStorage.removeItem('token');
  localStorage.removeItem('userInfo');
  // 跳转到登录
  router.push('/login');
}

// 左侧菜单动作
function handleMenu(key) {
  if (key) {
    router.push(key);
  }
}

const editDialogVisible = ref(false);
const editFormRef = ref();
const editForm = reactive({
  username: '',
  email: '',
  phone: '',
  photo: '',
});
const editRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [{ type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }],
  phone: [{ pattern: /^1\d{10}$/, message: '请输入11位手机号', trigger: 'blur' }],
};

async function openEditDialog() {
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
      await userAPI.edit({
        username: editForm.username,
        email: editForm.email,
        phone: editForm.phone,
        photo: editForm.photo,
      });
      ElMessage.success('保存成功');
      editDialogVisible.value = false;
      await getLogin();
    } catch (e) {
      ElMessage.error('保存失败');
    }
  });
}

async function quickResetPwd() {
  ElMessage.info('这里可以打开“重置密码”对话框（留待实现）');
}
</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header>
        <el-menu :default-active="activeIndex" class="el-menu-demo" mode="horizontal" :ellipsis="false" background-color="#f3f7ff" text-color="#393939" active-text-color="#ffd04b" @select="handleSelect">
          <el-menu-item index="0">
            <img style="height: 80%" src="@/assets/logo.png" alt="秒聚" />
            <span style="padding-left: 50px; font-size: 24px; color:#393939;">秒聚-校园活动管理系统</span>
          </el-menu-item>
          <div class="flex-grow" />
          <el-sub-menu index="1">
            <template #title>
              <el-icon>
                <Stamp />
              </el-icon>
              {{ loginAdmin ? loginAdmin.username : '没登录' }}
            </template>
            <el-menu-item index="1-1">修改信息</el-menu-item>
            <el-menu-item index="1-2">重置密码</el-menu-item>
            <el-menu-item index="logout">退出</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-header>
      <el-container>
        <el-aside width="200px" style="height: calc(100vh - 60px); position: fixed; top: 60px; left: 0; bottom: 0; overflow-y: auto; z-index: 1000; background-color: #0c1d40;">
          <div style="height: 60px;line-height: 60px; text-align: right; color: #FFF; font-size: 20px; margin-right: 24px;">
            <el-icon @click="isCollapse = !isCollapse">
              <Expand v-if="isCollapse" />
              <Fold v-else />
            </el-icon>
          </div>
          <el-menu active-text-color="#ffd04b" background-color="#0c1d40" class="el-menu-vertical-demo" default-active="/charts" text-color="#fff" :collapse="isCollapse" @select="handleMenu">
            <el-sub-menu v-for="(menu, index) in menuData" :index="index.toString()">
              <template #title>
                <component class="icons" :is="menu.icon" style="width: 1em; height: 1em; margin-right: 8px" />
                <span>{{ menu.name }}</span>
              </template>
              <el-menu-item v-for="(child, ind) in menu.children" :index="child.path">
                <el-icon>
                  <component :is="child.icon" />
                </el-icon>
                <span>{{ child.name }}</span>
              </el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-aside>
        <el-main style="margin-left: 200px; margin-top: 0; padding-top: 60px;">
          <router-view />
        </el-main>
      </el-container>
    </el-container>

    <!-- 修改信息对话框 -->
    <el-dialog v-model="editDialogVisible" title="修改信息" width="520px" destroy-on-close>
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="90px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="example@domain.com" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" placeholder="11位手机号" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload class="avatar-uploader" action="/api/upload/file" name="file" :headers="authHeaders" :show-file-list="false" accept="image/*" :before-upload="beforeAvatarUpload" :on-success="handleUploadSuccess">
            <img v-if="editForm.photo" :src="editForm.photo" class="avatar" alt="avatar" />
            <div v-else class="avatar placeholder">
              <el-icon>
                <Plus />
              </el-icon>
              <span>上传头像</span>
            </div>
          </el-upload>
          <div class="hint">点击头像选择图片，上传后需要点“保存”才会写入数据库。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
