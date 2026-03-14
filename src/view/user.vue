<template>
  <div>
      <!-- 页面背景 -->
      <div class="background-gradient">
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;" class="search-form">
      <!-- 用户名搜索框 -->
      <el-form-item label="用户名">
        <el-input v-model="searchObj.username" placeholder="请输入用户名" />
      </el-form-item>
      <!-- 邮箱搜索框 -->
      <el-form-item label="邮箱">
        <el-input v-model="searchObj.email" placeholder="请输入邮箱" />
      </el-form-item>
      <!-- 电话搜索框 -->
      <el-form-item label="电话">
        <el-input v-model="searchObj.phone" placeholder="请输入电话" />
      </el-form-item>
      <!-- 用户类型下拉框 -->
      <el-form-item label="用户类型">
        <el-select v-model="searchObj.user_type" placeholder="请选择用户类型" clearable style="width: 200px;">
          <el-option label="老师" value="teacher" />
          <el-option label="学生" value="student" />
        </el-select>
      </el-form-item>
      <!-- 查询和重置按钮 -->
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 新增用户按钮 -->
    <el-button type="primary" @click="handleAdd" style="margin-bottom: 10px;">
      新增用户
    </el-button>

    <!-- 用户表格 -->
    <el-card class="card">
    <el-table :data="tableData.data"   border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" />
<!--      头像这一块-->
      <el-table-column prop="photo" label="头像">
        <template #default="scope">
          <img :src="scope.row.photo || defaultAvatar" style="width:50px;height:50px;" />
        </template>
      </el-table-column>

      <el-table-column label="电话">
        <template #default="{ row }">
          {{ row.phone ? row.phone.replace(/^(\d{3})\d+(\d{4})$/, '$1****$2') : '' }}
        </template>
      </el-table-column>

      <el-table-column label="邮箱">
        <template #default="{ row }">
          {{ row.email ? row.email.replace(/^(.{3}).*(@.*)$/, '$1****$2') : '' }}
        </template>
      </el-table-column>
      <el-table-column prop="user_type" label="用户类型" />
      <el-table-column prop="create_time" label="创建时间" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <!-- 编辑按钮 -->
          <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
          <!-- 删除按钮 -->
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id, scope.row.username)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    </el-card>

    <!-- 分页 -->
        <el-pagination
            :current-page="searchObj.current"
            :page-sizes="[5, 10, 20, 50]"
            :page-size="searchObj.limit"
            :total="tableData.total"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="onPageChange"
            @size-change="handleSizeChange"  style="margin-top: 20px; text-align: right;"
        />

    <!-- 编辑 / 新增弹窗 -->
    <el-dialog v-model="dialogVisible" title="用户信息" width="500px">
      <el-form :model="obj" label-width="100px">
        <!-- 用户名输入框 -->
        <el-form-item label="用户名">
          <el-input v-model="obj.username" />
        </el-form-item>
        <!-- 图片上传框 -->
        <el-form-item label="头像" prop="photo">
          <el-upload
              class="avatar-uploader"
              action="/api/upload/file"
              :show-file-list="false"
              :on-success="handleUploadSuccess"
          >
            <img  v-if="obj.photo" :src="obj.photo"  style="width:100px" />
            <img  v-else src='@/assets/upload.jpg'  style="width:100px"/>
          </el-upload>
        </el-form-item>
         密码输入框
        <el-form-item label="密码">
          <el-input type="password" v-model="obj.password" />
        </el-form-item>
         邮箱输入框
        <el-form-item label="邮箱">
          <el-input v-model="obj.email" />
        </el-form-item>
        <!-- 电话输入框 -->
        <el-form-item label="电话">
          <el-input v-model="obj.phone" />
        </el-form-item>
        <!-- 用户类型选择框 -->
        <el-form-item label="用户类型">
          <el-select v-model="obj.user_type" placeholder="请选择用户类型">
            <el-option label="老师" value="teacher" />
            <el-option label="学生" value="student" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <!-- 取消按钮 -->
        <el-button @click="dialogVisible = false">取消</el-button>
        <!-- 保存按钮 -->
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>


  </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import api from '../api/user_api.js'  // 引入后端接口
