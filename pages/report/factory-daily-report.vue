<!-- 页面 -->
 <template>
  <view class="factory-daily-report">
    <!-- components/report-table.vue 这个公共外壳组件，里面封装了报表的查询条件、标题、表格等,-->
    <!-- defineProps可以接收columns\dataSource\rowkey(默认值是id，表格渲染多行的时候，考每行数据里的id区分每一行，所以后续我们的数据每一行都要带上id)所以标签上可以写这三个参数 -->
    <!-- reportTableRef 子组件内部defineExpose暴露了 restorePortrait 方法，用于切换横屏竖屏 -->
    <report-table
      ref="reportTableRef" 
      :columns="columns"
      :data-source = "tableData"
      row-key="id"

    >

  <!-- 报表标题插槽 -->
    <template #name>
      <view class = "report-title">全厂生产日报</view>
    </template>

    <!-- 报表搜索区插槽 -->
    <template #search>
      <!-- 引入子组件 report-date-range-query，使用标签 <report-date-range-query> -->
      <report-date-range-query
      :start-date="query.startDate"
      :end-date="query.endDate"
      @change="handleDateChange"
      />
    </template>

    </report-table>
  </view>
 </template>

<script setup>  
import { ref } from 'vue';
import ReportDateRangeQuery from './components/report-date-range-query.vue';
// 文件名是report-table.vue，导入变量名习惯大驼峰 ReportTable，导入后模板里才能写 <report-table>（小写横线格式，Vue 自动转换）；
import ReportTable from './components/report-table.vue';
import {MOCK_DEFAULT_DATE,FACTORY_DAILY_COLUMNS} from './utils/factory-daily-columns.js';
import {buildFactoryDailyMockRows} from './utils/factory-daily-report-mock.js';

//1.表头
const columns = FACTORY_DAILY_COLUMNS;

// 2. 表格外壳 ref（横屏返回会用到）
const reportTableRef = ref(null);

/** 查询条件：后续可扩展 dimension、orgCode 等字段 */
// 3. 查询条件
//父组件自己的仓库，父初始化仓库query
const query = ref({
  startDate:  MOCK_DEFAULT_DATE,//默认查询日期，这个其实获得的是query.startDate = '2026-07-20'  通过 :start-date="query.startDate" 传给子 props.startDate 子组件日期框默认显示：2026-07-20
  endDate: MOCK_DEFAULT_DATE, 
});

// 4. 表格数据（页面打开时就生成）
// buildFactoryDailyMockRows 函数，接收传入的查询日期date 
//这里的tableData就是上面一大坨4个对象组成的数组
//如果想使用tableData里面的数据就是tableData.value 拿到完整数组
const tableData = ref(buildFactoryDailyMockRows(query.value.startDate));


// 4. 查询变了 → 重新加载数据
//父的 handleDateChange 收到消息，更新自己仓库 query
//父组件监听子组件发出来的 change 事件，一旦收到，立刻执行 handleDateChange
//{startDate, endDate}匹配的是子emit传过来的参数
const handleDateChange = ({startDate, endDate}) => {
  query.value.startDate = startDate
  query.value.endDate = endDate
}

// 单独抽取加载表格函数，点击查询执行
const loadTableData = () => {
  // 使用query里面最新日期重新生成数据
  tableData.value = buildFactoryDailyMockRows(query.value.startDate);
}
</script>
