export type KitchenId = (typeof kitchenStories)[number]['id'];

export const kitchenStories = [
  {
    id: 'menu',
    service: 'kitchens',
    label: { en: 'Menu advice', hk: '餐牌推介', cn: '菜品推荐' },
    title: {
      en: 'Show guests what’s\non the menu.',
      hk: '想知有咩食？\n先睇相再揀。',
      cn: '先看菜品照片，\n再决定吃什么。',
    },
    body: {
      en: 'A diner wants a vegetarian lunch. John checks today’s menu, recommends the mushroom tagliatelle and sends a photo when she asks.',
      hk: '客人午餐想吃素。John 查看今天的餐牌，推介蘑菇寬麵，並按客人要求傳送相片。',
      cn: '客人午餐想吃素。John 查看当天的菜单，推荐蘑菇宽面，还按客人的要求发了菜品照片。',
    },
    note: {
      en: 'Your team sets the price, availability and dietary labels John uses.',
      hk: 'John 會按店員設定的價錢、供應情況和飲食標籤作推介。',
      cn: 'John 会根据店员设置的价格、供应情况和饮食标签来推荐菜品。',
    },
  },
  {
    id: 'table',
    service: 'kitchens',
    label: { en: 'Table ordering', hk: '餐枱落單', cn: '堂食点餐' },
    title: {
      en: 'Two ways to order.\nOne bill.',
      hk: '兩種落單方式，\n同一張帳單。',
      cn: '两种点餐方式，\n同一张账单。',
    },
    body: {
      en: 'The guests at Table 8 scan a QR code to order starters and pasta. Their waiter uses a tablet to add a bottle of sparkling water.',
      hk: '8 號枱的客人掃碼點了前菜和意粉。侍應再用平板電腦替他們加一樽有氣水。',
      cn: '8 号桌的客人扫码点了前菜和意面。服务员再用平板电脑帮他们加一瓶气泡水。',
    },
    note: {
      en: 'Both orders appear on the same bill, ready for checkout.',
      hk: '兩次落單的項目都列在同一張帳單上，一次過結帳。',
      cn: '两次点的餐都列在同一张账单上，方便一起结账。',
    },
  },
  {
    id: 'pass',
    service: 'kitchens',
    label: { en: 'Serving in stages', hk: '分批上菜', cn: '分批上菜' },
    title: {
      en: 'Serve the starters\nwhile they’re hot.',
      hk: '前菜一做好，\n就可以趁熱上枱。',
      cn: '前菜做好了，\n就趁热上桌。',
    },
    body: {
      en: 'The chef marks two plates of bruschetta ready. The waiter sees exactly what to take to Table 8 while the pasta cooks.',
      hk: '廚師將兩份番茄多士標記為可以上菜。意粉還在煮，侍應已知道要先把哪兩碟送到 8 號枱。',
      cn: '厨师将两份番茄吐司标为可以上菜。意面还在煮，服务员就知道要先把哪两道菜送到 8 号桌。',
    },
    note: {
      en: 'With waiter handoff enabled, one tap marks just the starters as delivered.',
      hk: '啟用侍應交接功能後，輕按一下就可單獨確認前菜已送達。',
      cn: '启用服务员交接功能后，轻点一下即可单独确认前菜已送达。',
    },
  },
  {
    id: 'pickup',
    service: 'kitchens',
    label: { en: 'Counter pickup', hk: '外賣自取', cn: '外卖自取' },
    title: {
      en: 'Order ahead.\nPay at pickup.',
      hk: '預先落單，\n取餐時付款。',
      cn: '提前下单，\n取餐时付款。',
    },
    body: {
      en: 'A guest orders lunch through your pickup link. Their phone shows a 20-minute estimate, then updates when #57 is ready to collect.',
      hk: '客人經自取連結訂午餐，手機顯示預計需時 20 分鐘。到 57 號餐準備好，畫面便會顯示可以取餐。',
      cn: '客人通过自取链接订午餐，手机显示预计需要 20 分钟。57 号餐做好后，页面就会显示可以取餐。',
    },
    note: {
      en: 'At the counter, staff match the number on the ticket and take payment.',
      hk: '店員在櫃枱核對取餐號碼後收款。',
      cn: '店员在柜台核对取餐号后收款。',
    },
  },
] as const;
