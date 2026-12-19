import {
  Bell, BookOpen, CalendarCheck, CalendarDays, CarFront, ChefHat, ClipboardCheck, ConciergeBell,
  FileText, Gift, Handshake, HeartPulse, House, KeyRound, MessageCircle, Package, QrCode,
  ShieldCheck, ShoppingBag, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import retail from '../../assets/industries/retail.webp';
import restaurants from '../../assets/industries/restaurants.webp';
import diningRoom from '../../assets/industries/dining-room.webp';
import hospitality from '../../assets/industries/hospitality.webp';
import healthcare from '../../assets/industries/healthcare.webp';
import insurance from '../../assets/industries/insurance.webp';
import education from '../../assets/industries/education.webp';
import automotive from '../../assets/industries/automotive.webp';
import blazer from '../../assets/industries/blazer.webp';
import pasta from '../../assets/industries/pasta.webp';
import type { IndustrySlug } from './catalog';

// English, Simplified Chinese, Traditional Chinese, in the same order as Services.
type Copy = [string, string, string];
export type IndustryScene = { icon: LucideIcon; label: Copy; description: Copy };
export type IndustryContent = {
  image: string;
  backdrop?: string;
  alt: Copy;
  description: Copy;
  intro: Copy;
  notification: { title: Copy; detail: Copy; photo?: string };
  storyTitle: Copy;
  initial?: 0 | 1 | 2;
  scenes: [IndustryScene, IndustryScene, IndustryScene];
  action: { label: Copy; href: string };
  note?: Copy;
};

export const INDUSTRY_CONTENT: Record<IndustrySlug, IndustryContent> = {
  retail: {
    image: retail,
    alt: ['A shopper choosing a linen blazer in a sunlit boutique', '顾客在阳光明媚的服装店挑选亚麻西装', '顧客在陽光明媚的服裝店挑選亞麻西裝'],
    description: ['Manage clothing reservations, check stock across stores and share member offers on WhatsApp with JOHN CRM.', '用 JOHN CRM 处理服装预留、查询各店库存，并通过 WhatsApp 发送会员优惠。', '用 JOHN CRM 處理服裝預留、查詢各店存貨，並透過 WhatsApp 傳送會員優惠。'],
    intro: ['Find the right size, put it aside and give customers a reason to return.', '找到合适的尺码，为顾客预留心仪单品，再送上专属回店优惠。', '找到合適的尺碼，為顧客預留心儀貨品，再送上專屬回店優惠。'],
    notification: { title: ['Linen blazer', '亚麻西装', '亞麻西裝'], detail: ['Size M reserved at Central', '中环店已预留 M 码', '中環店已預留 M 碼'], photo: blazer },
    storyTitle: ['Ready for collection.', '到店就能取货。', '到店就能取貨。'],
    scenes: [
      { icon: ShoppingBag, label: ['Reservations', '商品预留', '貨品預留'], description: ['Hold an item and tell the customer when it’s ready.', '店员确认预留后，顾客就会收到取货通知。', '店員確認預留後，顧客便會收到取貨通知。'] },
      { icon: Package, label: ['Shop inventory', '门店库存', '分店存貨'], description: ['Check sizes across stores and flag low stock.', '按尺码查看各店库存，缺货前及时通知店员。', '按尺碼查看各店存貨，在缺貨前通知店員。'] },
      { icon: Gift, label: ['Member offers', '会员优惠', '會員優惠'], description: ['Send a WhatsApp offer based on past purchases and points.', '根据积分和购买记录，通过 WhatsApp 发送优惠券。', '按積分和購買紀錄，透過 WhatsApp 傳送優惠券。'] },
    ],
    action: { label: ['Explore automations', '探索自动化', '探索自動化'], href: '/product/automations/' },
  },
  restaurants: {
    image: restaurants,
    backdrop: diningRoom,
    alt: ['A waiter serving fresh pasta to a candlelit table', '服务员为烛光下的餐桌送上意面', '侍應為燭光下的餐桌送上意粉'],
    description: ['Connect QR table orders, kitchen displays and table service with JOHN CRM Enterprise for restaurants in Australia and Hong Kong.', '澳大利亚和香港的餐厅可用 JOHN CRM 企业版连接扫码点餐、厨房显示屏和上菜流程。', '澳洲及香港的餐廳可用 JOHN CRM 企業版連接掃碼落單、廚房顯示屏及上菜流程。'],
    intro: ['Take orders at the table and follow each plate through the kitchen.', '从餐桌点单到厨房出餐，随时掌握每道菜的进度。', '從餐桌落單到廚房出餐，隨時掌握每道菜的進度。'],
    notification: { title: ['Table 8', '8 号桌', '8 號枱'], detail: ['2 dishes ready to serve', '两道菜可以上桌', '兩道菜可以上枱'], photo: pasta },
    storyTitle: ['From table to kitchen.', '从餐桌到厨房。', '從餐桌到廚房。'],
    initial: 1,
    scenes: [
      { icon: QrCode, label: ['Table ordering', '餐桌点单', '餐桌落單'], description: ['Guests order by QR code. Staff can add to the same order.', '顾客扫码点餐，服务员也能为同一桌加菜。', '客人掃碼落單，侍應也可為同一枱加單。'] },
      { icon: ChefHat, label: ['Kitchen display', '厨房显示屏', '廚房顯示屏'], description: ['See incoming tickets and mark each dish as it leaves the pass.', '查看新订单，每道菜出餐时即可标记完成。', '查看新訂單，每道菜出餐時即可標記完成。'] },
      { icon: ConciergeBell, label: ['Table service', '上菜', '上菜'], description: ['See what’s ready and mark each table served.', '查看已备好的菜品，送到对应餐桌后确认上菜。', '查看備好的菜式，送到相應餐枱後確認上菜。'] },
    ],
    action: { label: ['Explore Kitchens', '了解餐厅厨房', '了解餐廳廚房'], href: '/services/kitchens/' },
    note: ['Enterprise only in Australia and Hong Kong.', '仅面向澳大利亚和香港的企业版客户。', '只限澳洲及香港的企業版客戶。'],
  },
  hospitality: {
    image: hospitality,
    alt: ['Linen curtains opening onto the pool and sea at a holiday home', '度假屋的亚麻窗帘外是泳池和大海', '度假屋的亞麻窗簾外是泳池和大海'],
    description: ['Manage Airbnb calendar availability, private house guides and guest requests in the JOHN CRM hospitality workspace.', '在 JOHN CRM 住宿工作区管理 Airbnb 空房日期、私人入住指南及住客请求。', '在 JOHN CRM 住宿工作區管理 Airbnb 空房日期、私人入住指南及住客要求。'],
    intro: ['Manage Airbnb stays, share a private guide and help guests settle in.', '管理 Airbnb 住宿，分享专属指南，让住客轻松入住。', '管理 Airbnb 住宿，分享專屬指南，讓住客輕鬆入住。'],
    notification: { title: ['Harbour House', '海湾小屋', '海灣小屋'], detail: ['Guest guide ready for check-in', '入住指南已备好', '入住指南已備妥'], photo: '/services/images/villa.small.webp' },
    storyTitle: ['From check-in to checkout.', '从入住到退房。', '從入住到退房。'],
    scenes: [
      { icon: CalendarDays, label: ['Stay calendar', '住宿日历', '住宿日曆'], description: ['Check busy dates. Airbnb calendars omit names and messages.', '查看各房源的已占用日期。Airbnb 日历不含住客姓名或消息。', '查看各房源的已佔用日期。Airbnb 日曆不含住客姓名或訊息。'] },
      { icon: House, label: ['House guides', '入住指南', '入住指南'], description: ['Share directions and Wi-Fi. Access ends at checkout.', '抵达前分享路线，入住后提供 Wi-Fi 详情。退房时私人访问权限自动结束。', '抵達前分享路線，入住後提供 Wi-Fi 詳情。退房時私人存取權限自動結束。'] },
      { icon: MessageCircle, label: ['Guest requests', '住客请求', '住客要求'], description: ['Track guest questions and repairs with your co-hosts.', '与合作房东一起跟进住客问题和维修，完成后标记为已解决。', '與合作房東一起跟進住客問題及維修，完成後標記為已解決。'] },
    ],
    action: { label: ['Explore Airbnb', '了解 Airbnb', '了解 Airbnb'], href: '/services/airbnb/' },
    note: ['Reservation messages require an approved Hospitable connection.', '收发预订消息需要已获批准的 Hospitable 连接。', '收發預訂訊息需要已獲批准的 Hospitable 連接。'],
  },
  healthcare: {
    image: healthcare,
    alt: ['A doctor welcoming a patient into a clinic', '医生在诊所接待患者', '醫生在診所接待病人'],
    description: ['Connect JOHN CRM to your existing database to match clinic services, manage appointment requests and share visit details.', '将 JOHN CRM 连接到现有数据库，匹配门诊服务、管理预约请求并分享就诊详情。', '將 JOHN CRM 連接至現有資料庫，配對診所服務、管理預約要求及分享應診詳情。'],
    intro: ['Help patients find a doctor, request a time and prepare for their visit.', '帮助患者查找医生、预约时间并做好就诊准备。', '協助病人尋找醫生、預約時間及準備應診。'],
    notification: { title: ['Appointment confirmed', '预约已确认', '預約已確認'], detail: ['Dr Chan · Thursday, 10:30 am', '陈医生 · 周四上午 10:30', '陳醫生 · 星期四上午 10:30'] },
    storyTitle: ['A smoother clinic visit.', '就诊更顺畅。', '應診更順暢。'],
    initial: 1,
    scenes: [
      { icon: HeartPulse, label: ['Doctor matching', '医生匹配', '醫生配對'], description: ['Match each service to a doctor in your clinic directory.', '按诊所的医生名录和分配规则，为每项服务匹配医生。', '按診所的醫生名錄及分配規則，為每項服務配對醫生。'] },
      { icon: CalendarCheck, label: ['Appointments', '预约管理', '預約管理'], description: ['Let patients pick a time for the clinic to confirm.', '提供可预约时段，将请求发送给诊所确认。', '提供可預約時段，將要求傳送至診所確認。'] },
      { icon: BookOpen, label: ['Visit guide', '就诊指南', '應診指南'], description: ['Answer WhatsApp questions using approved clinic details.', '根据诊所核准的资料，在 WhatsApp 解答就诊问题。', '根據診所核准的資料，在 WhatsApp 解答應診問題。'] },
    ],
    action: { label: ['Explore JOHN CRM', '了解 JOHN CRM', '了解 JOHN CRM'], href: '/services/john-crm/' },
  },
  insurance: {
    image: insurance,
    alt: ['A couple reviewing a policy on their phone at home', '一对伴侣在家用手机查看保单', '一對伴侶在家用手機查看保單'],
    description: ['Use approved policy documents to answer WhatsApp questions, compare plans and connect customers to an insurance agent with JOHN CRM.', '通过 JOHN CRM 使用核准的保单资料解答 WhatsApp 咨询、比较计划并转接保险专员。', '透過 JOHN CRM 使用核准的保單資料解答 WhatsApp 查詢、比較計劃及轉接保險專員。'],
    intro: ['Answer policy questions and bring in an agent when a customer wants a quote.', '解答保单疑问，在客户需要报价时转接保险专员。', '解答保單疑問，在客戶需要報價時轉接保險專員。'],
    notification: { title: ['Quote requested', '已申请报价', '已申請報價'], detail: ['Travel cover · Agent notified', '旅游保障 · 已通知专员', '旅遊保障 · 已通知專員'] },
    storyTitle: ['From question to quote.', '从咨询到报价。', '從查詢到報價。'],
    scenes: [
      { icon: FileText, label: ['Policy questions', '保单咨询', '保單查詢'], description: ['Answer WhatsApp questions from approved policy documents.', '按团队核准的文件，在 WhatsApp 解答常见问题。', '按團隊核准的文件，在 WhatsApp 解答常見問題。'] },
      { icon: ShieldCheck, label: ['Plan comparison', '计划比较', '計劃比較'], description: ['Compare trip types and cover periods side by side.', '并排列出产品目录中各个方案的差异。', '並排列出產品目錄中各個計劃的差異。'] },
      { icon: Handshake, label: ['Agent handover', '转接专员', '轉接專員'], description: ['Pass the plan and conversation to an agent for a quote.', '将所选计划和对话交给专员，提供个人报价。', '將所選計劃及對話交給專員，提供個人報價。'] },
    ],
    action: { label: ['Explore John AI', '了解 John AI', '了解 John AI'], href: '/product/john-ai/' },
  },
  education: {
    image: education,
    alt: ['Students studying in a quiet, sunlit classroom', '学生在阳光明媚的教室里学习', '學生在陽光明媚的課室裏學習'],
    description: ['Send lesson reminders, timetable changes and payment updates to students and teachers on WhatsApp with JOHN CRM.', '使用 JOHN CRM 通过 WhatsApp 向师生发送课程提醒、课表变更和缴费通知。', '使用 JOHN CRM 透過 WhatsApp 向師生傳送課堂提醒、課表更改及繳費通知。'],
    intro: ['Keep teachers and students up to date when classes move or fees are due.', '课程调整或学费到期时，及时通知老师和学生。', '課堂調動或學費到期時，及時通知老師和學生。'],
    notification: { title: ['Lesson reminder sent', '已发送课程提醒', '已傳送課堂提醒'], detail: ['English · Room 3 · 4 pm', '英语 · 3 号教室 · 下午 4 时', '英語 · 3 號課室 · 下午 4 時'] },
    storyTitle: ['One timetable for everyone.', '师生共享一份课表。', '師生共用一份課表。'],
    scenes: [
      { icon: Users, label: ['Teacher schedule', '教师课表', '教師課表'], description: ['Show each teacher today’s classes, rooms and times.', '让老师每天查看当天的课程、教室和上课时间。', '讓老師每天查看當天的課堂、課室及上課時間。'] },
      { icon: Bell, label: ['Class reminders', '上课提醒', '上課提醒'], description: ['Send class times and room changes on WhatsApp.', '在 WhatsApp 提醒学生上课，教室变动时及时更新。', '在 WhatsApp 提醒學生上課，課室調動時及時更新。'] },
      { icon: Wallet, label: ['Fee reminders', '缴费提醒', '繳費提醒'], description: ['Stop reminders as soon as your billing system records payment.', '到期前安排缴费提醒，账单系统记录付款后自动停止。', '到期前安排繳費提醒，帳單系統記錄付款後自動停止。'] },
    ],
    action: { label: ['Explore automations', '探索自动化', '探索自動化'], href: '/product/automations/' },
  },
  automotive: {
    image: automotive,
    alt: ['A deep teal SUV in a sunlit showroom', '阳光照进展厅里的一辆深青色 SUV', '陽光照進陳列室裏的一輛深青色 SUV'],
    description: ['Connect showroom enquiries to your vehicle catalogue, arrange test drives and share trade-in requests with the sales team in JOHN CRM.', '用 JOHN CRM 连接展厅咨询和车型目录、预约试驾，并将置换申请交给销售团队。', '用 JOHN CRM 連接陳列室查詢及車款目錄、預約試駕，並將換車要求交給銷售團隊。'],
    intro: ['Help buyers compare cars, plan a test drive and talk to your showroom team.', '帮助买家比较车型、安排试驾，并联系展厅销售团队。', '協助買家比較車款、安排試駕，並聯絡陳列室銷售團隊。'],
    notification: { title: ['Test drive booked', '已预约试驾', '已預約試駕'], detail: ['Summit Hybrid · Sunday, 2 pm', 'Summit 混动版 · 周日下午 2 时', 'Summit 混能版 · 星期日下午 2 時'] },
    storyTitle: ['From shortlist to showroom.', '从选车到试驾。', '從選車到試駕。'],
    scenes: [
      { icon: CarFront, label: ['Vehicle finder', '查找车型', '尋找車款'], description: ['Match buyers to cars by seats, drivetrain and features.', '按买家的座位数、驱动方式和配置需求，从目录中筛选车型。', '按買家的座位數、驅動方式及配備要求，從目錄中篩選車款。'] },
      { icon: KeyRound, label: ['Test drives', '试驾预约', '試駕預約'], description: ['Let buyers pick a time for the showroom to confirm.', '提供可选时段，请展厅确认试驾预约。', '提供可選時段，請陳列室確認試駕預約。'] },
      { icon: ClipboardCheck, label: ['Trade-ins', '旧车置换', '換車估價'], description: ['Send car details to a sales advisor for a valuation.', '将车辆资料交给销售顾问，方便提前准备估价。', '將車輛資料交給銷售顧問，方便預先準備估價。'] },
    ],
    action: { label: ['Try WebChat', '体验 WebChat', '體驗 WebChat'], href: '/webchat/' },
  },
};
