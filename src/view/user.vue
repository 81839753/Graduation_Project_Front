<script lang="ts" setup>
import api from '../api/user_api.js' // 引入用户相关的 API 接口
import { onMounted, ref } from 'vue' // Vue 3 的 Composition API 方法

// ====================== 数据定义区域 ======================

// 表格中的数据，ref() 用于定义响应式数据
// 这里用对象存储，实际可能是 { records: [], total: 0 } 这样的结构
const tableData = ref({})

// 查询条件对象
// current: 当前页码
// limit: 每页条数
// total: 总记录数（由后端返回）
// name/phone: 搜索条件
const searchObj = ref({
  current: 1,
  limit: 10,
  total: 0,
  name: '',
  phone: '',
})

// 新增或编辑用户时使用的数据对象
// 可在表单中绑定这个对象的字段进行双向绑定
const obj = ref({})

// ====================== 生命周期钩子 ======================

// onMounted 表示组件挂载后立即执行
// async 用于支持异步请求
onMounted(async () => {
  // 调用 API 获取分页数据，并赋值给 tableData
  tableData.value = await api.page(searchObj.value)
})

// ====================== 方法定义区域 ======================

// 编辑按钮点击事件
// index: 当前行的索引
// row: 当前行的数据
const handleEdit = (index, row) => {
  console.log(index, row)
}

// 删除按钮点击事件
// index: 当前行的索引
// row: 当前行的数据
const handleDelete = (index, row) => {
  console.log(index, row)
}
</script>




<template>
  <el-table :data="tableData.data" style="width: 100%">
    <!-- ID -->
    <el-table-column prop="id" label="ID" width="80" />

    <!-- 用户名 + 弹出信息 -->
    <el-table-column prop="username" label="用户名" width="150">
      <template #default="scope">
        <el-popover effect="light" trigger="hover" placement="top" width="auto">
          <template #default>
            <div>邮箱: {{ scope.row.email }}</div>
            <div>电话: {{ scope.row.phone || '无' }}</div>
          </template>
          <template #reference>
            <el-tag>{{ scope.row.username }}</el-tag>
          </template>
        </el-popover>
      </template>
    </el-table-column>

    <!-- 用户类型 -->
    <el-table-column prop="user_type" label="用户类型" width="120">
      <template #default="scope">
        <el-tag type="success" v-if="scope.row.user_type === 'teacher'">老师</el-tag>
        <el-tag type="info" v-else>学生</el-tag>
      </template>
    </el-table-column>

    <!-- 创建时间 -->
    <el-table-column prop="create_time" label="创建时间" width="180" />

    <!-- 更新时间 -->
    <el-table-column prop="update_time" label="更新时间" width="180" />

    <!-- 操作按钮 -->
    <el-table-column label="操作" width="200" fixed="right">
      <template #default="scope">
        <el-button size="small" @click="handleEdit(scope.$index, scope.row)">
          编辑
        </el-button>
        <el-button
            size="small"
            type="danger"
            @click="handleDelete(scope.$index, scope.row)"
        >
          删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>


<style scoped></style>