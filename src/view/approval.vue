<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import approvalApi from '../api/approval_api.js'
import type { ElMessageBoxOptions } from 'element-plus'


// 分页数据
const searchObj = ref({ current: 1, limit: 5, event_id: '', approver_id: '', status: '' })
const tableData = ref({ data: [], total: 0 })

// 弹窗
const dialogVisible = ref(false)
const obj = ref({})

// 获取数据
const getPageData = async () => {
  const res = await approvalApi.page(searchObj.value)
  tableData.value = { data: res.data, total: res.count }
}

onMounted(getPageData)

// 查询
const handleQuery = () => { searchObj.value.current = 1; getPageData() }
const handleReset = () => {
  searchObj.value = { current: 1, limit: 5, event_id: '', approver_id: '', status: '' }
  getPageData()
}


// 新增
const handleAdd = () => { obj.value = {}; dialogVisible.value = true }

// 编辑
const handleEdit = (row) => { obj.value = { ...row }; dialogVisible.value = true }

// 保存
const handleSave = async () => {
  if (obj.value.id) {
    await approvalApi.edit(obj.value)
    ElMessage.success('修改成功')
  } else {
    await approvalApi.add(obj.value)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  getPageData()
}

// 删除
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？', '提示', { type: 'warning' }as ElMessageBoxOptions)
    await approvalApi.del(id)
    ElMessage.success('删除成功')
    getPageData()
  } catch {
    ElMessage.info('已取消删除')
  }
}
</script>

<template>
  <div>
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj">
      <el-form-item label="活动ID"><el-input v-model="searchObj.event_id" /></el-form-item>
      <el-form-item label="审批人ID"><el-input v-model="searchObj.approver_id" /></el-form-item>
      <el-form-item label="状态" style="width: 200px">
        <el-select v-model="searchObj.status" clearable>
          <el-option label="正在审核" value="正在审核" />
          <el-option label="已通过" value="已通过" />
          <el-option label="已驳回" value="已驳回" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格 -->
    <el-table :data="tableData.data" border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="event_id" label="活动ID" />
      <el-table-column prop="approver_id" label="审批人ID" />
      <el-table-column prop="status" label="状态" />
      <el-table-column prop="remark" label="备注" />
      <el-table-column prop="created_at" label="创建时间" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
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
        @current-change="page => { searchObj.current = page; getPageData() }"
        style="margin-top: 20px; text-align: right;"
    />

    <!-- 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="审批信息">
      <el-form :model="obj" label-width="100px">
        <el-form-item label="活动ID"><el-input v-model="obj.event_id" /></el-form-item>
        <el-form-item label="审批人ID"><el-input v-model="obj.approver_id" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="obj.status">
            <el-option label="正在审核" value="正在审核" />
            <el-option label="已通过" value="已通过" />
            <el-option label="已驳回" value="已驳回" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注"><el-input v-model="obj.remark" type="textarea" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
