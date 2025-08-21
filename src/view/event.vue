<template>
  <div>
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;">
      <el-form-item label="活动标题">
        <el-input v-model="searchObj.title" placeholder="请输入活动标题" />
      </el-form-item>
      <el-form-item label="发布者ID">
        <el-input v-model="searchObj.organizer_id" placeholder="请输入发布者ID" />
      </el-form-item>
      <el-form-item label="活动地址">
        <el-input v-model="searchObj.location" placeholder="请输入活动地址" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchObj.status" placeholder="请选择状态" clearable style="width: 200px;">
          <el-option label="已发布" value="已发布" />
          <el-option label="进行中" value="进行中" />
          <el-option label="已结束" value="已结束" />
          <el-option label="已取消" value="已取消" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 新增按钮 -->
    <el-button type="primary" @click="handleAdd" style="margin-bottom: 10px;">
      新增活动
    </el-button>

    <!-- 表格 -->
    <el-table :data="tableData.data" border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="活动标题" />
      <el-table-column prop="organizer_id" label="发布者ID" width="100" />
      <el-table-column prop="location" label="地点" />
      <el-table-column prop="start_time" label="开始时间" />
      <el-table-column prop="end_time" label="结束时间" />
      <el-table-column prop="max_participants" label="最大人数" width="100" />
      <el-table-column prop="status" label="状态" />
      <el-table-column prop="created_at" label="创建时间" />
      <el-table-column label="操作" width="200">


        <template #default="scope">
          <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id, scope.row.title)">
            删除
          </el-button>
          <!-- 评论按钮 -->
<!--          <el-button size="small" type="primary" @click="toggleComments(scope.row.id)">评论</el-button>-->

          <!-- 评论下拉框 -->
          <el-select
              v-if="scope.row.showComments"
              v-model="scope.row.selectedComment"
              placeholder="请选择评论"
              style="width: 200px;"
          >
            <el-option
                v-for="comment in scope.row.comments"
                :key="comment.id"
                :label="comment.comment_text"
                :value="comment.id"
            />
          </el-select>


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
    <el-dialog v-model="dialogVisible" title="活动信息" width="600px">
      <el-form :model="obj" label-width="120px">
        <el-form-item label="活动标题">
          <el-input v-model="obj.title" />
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="obj.location" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input type="textarea" v-model="obj.description" />
        </el-form-item>
        <el-form-item label="发布者ID">
          <el-input v-model.number="obj.organizer_id" type="number" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="obj.start_time" type="datetime" placeholder="选择开始时间" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="obj.end_time" type="datetime" placeholder="选择结束时间" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="最大参与人数">
          <el-input-number v-model="obj.max_participants" :min="1" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="obj.status" placeholder="请选择状态">
            <el-option label="已发布" value="已发布" />
            <el-option label="进行中" value="进行中" />
            <el-option label="已结束" value="已结束" />
            <el-option label="已取消" value="已取消" />
          </el-select>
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
import { ref, onMounted } from 'vue'
import {api} from '../api/event_api.js'
import { ElMessageBox, ElMessage } from 'element-plus'
// import event_api from '../api/event_api.js'
import commentApi from '../api/comment_api.js'

// 数据
interface Event {
  id?: number
  title: string
  organizer_id?: number
  location?: string
  description?: string
  start_time: string | Date
  end_time: string | Date
  max_participants?: number
  status?: string
  created_at?: string
  updated_at?: string
  // comments?: { id: number, comment_text: string }[] // 添加评论列表
  // showComments?: boolean // 控制是否显示评论下拉框
  // selectedComment?: number // 当前选中的评论
}


const searchObj = ref({
  title: '',
  status: '',
  organizer_id: '',  // 添加 organizer_id 字段
  location: '',
  current: 1,
  limit: 5
})

const tableData = ref({ data: [] as Event[], total: 0 })
const obj = ref<Event>({} as Event)
const dialogVisible = ref(false)


// 获取活动和评论数据
const getPageData = async () => {
  const res = await api.page(searchObj.value);
  tableData.value = { data: res.data, total: res.count };
}

// 初始化
onMounted(getPageData)

// 查询
const handleQuery = async () => {
  searchObj.value.current = 1;
  await getPageData();
}
// 重置
const handleReset = async () => {
  searchObj.value = { title: '', status: '', organizer_id: '', location: '', current: 1, limit: 5 }
  await getPageData()
}

// 分页
const onPageChange = async (page: number) => { searchObj.value.current = page; await getPageData() }

// 编辑 / 新增
const handleAdd = () => { obj.value = {} as Event; dialogVisible.value = true }
const handleEdit = (row: Event) => { obj.value = { ...row }; dialogVisible.value = true }

// 保存
const handleSave = async () => {
  if (obj.value.id) await api.edit(obj.value)
  else await api.add(obj.value)
  dialogVisible.value = false
  await getPageData()
}

// 删除
const handleDelete = async (id: number, title: string) => {
  try {
    await ElMessageBox.confirm(
        `确定要删除活动「${title}」吗？`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        } as any
    )
    await api.del(id)
    ElMessage.success('删除成功')
    await getPageData()
  } catch (error) {
    ElMessage.info('已取消删除')
  }
}




// 获取某个活动的评论数据
// TS 项目建议标注类型
// const fetchComments = async (eventId: number) => {
//   try {
//     const res = await api.getEventComments(eventId);
//     const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
//
//     console.log('Fetched comments list:', list);
//
//     const event = tableData.value.data.find(item => item.id === eventId);
//     if (event) {
//       event.comments = list;
//       event.showComments = true; // 拉完就展开
//     }
//   } catch (error) {
//     console.error('获取评论失败', error);
//   }
// };
//
//
// const toggleComments = async (eventId: number) => {
//   const event = tableData.value.data.find(item => item.id === eventId);
//   if (!event) return;
//
//   // 首次展开且无数据 -> 拉取
//   if (!event.showComments && (!event.comments || event.comments.length === 0)) {
//     await fetchComments(eventId);
//     return; // fetchComments 里已经把 showComments = true
//   }
//
//   // 其余情况仅切换显隐
//   event.showComments = !event.showComments;
// };
</script>
