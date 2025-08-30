<template>
  <div>
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;">
      <el-form-item label="通知ID">
        <el-input v-model="searchObj.notification_id" placeholder="请输入通知ID" />
      </el-form-item>
      <el-form-item label="用户ID">
        <el-input v-model="searchObj.user_id" placeholder="请输入用户ID" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 新增按钮 -->
    <el-button v-if="isAdmin" type="primary" @click="handleAdd" style="margin-bottom: 10px;">
      新增已读记录
    </el-button>

    <!-- 表格 -->
    <el-table :data="tableData.data" border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="notification_id" label="通知ID" width="120" />
      <el-table-column prop="user_id" label="用户ID" width="120" />
      <el-table-column prop="read_at" label="阅读时间" width="180" />
      <el-table-column v-if="isAdmin" label="操作" width="200" fixed="right">
        <template #default="scope">
          <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
        :current-page="searchObj.current"
        :page-size="searchObj.limit"
        :total="tableData.total"
        layout="total, prev, pager, next, jumper"
        @current-change="onPageChange"
        style="margin-top: 20px; text-align: right;"
    />

    <!-- 编辑 / 新增弹窗 -->
    <el-dialog v-model="dialogVisible" title="已读记录" width="500px">
      <el-form :model="obj" label-width="100px">
        <el-form-item label="通知ID">
          <el-input v-model.number="obj.notification_id" type="number" />
        </el-form-item>
        <el-form-item label="用户ID">
          <el-input v-model.number="obj.user_id" type="number" />
        </el-form-item>
        <!-- 可选：手动指定阅读时间；如果不需要可删掉此项 -->
        <el-form-item label="阅读时间">
          <el-date-picker
              v-model="obj.read_at"
              type="datetime"
              placeholder="不填则使用默认时间"
              style="width: 100%;"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import api from '../api/notificationread_api.js'
import { ElMessageBox, ElMessage } from 'element-plus'
import loginApi from '../api/login_api.js'

//-------------------------身份判断,根据身份显示评论按钮---------
// 添加用户信息相关代码
const userInfo = ref({
  id: 0,
  username: '',
  roles: 0 // 1为管理员，其他为普通用户
})

// 获取当前用户信息
const getUserInfo = async () => {
  try {
    const res = await loginApi.logininfo()
    userInfo.value = res
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// 判断是否为管理员
const isAdmin = computed(() => userInfo.value?.roles === 1)



interface NotificationRead {
  id?: number
  notification_id: number
  user_id: number
  read_at?: string | Date
  isdel?: number
}

const searchObj = ref({
  notification_id: '',
  user_id: '',
  current: 1,
  limit: 5
})

const tableData = ref({ data: [] as NotificationRead[], total: 0 })
const obj = ref<NotificationRead>({} as NotificationRead)
const dialogVisible = ref(false)

// 获取分页数据
const getPageData = async () => {
  const res = await api.page(searchObj.value)
  tableData.value = { data: res.data || [], total: res.count || 0 }
}

// 初始化
onMounted(async () => {
  await getUserInfo()
  await getPageData()
})

// 查询
const handleQuery = async () => {
  searchObj.value.current = 1
  await getPageData()
}

// 重置
const handleReset = async () => {
  searchObj.value = { notification_id: '', user_id: '', current: 1, limit: 5 }
  await getPageData()
}

// 分页
const onPageChange = async (page: number) => {
  searchObj.value.current = page
  await getPageData()
}

// 新增
const handleAdd = () => {
  obj.value = {} as NotificationRead
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: NotificationRead) => {
  obj.value = { ...row }
  dialogVisible.value = true
}

// 保存（新增/编辑）
const handleSave = async () => {
  try {
    if (obj.value.id) {
      await api.edit(obj.value)
      ElMessage.success('修改成功')
    } else {
      await api.add(obj.value)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await getPageData()
  } catch (e) {
    ElMessage.error('保存失败')
  }
}

// 删除（软删除：后端把 isdel=1）
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' as any   // 避免 TS 类型报红
    })
    await api.del(id)
    ElMessage.success('删除成功')
    await getPageData()
  } catch {
    ElMessage.info('已取消删除')
  }
}
</script>

<style scoped>
/* 可按需微调 */
</style>
