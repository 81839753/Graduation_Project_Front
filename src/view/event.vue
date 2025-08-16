<script lang="ts" setup>
import api from '../api/event_api.js' // 引入活动相关的 API 接口
import { onMounted, ref } from 'vue'

// ====================== 数据定义区域 ======================
const tableData = ref({}) // 表格数据

// 查询条件
const searchObj = ref({
  current: 1,    // 当前页码
  limit: 10,     // 每页条数
  total: 0,      // 总记录数
  title: '',     // 可根据标题搜索
  organizer: '', // 可根据组织者搜索
})

// 新增/编辑数据对象
const obj = ref({})

// ====================== 生命周期钩子 ======================
onMounted(async () => {
  tableData.value = await api.page(searchObj.value)
})

// ====================== 方法定义区域 ======================
const handleEdit = (index, row) => {
  console.log(index, row)
}

const handleDelete = (index, row) => {
  console.log(index, row)
}
</script>

<template>
  <el-table :data="tableData.data" style="width: 100%">
    <!-- ID -->
    <el-table-column prop="id" label="ID" width="80" />

    <!-- 活动标题 -->
    <el-table-column prop="title" label="活动标题" width="200" />

    <!-- 组织者ID（可后期用用户名替换） -->
    <el-table-column prop="organizer_id" label="组织者ID" width="120" />

    <!-- 活动地点 -->
    <el-table-column prop="location" label="地点" width="150">
      <template #default="scope">
        <span>{{ scope.row.location || '未填写' }}</span>
      </template>
    </el-table-column>

    <!-- 活动描述 -->
    <el-table-column prop="description" label="描述" width="250">
      <template #default="scope">
        <el-tooltip class="item" effect="dark" :content="scope.row.description" placement="top">
          <span>{{ scope.row.description || '无' }}</span>
        </el-tooltip>
      </template>
    </el-table-column>

    <!-- 开始时间 -->
    <el-table-column prop="start_time" label="开始时间" width="180" />

    <!-- 结束时间 -->
    <el-table-column prop="end_time" label="结束时间" width="180" />

    <!-- 最大参与人数 -->
    <el-table-column prop="max_participants" label="最大人数" width="120">
      <template #default="scope">
        <span>{{ scope.row.max_participants || '不限' }}</span>
      </template>
    </el-table-column>

    <!-- 状态 -->
    <el-table-column prop="status" label="状态" width="120">
      <template #default="scope">
        <el-tag type="success" v-if="scope.row.status === '已发布'">已发布</el-tag>
        <el-tag type="warning" v-else-if="scope.row.status === '进行中'">进行中</el-tag>
        <el-tag type="danger" v-else-if="scope.row.status === '已结束'">已结束</el-tag>
        <el-tag type="info" v-else>已取消</el-tag>
      </template>
    </el-table-column>

    <!-- 创建时间 -->
    <el-table-column prop="created_at" label="创建时间" width="180" />

    <!-- 更新时间 -->
    <el-table-column prop="updated_at" label="更新时间" width="180" />

    <!-- 操作按钮 -->
    <el-table-column label="操作" width="200" fixed="right">
      <template #default="scope">
        <el-button size="small" @click="handleEdit(scope.$index, scope.row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(scope.$index, scope.row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>


<style scoped></style>
