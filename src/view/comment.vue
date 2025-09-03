<script lang="ts" setup>
import api from '../api/comment_api.js'
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import loginApi from '../api/login_api.js' // 添加导入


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


// ====================== 数据定义区域 ======================
const tableData = ref<{ data: any[]; total: number }>({ data: [], total: 0 })

// 查询条件
const searchObj = ref({
  current: 1,
  limit: 5,
  event_id: '', // 支持按活动查评论
  user_id: '', //支持按照用户查评论
  event_title: '',  // 新增：支持按活动标题查评论
  username: ''      // 新增：支持按用户名查评论
})

// 新增/编辑评论
const dialogVisible = ref(false)
const obj = ref<any>({})

// ====================== 生命周期钩子 ======================
const getPageData = async () => {
  const res = await api.page(searchObj.value)
  tableData.value = { data: res.data || [], total: res.count || 0 }
}

onMounted(async () => {
  await getUserInfo()
  await getPageData()
})

// ====================== 方法定义区域 ======================
// 查询
const handleQuery = async () => {
  searchObj.value.current = 1
  await getPageData()
}

// 重置
// 重置
const handleReset = async () => {
  searchObj.value = {
    current: 1,
    limit: 5,
    event_id: '',
    user_id: '',
    event_title: '',
    username: ''
  }
  await getPageData()
}

// 新增
const handleAdd = () => {
  obj.value = {}
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  obj.value = { ...row }
  dialogVisible.value = true
}

// 分页
const handleSizeChange = async (size: number) => {
  searchObj.value.limit = size
  searchObj.value.current = 1 // 重置到第一页
  await getPageData()
}


// 保存（新增或编辑）
const handleSave = async () => {
  if (obj.value.id) {
    await api.edit(obj.value)
    ElMessage.success('修改成功')
  } else {
    await api.add(obj.value)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  await getPageData()
}

// 删除
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', { type: 'warning' })
    await api.del(id)
    ElMessage.success('删除成功')
    await getPageData()
  } catch (e) {
    ElMessage.info('已取消删除')
  }
}
</script>

<template>
  <div>
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;">
      <el-form-item label="活动标题">
        <el-input v-model="searchObj.event_title" placeholder="请输入活动标题" />
      </el-form-item>
      <el-form-item label="用户名">
        <el-input v-model="searchObj.username" placeholder="请输入用户名" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 新增按钮 -->
    <el-button v-if="isAdmin" type="primary" @click="handleAdd" style="margin-bottom: 10px;">新增评论</el-button>

    <!-- 表格 -->
    <el-table :data="tableData.data" border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="event_title" label="活动标题" width="150" />
      <el-table-column prop="username" label="用户名" width="150" />
      <el-table-column prop="comment_text" label="评论内容" />
      <el-table-column prop="created_at" label="创建时间" width="180" />
      <el-table-column  v-if="isAdmin" label="操作" width="200" fixed="right">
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
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="page => { searchObj.current = page; getPageData() }"
        style="margin-top: 20px; text-align: right;"
    />


    <!-- 弹窗 -->
    <el-dialog v-model="dialogVisible" title="评论信息" width="500px">
      <el-form :model="obj" label-width="100px">
        <el-form-item label="活动ID">
          <el-input v-model="obj.event_id" type="number" />
        </el-form-item>
        <el-form-item label="用户ID">
          <el-input v-model="obj.user_id" type="number" />
        </el-form-item>
        <el-form-item label="评论内容">
          <el-input v-model="obj.comment_text" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