import { ElMessageBox, ElMessage } from 'element-plus'  // 引入 Element UI 的提示框
import defaultAvatar from '../assets/upload.jpg'



// 定义用户数据的类型
interface User {
  id?: number
  username: string
  password?: string
  email: string
  phone?: string
  user_type?: string
}

// 初始化查询条件
const searchObj = ref({
  username: '',
  photo: '',
  email: '',
  phone: '',
  user_type: '',  // 添加用户类型查询
  current: 1,  // 当前页码
  limit: 5      // 每页显示条数
})

// 初始化表格数据
const tableData = ref({ data: [] as User[], total: 0 })
const obj = ref<User>({} as User)  // 用于存储当前编辑或新增的用户数据
const dialogVisible = ref(false)   // 控制弹窗的显示与隐藏

// 获取用户列表数据
const getPageData = async () => {
  const res = await api.page(searchObj.value)  // 调用后端接口获取数据
  console.log(res)
  tableData.value = { data: res.data, total: res.count }  // 更新表格数据
}

// 初始化时获取数据
onMounted(getPageData)

// 查询方法
const handleQuery = async () => {
  searchObj.value.current = 1  // 重置为第一页
  await getPageData()  // 重新获取数据
}

// 重置查询条件
const handleReset = async () => {
  searchObj.value = { username: '', photo:  '' , email: '', phone: '', user_type: '', current: 1, limit: 5 }
  await getPageData()  // 重置后重新获取数据
}

// 分页
const onPageChange = async (page: number) => {
  searchObj.value.current = page
  await getPageData()
}
// 添加分页大小改变的处理方法
const handleSizeChange = async (size: number) => {
  searchObj.value.limit = size;
  searchObj.value.current = 1; // 重置到第一页
  await getPageData();
}

// 新增用户
const handleAdd = () => {
  obj.value = {} as User  // 清空新增用户数据
  dialogVisible.value = true  // 显示弹窗
}

// 编辑用户
const handleEdit = (row: User) => {
  obj.value = { ...row }  // 将选中的用户数据赋给 obj
  dialogVisible.value = true  // 显示弹窗
}

// 保存新增或编辑用户
const handleSave = async () => {
  try {
    if (obj.value.id) {
      await api.edit(obj.value)  // 编辑已有用户
      ElMessage.success('编辑成功')  // 提示成功
    } else {
      await api.add(obj.value)  // 新增用户
      ElMessage.success('新增成功')  // 提示成功
    }
    dialogVisible.value = false  // 关闭弹窗
    await getPageData()  // 获取最新的用户列表数据
  } catch (e) {
    ElMessage.error('保存失败')  // 如果发生错误，提示失败
  }
}

// 删除用户
const handleDelete = async (id: number, username: string) => {
  try {
    await ElMessageBox.confirm(
        `确定要删除用户「${username}」吗？`,  // 弹窗确认删除
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        } as any
    )
    // 如果用户点击确定，执行删除
    try {
      await api.del(id)  // 调用后端接口删除
      ElMessage.success('删除成功')  // 提示删除成功
      await getPageData()  // 获取最新的用户列表数据
    } catch (e) {
      ElMessage.error('删除失败')  // 如果删除失败，提示失败
    }

  } catch (error) {
    // 如果用户点击取消或关闭弹窗，会进入这里
    ElMessage.info('已取消删除')  // 提示已取消删除
  }
}

// 图片上传成功
const handleUploadSuccess = (response,file) => {
  console.log("---------");
  console.log(response);
  obj.value.photo = response.data
}

</script>

<style scoped>
/* 同组件的 <style scoped> 或全局样式里加 */
.avatar {
  width: 100px;
  height: 100px;
  display: block;
  object-fit: cover;
}

</style>
