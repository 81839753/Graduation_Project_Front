<template>
  <div>
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="searchObj" style="margin-bottom: 10px;">
      <el-form-item label="活动标题">
        <el-input v-model="searchObj.title" placeholder="请输入活动标题" />
      </el-form-item>
      <el-form-item label="发布者姓名">
        <el-input v-model="searchObj.organizer.username" placeholder="请输入发布者姓名" />
      </el-form-item>
      <el-form-item label="活动地址">
        <el-input v-model="searchObj.location" placeholder="请输入活动地址" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchObj.status" placeholder="请选择状态" clearable style="width: 200px;">
          <el-option label="待审核" value="待审核" />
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
    <el-button v-if="isAdmin" type="primary" @click="handleAdd" style="margin-bottom: 10px;">
      新增活动
    </el-button>


    <!-- 表格 -->
    <el-table :data="tableData.data" border style="width: 100%" ref="tableRef">
      <el-table-column prop="title" label="活动标题" />
      <el-table-column label="发布者" width="120">
        <template #default="scope">
          {{ scope.row.organizer?.username || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="location" label="地点" />
      <el-table-column prop="start_time" label="开始时间" />
      <el-table-column prop="end_time" label="结束时间" />
      <el-table-column prop="max_participants" label="最大人数" width="100" />
      <el-table-column prop="status" label="状态" />
      <el-table-column prop="created_at" label="创建时间" />


      <el-table-column label="操作" width="250">
        <template #default="scope">
          <!-- 使用 grid 布局实现两列显示 -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <el-button
                v-if="isAdmin"
                size="small"
                type="primary"
                @click="handleEdit(scope.row)"
                style="width: 60px; height: 32px; line-height: 32px; margin-left: 0 !important;"
            >
              编辑
            </el-button>
            <el-button
                v-if="isAdmin"
                size="small"
                type="danger"
                @click="handleDelete(scope.row.id, scope.row.title)"
                style="width: 60px; height: 32px; line-height: 32px; margin-left: 0 !important;"
            >
              删除
            </el-button>
            <el-button
                size="small"
                type="primary"
                @click="toggleComments(scope.row.id)"
                style="width: 60px; height: 32px; line-height: 32px; margin-left: 0 !important;"
            >
              {{ getCommentButtonText(scope.row.id) }}
            </el-button>
            <el-button
                size="small"
                type="primary"
                @click="toggleNotifications(scope.row.id)"
                style="width: 60px; height: 32px; line-height: 32px; margin-left: 0 !important;"
            >
              {{ getNotificationButtonText(scope.row.id) }}
            </el-button>
          </div>
        </template>
      </el-table-column>





    </el-table>

    <!-- 评论展示区域 -->
    <div v-if="showCommentSection && currentCommentEventId"
         style="margin-top: 10px; border: 1px solid #ebeef5; border-radius: 4px; padding: 15px; background-color: #fafafa;">
      <h3>活动评论</h3>
      <div v-if="currentComments && currentComments.length > 0">
        <div
            v-for="(comment, index) in currentComments"
            :key="index"          style="padding: 10px 0; border-bottom: 1px solid #eee;"
        >
          <strong>{{ comment.username }}:</strong>
          <span style="margin-left: 10px;">{{ comment.comment_text }}</span>
        </div>
      </div>
      <div v-else style="color: #909399; font-style: italic; text-align: center; padding: 20px;">
        暂无评论
      </div>
    </div>

    <!-- 通知展示区域 -->
    <div v-if="showNotificationSection && currentNotificationEventId"     style="margin-top: 10px; border: 1px solid #ebeef5; border-radius: 4px; padding: 15px; background-color: #f0f9ff;">
      <h3>活动通知</h3>
      <div v-if="currentNotifications && currentNotifications.length > 0">
        <div
            v-for="(notification, index) in currentNotifications"
            :key="index"        style="padding: 10px 0; border-bottom: 1px solid #eee;"
        >
          <strong>{{ notification.title }}:</strong>
          <span style="margin-left: 10px;">{{ notification.content }}</span>
          <div style="font-size: 12px; color: #909399; margin-top: 5px;">
            {{ formatDate(notification.created_at) }}
          </div>
        </div>
      </div>
      <div v-else style="color: #909399; font-style: italic; text-align: center; padding: 20px;">
        暂无通知
      </div>
    </div>

    <!-- 分页 -->
    <el-pagination
        :current-page="searchObj.current"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="searchObj.limit"
        :total="tableData.total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="onPageChange"
        @size-change="handleSizeChange"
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
            <el-option label="待审核" value="待审核" />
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
import { ref, onMounted, computed } from 'vue'
import {api} from '../api/event_api.js'
import { ElMessageBox, ElMessage } from 'element-plus'
import commentApi from '../api/comment_api.js'
import loginApi from '../api/login_api.js'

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
  // 添加organizer对象
  organizer?: {
    id: number
    username: string
    photo: string | null
    password: string | null
    user_type: string | null
    email: string | null
    phone: string | null
    create_time: string | null
    update_time: string | null
  }
  // 添加通知相关字段
  notifications?: {
    id: number | null
    type: string | null
    title: string
    content: string
    related_event_id: number | null
    sender_id: number | null
    created_at: string
  }[]
  // 添加评论相关字段
  comments?: { comment_text: string, username: string }[]
  showComments?: boolean
}

// 为搜索参数定义一个新的接口
interface SearchParams {
  title: string
  status: string
  organizer_id: string
  organizer: {
    username: string
  }
  location: string
  current: number
  limit: number
}


const searchObj = ref({
  title: '',
  status: '',
  organizer_id: '',
  organizer: {
    username: ''
  },
  location: '',
  current: 1,
  limit: 5
})

const tableData = ref({ data: [] as Event[], total: 0 })
const obj = ref<Event>({} as Event)
const dialogVisible = ref(false)

// 新增评论相关变量
const showCommentSection = ref(false)
const currentCommentEventId = ref<number | null>(null)
const currentComments = ref<{ comment_text: string, username: string }[]>([])

// 获取活动和评论数据
const getPageData = async () => {
  const res = await api.page(searchObj.value);
  tableData.value = { data: res.data, total: res.count };
}

// 初始化
onMounted(async () => {
  await getUserInfo()
  await getPageData()
})

// 查询
const handleQuery = async () => {
  searchObj.value.current = 1;
  await getPageData();
}
// 重置
const handleReset = async () => {
  searchObj.value = {
    title: '',
    status: '',
    organizer_id: '',
    organizer: {
      username: ''
    },
    location: '',
    current: 1,
    limit: searchObj.value.limit // 保持当前的分页大小
  }
  await getPageData()
}


// 分页
const onPageChange = async (page: number) => { searchObj.value.current = page; await getPageData() }
// 处理分页大小变化
const handleSizeChange = async (size: number) => {
  searchObj.value.limit = size;
  searchObj.value.current = 1; // 重置到第一页
  await getPageData();
}


// 编辑 / 新增
const handleAdd = () => { obj.value = {} as Event; dialogVisible.value = true }
const handleEdit = (row: Event) => { obj.value = { ...row }; dialogVisible.value = true }

// 保存
const handleSave = async () => {
  try {
    if (obj.value.id) await api.edit(obj.value)
    else await api.add(obj.value)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    await getPageData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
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


// 获取活动评论
// 获取评论按钮文字
const getCommentButtonText = (eventId: number) => {
  return currentCommentEventId.value === eventId && showCommentSection.value ? '评论' : '评论'
}

// 获取活动评论
const toggleComments = async (eventId: number) => {
  console.log('Toggling comments for event ID:', eventId)

  // 如果点击的是同一个活动且已显示，则隐藏
  if (currentCommentEventId.value === eventId && showCommentSection.value) {
    showCommentSection.value = false
    currentCommentEventId.value = null
    currentComments.value = []
    return
  }

  // 加载评论数据
  try {
    const res = await commentApi.getUserNameAndCommentTextsByEventId(eventId)
    console.log('API Response:', res)

    currentComments.value = res || []
    currentCommentEventId.value = eventId
    showCommentSection.value = true
  } catch (error) {
    ElMessage.error('获取评论失败')
    console.error('Error:', error)
    showCommentSection.value = false
    currentCommentEventId.value = null
    currentComments.value = []
  }
}


//查看通知相关逻辑脚本
const showNotificationSection = ref(false)
const currentNotificationEventId = ref<number | null>(null)
const currentNotifications = ref<{
  id: number | null
  type: string | null
  title: string
  content: string
  related_event_id: number | null
  sender_id: number | null
  created_at: string
}[]>([])

// 获取通知按钮文字
const getNotificationButtonText = (eventId: number) => {
  return currentNotificationEventId.value === eventId && showNotificationSection.value ? '通知' : '通知'
}

// 切换通知显示
const toggleNotifications = (eventId: number) => {
  // 如果点击的是同一个活动且已显示，则隐藏
  if (currentNotificationEventId.value === eventId && showNotificationSection.value) {
    showNotificationSection.value = false
    currentNotificationEventId.value = null
    currentNotifications.value = []
    return
  }

  // 从当前表格数据中找到对应活动的通知
  const event = tableData.value.data.find(e => e.id === eventId)
  if (event && event.notifications) {
    currentNotifications.value = event.notifications
    currentNotificationEventId.value = eventId
    showNotificationSection.value = true
  } else {
    showNotificationSection.value = false
    currentNotificationEventId.value = null
    currentNotifications.value = []
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}



</script>

<style scoped>
</style>
