import arrivalPhoto from '../../assets/product-demo/seaside-stay.webp';
import cleanerPhoto from '../../assets/industries/education.webp';
import repairPhoto from '../../assets/industries/hospitality.webp';
import reservationPhoto from '../../assets/industries/insurance.webp';
import dinnerPhoto from '../../assets/industries/restaurants.webp';
import stockPhoto from '../../assets/industries/retail.webp';
import pointsPhoto from '../../assets/product-demo/red-sweatshirt.jpg';
import carsPhoto from '../../assets/industries/automotive.webp';

export type StoryLanguage = 'en' | 'cn' | 'hk';
export type ServiceStory = (typeof stories)[number];

export const stories = [
  {
    id: 'arrival',
    service: 'airbnb',
    image: arrivalPhoto,
    startsJohn: false,
    title: {
      en: 'Help guests find your door.',
      hk: '帶住客從碼頭\n走到門前。',
      cn: '带客人从码头\n走到门前。',
    },
    label: {
      en: 'Guest guide',
      hk: '入住指南',
      cn: '入住指南',
    },
    body: {
      en: 'John uses your published directions to guide guests from the ferry to the blue gate. At check-in, their private guide reveals the Wi-Fi details.',
      hk: 'John 按照你已發佈的路線，帶住客從碼頭走到藍色大閘。到了入住時間，住客便可在專屬指南查看 Wi-Fi 資料。',
      cn: 'John 按照你已发布的路线，带客人从码头走到蓝色大门。到了入住时间，客人就能在专属指南里查看 Wi-Fi 信息。',
    },
    chat: {
      en: ['Which way from the ferry?', 'Walk past the café. Look for the blue gate.', 'Found it! Thanks for the directions.'],
      hk: ['落咗船點行呀？', '行過咖啡店，搵道藍色大閘就得。', '搵到喇，唔該晒！'],
      cn: ['下船后怎么走？', '经过咖啡店，找那扇蓝色的大门。', '找到了，谢谢！'],
    },
    outcome: {
      en: 'Check-in · 3 pm',
      hk: '入住 · 下午 3 時',
      cn: '入住 · 下午 3 点',
    },
    note: {
      en: 'The private guide link expires at checkout.',
      hk: '住客退房時，專屬指南連結便會失效。',
      cn: '客人退房时，专属指南链接就会失效。',
    },
  },
  {
    id: 'cleaner',
    service: 'airbnb',
    image: cleanerPhoto,
    startsJohn: true,
    title: {
      en: 'Let guests pick a better time.',
      hk: '讓住客選個\n方便的清潔時間。',
      cn: '让客人选个\n方便的清洁时间。',
    },
    label: {
      en: 'Room cleaning',
      hk: '房間清潔',
      cn: '客房保洁',
    },
    body: {
      en: 'A verified guest sends a photo of a spill. With “Handle it for me” enabled, John finds a time your guest can let Maya in to clean.',
      hk: '已核實身份的住客傳來打翻飲品的相片。你已選擇「替我處理」，John 便會聯絡清潔員 Maya，約在住客能親自開門的時間上門。',
      cn: '已验证身份的客人发来饮料洒出的照片。你已选择“替我处理”，John 就会联系保洁员 Maya，约在客人能亲自开门的时间上门。',
    },
    chat: {
      en: ['Our cleaner can come at 2 pm. Will you be in?', 'Could we do 4? I’ll be here to let her in.', 'That works for Maya. She’ll see you at 4.'],
      hk: ['清潔員下晝 2 點可以過嚟，你喺唔喺度？', '可唔可以改 4 點？到時我喺度開門。', 'Maya 話冇問題，4 點見。'],
      cn: ['保洁员下午 2 点能来，你在吗？', '能改到 4 点吗？到时我会在家开门。', 'Maya 说没问题，4 点见。'],
    },
    outcome: {
      en: 'Cleaner booked · 4 pm',
      hk: '已預約清潔 · 下午 4 時',
      cn: '已预约保洁 · 下午 4 点',
    },
    note: {
      en: 'You still approve any fee before John books the visit.',
      hk: '如有費用，John 仍會先取得你批准才預約。',
      cn: '如有费用，John 仍会先征得你的同意再预约。',
    },
  },
  {
    id: 'repair',
    service: 'airbnb',
    image: repairPhoto,
    startsJohn: false,
    title: {
      en: 'You have the final say on fees.',
      hk: '上門費用，\n由你拍板。',
      cn: '上门费用，\n由你决定。',
    },
    label: {
      en: 'Repair visit',
      hk: '上門維修',
      cn: '上门维修',
    },
    body: {
      en: 'The AC is blowing warm air. John gets a quote from your technician. Once you approve the HK$300 call-out fee, John checks when your guest can let them in.',
      hk: '住客反映冷氣不夠凍，John 便向你指定的師傅查詢報價。你批准港幣 300 元上門費後，John 再跟住客確認何時方便開門。',
      cn: '客人反映空调不制冷，John 便向你指定的维修师傅询价。你批准 300 港元上门费后，John 再和客人确认何时方便开门。',
    },
    chat: {
      en: ['The AC is on but it’s blowing warm air.', 'Can you meet the technician at 3 pm?', 'Yes, I’ll be here to let them in.'],
      hk: ['開咗冷氣，但吹出嚟係暖風。', '師傅下晝 3 點嚟，你喺唔喺度？', '喺呀，我會開門畀師傅。'],
      cn: ['空调开着，吹出来的却是热风。', '师傅下午 3 点来，你在吗？', '在的，我会给师傅开门。'],
    },
    outcome: {
      en: 'Visit booked · 3 pm',
      hk: '已預約上門 · 下午 3 時',
      cn: '已预约上门 · 下午 3 点',
    },
    note: {
      en: 'The visit is booked once the guest and technician agree on a time.',
      hk: '住客和師傅雙方確認時間後，預約才生效。',
      cn: '客人和师傅双方确认时间后，预约才生效。',
    },
  },
  {
    id: 'reservation',
    service: 'airbnb',
    image: reservationPhoto,
    startsJohn: false,
    title: {
      en: 'Reply right from the booking.',
      hk: '打開預訂紀錄，\n直接回覆住客。',
      cn: '打开预订记录，\n直接回复客人。',
    },
    label: {
      en: 'Reservation messages',
      hk: '預訂訊息',
      cn: '预订消息',
    },
    body: {
      en: 'A family wonders whether to pack a travel cot. Read their Airbnb messages in JOHN CRM and tell them you’ll have one waiting.',
      hk: '一家人出發前想知道要不要帶旅行嬰兒床。你可以在 JOHN CRM 查看 Airbnb 對話，親自告訴他們你會預備好一張。',
      cn: '一家人出发前想知道要不要带便携婴儿床。你可以在 JOHN CRM 查看 Airbnb 对话，亲自告诉他们你会提前准备好一张。',
    },
    chat: {
      en: ['Is there room for a cot?', 'Yes, I can set one up beside your bed.', 'That would be lovely, thanks!'],
      hk: ['房入面夠唔夠位擺張嬰兒床？', '夠呀，我可以幫你哋擺喺大床旁邊。', '太好喇，唔該晒！'],
      cn: ['房间里放得下婴儿床吗？', '可以，我帮你们放在大床旁边。', '太好了，谢谢！'],
    },
    outcome: {
      en: 'Host replied',
      hk: '房東已回覆',
      cn: '房东已回复',
    },
    note: {
      en: 'An approved Hospitable connection links the conversation to the stay.',
      hk: '連接已獲批准的 Hospitable 帳戶後，即可在預訂紀錄查看對話。',
      cn: '连接已获批准的 Hospitable 账号后，即可在预订记录中查看对话。',
    },
  },
  {
    id: 'dinner',
    service: 'john-crm',
    image: dinnerPhoto,
    startsJohn: false,
    title: {
      en: 'Book a table in one chat.',
      hk: '聊幾句\n就訂好晚餐。',
      cn: '聊几句\n就订好晚餐。',
    },
    label: {
      en: 'Table booking',
      hk: '餐廳訂座',
      cn: '餐厅订座',
    },
    body: {
      en: 'Seven is full, so John offers Emily a table for four at 7:30. She confirms on WhatsApp without waiting for a member of staff.',
      hk: '晚上 7 時已滿座，John 提議 Emily 改訂 7 時半的四人枱。她在 WhatsApp 回覆確認就能訂好，毋須等店員跟進。',
      cn: '晚上 7 点已满座，John 建议 Emily 改订 7 点半的四人桌。她在 WhatsApp 回复确认就能订好，不用等店员跟进。',
    },
    chat: {
      en: ['It’s Emily. Table for four at 7 tonight?', 'Seven’s full. Shall I book 7:30 pm?', 'Yes, please!'],
      hk: ['我係 Emily，今晚 7 點有冇四人枱？', '7 點滿咗，幫你訂 7 點半好嗎？', '好呀，唔該！'],
      cn: ['我是 Emily，今晚 7 点有四人桌吗？', '7 点满了，帮你订 7 点半好吗？', '好，谢谢！'],
    },
    outcome: {
      en: 'Booked · 4 at 7:30 pm',
      hk: '已訂座 · 晚上 7 時半 4 位',
      cn: '已订座 · 晚上 7 点半 4 位',
    },
    note: {
      en: 'Emily can change or cancel her booking in the same chat.',
      hk: 'Emily 也可以在同一個對話更改或取消訂座。',
      cn: 'Emily 也可以在同一个对话里更改或取消预订。',
    },
  },
  {
    id: 'stock',
    service: 'john-crm',
    image: stockPhoto,
    startsJohn: false,
    title: {
      en: 'Set it aside before they set out.',
      hk: '先留好貨，\n顧客不用白行一趟。',
      cn: '先留好货，\n顾客不用白跑一趟。',
    },
    label: {
      en: 'Shop pickup',
      hk: '到店取貨',
      cn: '到店取货',
    },
    body: {
      en: 'John checks stock across your branches and finds two navy jackets in medium at Central. The shopper asks to pick one up after work.',
      hk: 'John 查過各分店的存貨，中環店還有兩件 M 碼深藍色外套。顧客請店員預留一件，方便下班後順道來取。',
      cn: 'John 查过各家门店的库存，中环店还有两件 M 码深蓝色外套。顾客请店员预留一件，方便下班后顺路来取。',
    },
    chat: {
      en: ['Any navy jackets in M for pickup at 5?', 'Central has two. Shall I ask them to hold one?', 'Yes, please. I’ll be there at 5 pm.'],
      hk: ['深藍色外套有冇 M 碼？我 5 點嚟攞。', '中環店有兩件，幫你問下可唔可以留一件？', '好呀，我下晝 5 點去中環店攞。'],
      cn: ['深蓝色外套有 M 码吗？我 5 点来取。', '中环店有两件，帮你问问能不能留一件？', '好的，我下午 5 点去中环店取。'],
    },
    outcome: {
      en: 'Hold confirmed · 5 pm',
      hk: '已預留 · 下午 5 時取貨',
      cn: '已预留 · 下午 5 点取货',
    },
    note: {
      en: 'The shop manager accepts the request before John confirms pickup.',
      hk: '店長接受預留要求後，John 才會向顧客確認取貨安排。',
      cn: '店长接受预留请求后，John 才会向顾客确认取货安排。',
    },
  },
  {
    id: 'points',
    service: 'john-crm',
    image: pointsPhoto,
    startsJohn: true,
    title: {
      en: 'Turn points into a coupon.',
      hk: '在對話中\n用積分換優惠券。',
      cn: '在对话里\n用积分换优惠券。',
    },
    label: {
      en: 'Member rewards',
      hk: '會員獎賞',
      cn: '会员奖励',
    },
    body: {
      en: 'A verified member can see that spending 500 points will bring their balance from 720 to 220. Once they confirm, John sends the coupon link in the chat.',
      hk: '換領前，John 會向已核實身份的會員列明所需的 500 積分，結餘會由 720 減至 220。會員確認後便會收到優惠券連結。',
      cn: '兑换前，John 会向已验证身份的会员说明需要 500 积分，余额会从 720 减至 220。会员确认后就能收到优惠券链接。',
    },
    chat: {
      en: ['Use 500 points for a coupon? Reply CONFIRM L-…D4', 'CONFIRM L-…D4', 'Here’s your coupon. You have 220 points left.'],
      hk: ['用 500 積分換優惠券？請回覆「確認 L-…D4」', '確認 L-…D4', '這是你的優惠券，積分結餘為 220 分。'],
      cn: ['用 500 积分兑换优惠券？请回复“确认 L-…D4”', '确认 L-…D4', '这是你的优惠券，还剩 220 积分。'],
    },
    outcome: {
      en: 'Coupon link sent',
      hk: '已發出優惠券連結',
      cn: '已发送优惠券链接',
    },
    note: {
      en: 'The coupon is valid for 30 days.',
      hk: '優惠券由發出日起計 30 日內有效。',
      cn: '优惠券自发出之日起 30 天内有效。',
    },
  },
  {
    id: 'cars',
    service: 'john-crm',
    image: carsPhoto,
    startsJohn: false,
    title: {
      en: 'Step in when a buyer is ready.',
      hk: '買家選定車款，\n銷售員隨即跟進。',
      cn: '买家有意购买，\n销售团队及时跟进。',
    },
    label: {
      en: 'Car sales',
      hk: '汽車銷售',
      cn: '汽车销售',
    },
    body: {
      en: 'John finds two used hybrid SUVs within budget. When the buyer says they want the blue one, your sales team gets an alert with the original chat.',
      hk: 'John 找到兩架符合預算的二手混能 SUV。買家表示想買藍色那架時，銷售團隊便會收到通知，並可查看原來的對話。',
      cn: 'John 找到两辆符合预算的二手混动 SUV。买家表示想买蓝色那辆时，销售团队就会收到提醒，并可查看原始对话。',
    },
    chat: {
      en: ['Any used hybrid SUVs under HK$200,000?', 'Two fit your budget, one blue and one grey.', 'I’d like to buy the blue one.'],
      hk: ['有冇 20 萬港紙以下嘅二手混能 SUV？', '有兩架啱你預算，一架藍色，一架灰色。', '我想買藍色嗰架。'],
      cn: ['有 20 万港元以内的二手混动 SUV 吗？', '有两辆符合预算，一辆蓝色，一辆灰色。', '我想买蓝色那辆。'],
    },
    outcome: {
      en: 'Sales alerted',
      hk: '已通知銷售團隊',
      cn: '已通知销售团队',
    },
    note: {
      en: 'Your team can follow up without asking the buyer to start over.',
      hk: '銷售員可接着對話跟進，買家毋須再講一次要求。',
      cn: '销售顾问可以接着对话跟进，买家无需重复自己的需求。',
    },
  },
] as const;
