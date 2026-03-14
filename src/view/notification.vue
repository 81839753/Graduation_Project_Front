<template>
  <div class="background-gradient">
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;" class="search-form">
      <el-form-item label="标题">
        <el-input v-model="searchObj.title" placeholder="请输入标题" />
      </el-form-item>
      <el-form-item label="内容">
        <el-input v-model="searchObj.content" placeholder="请输入内容" />
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="searchObj.type" placeholder="请选择类型" clearable style="width: 200px;">
          <el-option label="系统通知" value="system" />
          <el-option label="活动通知" value="event" />
          <el-option label="更新通知" value="update" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 新增按钮 -->
    <el-button v-if="isAdmin" type="primary" @click="handleAdd" style="margin-bottom: 10px;">
      新增通知
    </el-button>

    <!-- 表格 -->
    <el-card class="card">
      <el-table :data="tableData.data" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="type" label="类型" width="120" />
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="content" label="内容" />
<!--        <el-table-column prop="related_event_id" label="关联活动ID" width="120" />-->
<!--        <el-table-column prop="sender_id" label="发送人ID" width="120" />-->
        <el-table-column prop="created_at" label="创建时间" width="180" />
        <el-table-column v-if="isAdmin" label="操作" width="200">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row.id, scope.row.title)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 修改分页组件 -->
    <el-pagination
        :current-page="searchObj.current"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="searchObj.limit"
        :total="tableData.total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="onPageChange"
        @size-change="handleSizeChange"        style="margin-top: 20px; text-align: right;"
    />

    <!-- 编辑 / 新增弹窗 -->
    <el-dialog v-model="dialogVisible" title="通知信息" width="500px">
      <el-form :model="obj" label-width="100px">
        <el-form-item label="类型">
          <el-select v-model="obj.type" placeholder="请选择类型">
            <el-option label="系统通知" value="system" />
            <el-option label="活动通知" value="event" />
            <el-option label="更新通知" value="update" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题">
          <el-input v-model="obj.title" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input type="textarea" v-model="obj.content" />
        </el-form-item>
        <el-form-item label="关联活动ID">
          <el-input v-model="obj.related_event_id" type="number" />
        </el-form-item>
        <el-form-item label="发送人ID">
          <el-input v-model="obj.sender_id" type="number" />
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
import {ref, onMounted, computed} from 'vue'
import api from '../api/notification_api.js'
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


// 通知类型
interface Notification {
  id?: number
  type: string
  title: string
  content?: string
  related_event_id?: number
  sender_id?: number
  created_at?: string
}

// 查询条件
const searchObj = ref({
  title: '',
  content: '',
  type: '',
  current: 1,
  limit: 5
})

// 数据
const tableData = ref({ data: [] as Notification[], total: 0 })
const obj = ref<Notification>({} as Notification)
const dialogVisible = ref(false)

// 获取数据
const getPageData = async () => {
  const res = await api.page(searchObj.value)
  tableData.value = { data: res.data, total: res.count }
}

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
  searchObj.value = { title: '',content: '', type: '', current: 1, limit: 5 }
  await getPageData()
}

// 分页
const onPageChange = async (page: number) => {
  searchObj.value.current = page
  await getPageData()
}


// 添加分页大小改变的处理方法（通过分页组件）
const handleSizeChange = async (size: number) => {
  searchObj.value.limit = size
  searchObj.value.current = 1 // 重置到第一页
  await getPageData()
}


// 新增
const handleAdd = () => {
  obj.value = {} as Notification
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: Notification) => {
  obj.value = { ...row }
  dialogVisible.value = true
}

// 保存
const handleSave = async () => {
  try {
    if (obj.value.id) {
      await api.edit(obj.value)
      ElMessage.success('编辑成功')
    } else {
      await api.add(obj.value)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await getPageData()
  } catch {
    ElMessage.error('保存失败')
  }
}

// 删除
const handleDelete = async (id: number, title: string) => {
  try {
    await ElMessageBox.confirm(`确定要删除通知「${title}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    } as any)
    await api.del(id)
    ElMessage.success('删除成功')
    await getPageData()
  } catch {
    ElMessage.info('已取消删除')
  }
}
</script>
