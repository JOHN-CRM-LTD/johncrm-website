import type { LanguageCode } from '../translations/language';

type Exchange = readonly [question: string, answer: string];
type Story = { id: string } & Record<LanguageCode, {
  label: string;
  exchanges: readonly [Exchange, Exchange, Exchange];
}>;

// Illustrative conversations only. No customer data, lookups or live reservations.
export const stories = [
  {
    id: 'fashion',
    EN: {
      label: 'Fashion',
      exchanges: [
        ['Do you have the red sweatshirt in medium?', 'Yes! There are two left at our Central store.'],
        ['Can you hold one? I finish work at 6.', 'We’re open until 8 pm. Shall I reserve one for 7 pm?'],
        ['Yes, please. Put it under Sam.', 'All set, Sam! Your red sweatshirt in medium is reserved for 7 pm at Central.'],
      ],
    },
    CN: {
      label: '服装店',
      exchanges: [
        ['这款红色卫衣还有 M 码吗？', '有的！中环店还剩两件。'],
        ['能帮我留一件吗？我六点才下班。', '我们营业到晚上八点。要帮你预留一件，七点来取吗？'],
        ['好的，麻烦登记 Sam。', 'Sam，已经帮你预留了一件红色 M 码卫衣，晚上七点到中环店取就可以了。'],
      ],
    },
    HK: {
      label: '時裝店',
      exchanges: [
        ['呢件紅色衛衣仲有冇 M 碼？', '有呀！中環店仲有兩件。'],
        ['可唔可以幫我留一件？我六點先放工。', '我哋開到夜晚八點。不如幫你留一件，七點嚟拎？'],
        ['好呀，留名 Sam。', 'Sam，幫你留咗件紅色 M 碼衛衣喇！夜晚七點嚟中環店拎就得。'],
      ],
    },
  },
  {
    id: 'airbnb',
    EN: {
      label: 'Airbnb',
      exchanges: [
        ['Our flight lands at 10 pm. Can we still check in?', 'Yes. You can let yourself in with the keypad any time after 3 pm.'],
        ['We’ll have a pram. Is there a way in without stairs?', 'Use the garden entrance. The lift there goes straight to your floor.'],
        ['Can we leave our bags after checkout?', 'Of course. Checkout is at 11 am, and the luggage room is open until 6 pm.'],
      ],
    },
    CN: {
      label: 'Airbnb',
      exchanges: [
        ['我们的航班晚上十点才落地，还能入住吗？', '可以。下午三点后随时可以用密码锁自助入住。'],
        ['我们推着婴儿车，怎么走不用爬楼梯？', '从花园入口进来，那里的电梯可以直达你住的楼层。'],
        ['退房后可以寄存行李吗？', '当然可以。上午十一点退房，行李房开放到下午六点。'],
      ],
    },
    HK: {
      label: 'Airbnb',
      exchanges: [
        ['我哋班機夜晚十點先到，仲可唔可以入住？', '可以呀！下晝三點之後，隨時都可以用密碼鎖自助入住。'],
        ['我哋推住 BB 車，點行可以唔使上樓梯？', '由花園入口入嚟，嗰度有升降機直達你住嗰層。'],
        ['退房之後可唔可以寄存行李？', '可以呀！朝早十一點退房，行李房開到下晝六點。'],
      ],
    },
  },
  {
    id: 'dealer',
    EN: {
      label: 'Car dealers',
      exchanges: [
        ['Which SUVs have seven seats and a hybrid option?', 'The Coast and the Summit. Only the Summit also has all-wheel drive.'],
        ['Can I test-drive the Summit on Sunday?', 'We’re open from 10 am to 5 pm on Sunday. Does 11 am or 2 pm suit you?'],
        ['2 pm, please. Can I bring my trade-in?', 'You’re booked for Sunday at 2 pm. We can value your car while you drive.'],
      ],
    },
    CN: {
      label: '汽车经销商',
      exchanges: [
        ['哪些 SUV 有七座混动版？', 'Coast 和 Summit 都有，其中只有 Summit 还配备了四驱系统。'],
        ['周日能试驾 Summit 吗？', '周日营业时间是上午十点到下午五点。上午十一点还是下午两点方便？'],
        ['下午两点吧。能开旧车过来做置换估价吗？', '已帮你约好周日下午两点。你试驾的时候，我们可以给旧车估价。'],
      ],
    },
    HK: {
      label: '車行',
      exchanges: [
        ['邊款 SUV 有七座混能版？', 'Coast 同 Summit 都有，當中得 Summit 有四驅。'],
        ['星期日可唔可以試駕 Summit？', '星期日我哋朝早十點開到下晝五點。朝早十一點定下晝兩點方便？'],
        ['下晝兩點啦。可唔可以揸埋舊車嚟估價？', '幫你約咗星期日下晝兩點喇！你試車嗰陣，我哋可以幫你架舊車估價。'],
      ],
    },
  },
] as const satisfies readonly Story[];

export function nextExchange({ story, turn }: { story: number; turn: number }) {
  return turn + 1 < stories[story].EN.exchanges.length
    ? { story, turn: turn + 1 }
    : { story: (story + 1) % stories.length, turn: 0 };
}
