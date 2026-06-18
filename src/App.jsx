import React, { useState, useMemo } from "react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from "recharts";

/* ───────────────────────── 设计令牌 / Design tokens ─────────────────────────
   主题：静水深流 —— 夜色中的静水，被一线鎏金点亮。
   深潭墨色作底，鎏金为唯一强调色，留白克制。
*/
const C = {
  ink: "#15201E",
  panel: "#1F302C",
  panelHi: "#2A3D38",
  paper: "#F3EFE7",
  cream: "#FBFAF5",
  gold: "#B28A4C",
  goldSoft: "#CBA86A",
  sage: "#7E8F7C",
  mute: "#9AA69D",
  faint: "#6E7A72",
  line: "rgba(178,138,76,0.22)",
  lineSoft: "rgba(243,239,231,0.10)",
};

const SERIF = `"Noto Serif SC","Songti SC","STSong","Source Han Serif SC",serif`;
const SANS = `"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif`;

/* ───────────────────────── 科目元数据 ───────────────────────── */
const SUBJECTS = {
  语文: { group: "文科", order: 1 },
  历史: { group: "文科", order: 2 },
  地理: { group: "文科", order: 3 },
  哲学: { group: "文科", order: 4 },
  数学: { group: "理科", order: 5 },
  物理: { group: "理科", order: 6 },
  化学: { group: "理科", order: 7 },
  生物: { group: "理科", order: 8 },
  英语: { group: "语言", order: 9 },
};

const GROUP_COLOR = { 文科: C.goldSoft, 理科: C.sage, 语言: "#9C8FB0" };

/* 每个科目的"立即可以开始"的第一步建议 */
const FIRST_STEP = {
  语文: "每周精读两篇短文，各写一段两百字的读后感——把「读懂」和「说清」分开练。",
  历史: "先拉一条世界近现代史的时间线，建立框架，再往里填人物和事件。",
  地理: "用一张世界地图配合纪录片，先建立「在哪里、为什么在那里」的直觉。",
  哲学: "从一本入门书入手（如《苏菲的世界》），把哲学问题当故事来读。",
  数学: "从初中三章开始：分数与百分比、一元一次方程、面积与图形，每天三十分钟。",
  物理: "先吃透三个核心：力、运动、能量，全部用身体和生活里的例子去理解。",
  化学: "从元素、分子、化学反应三个基础概念入手，先建立「物质会变」的图景。",
  生物: "从人体、细胞、遗传三块切入——这是最贴近直觉、最容易上手的理科。",
  英语: "延续你正在用的词汇工具，每天加一段英文朗读，让「会读」变成「会说」。",
};

/* 能力维度说明 */
const APT_LABEL = {
  逻辑: "逻辑推理",
  量化: "数量与计算",
  空间: "空间与图形",
  语言: "语言与表达",
  抽象: "抽象与思辨",
  常识: "知识与积累",
};
const APT_NOTE = {
  逻辑: "能从已知推出未知——学任何学科的底层引擎。",
  量化: "对数字、比例、变化的敏感度，理科的入口。",
  空间: "对形状、结构、位置的直觉——舞者往往很强。",
  语言: "理解与组织语言的能力，文科的主轴。",
  抽象: "处理看不见、摸不着的概念，哲学与高等数理的门槛。",
  常识: "已经积累的事实性知识，可以靠时间补足。",
};

/* ───────────────────────── 题库（35 题） ─────────────────────────
   d = 难度(1-3，也作权重)，apt = 主要能力维度
*/
const QUESTIONS = [
  // 语文
  { id: "l1", subject: "语文", d: 1, apt: "语言", q: "成语「画蛇添足」的意思，最接近下面哪一个？", options: ["雪上加霜", "多此一举", "锦上添花", "一举两得"], answer: 1, note: "画蛇添足指做了多余的事，反而坏了原本的好——即「多此一举」。" },
  { id: "l2", subject: "语文", d: 2, apt: "语言", q: "下面哪一句使用了「比喻」的修辞？", options: ["今天天气很好。", "她的舞姿像流水一样柔美。", "他跑得很快。", "会议明天开始。"], answer: 1, note: "「像流水一样」把舞姿比作流水，是典型的比喻。" },
  { id: "l3", subject: "语文", d: 2, apt: "常识", q: "中国古典小说《红楼梦》的作者是谁？", options: ["曹雪芹", "罗贯中", "施耐庵", "吴承恩"], answer: 0, note: "《红楼梦》作者曹雪芹；另三位分别写《三国》《水浒》《西游》。" },
  { id: "l4", subject: "语文", d: 3, apt: "抽象", q: "「纸上得来终觉浅，绝知此事要躬行」这两句强调的是什么？", options: ["读书没有用", "亲身实践的重要性", "天赋比努力重要", "要多读书少做事"], answer: 1, note: "陆游此句：书本上学来的终归浅薄，真正弄懂要亲身去做——实践第一。" },
  // 历史
  { id: "h1", subject: "历史", d: 1, apt: "常识", q: "中国历史上第一个统一的中央集权王朝是？", options: ["汉朝", "秦朝", "唐朝", "周朝"], answer: 1, note: "公元前221年秦统一六国，是第一个中央集权王朝。" },
  { id: "h2", subject: "历史", d: 2, apt: "常识", q: "第二次世界大战大约结束于哪一年？", options: ["1918", "1939", "1945", "1950"], answer: 2, note: "1939年爆发，1945年结束。1918是一战结束。" },
  { id: "h3", subject: "历史", d: 2, apt: "逻辑", q: "下列事件中，发生时间最早的是？", options: ["互联网普及", "第一次世界大战", "工业革命", "人类登月"], answer: 2, note: "工业革命(18世纪)→一战(1914)→登月(1969)→互联网普及(1990s+)。" },
  { id: "h4", subject: "历史", d: 3, apt: "常识", q: "欧洲「文艺复兴」最主要起源于哪个国家？", options: ["法国", "意大利", "英国", "德国"], answer: 1, note: "文艺复兴起源于14世纪的意大利（佛罗伦萨等地）。" },
  // 地理
  { id: "g1", subject: "地理", d: 1, apt: "常识", q: "阿拉伯联合酋长国的首都是？", options: ["迪拜", "阿布扎比", "沙迦", "多哈"], answer: 1, note: "首都是阿布扎比；迪拜是最大城市但不是首都。" },
  { id: "g2", subject: "地理", d: 1, apt: "常识", q: "地球上面积最大的海洋是？", options: ["大西洋", "印度洋", "太平洋", "北冰洋"], answer: 2, note: "太平洋面积最大，约占地球海洋的一半。" },
  { id: "g3", subject: "地理", d: 2, apt: "逻辑", q: "赤道附近的低地，气候普遍呈现什么特征？", options: ["寒冷干燥", "终年炎热多雨", "四季分明", "常年降雪"], answer: 1, note: "赤道接收太阳辐射最强，低地多为终年高温多雨的热带气候。" },
  { id: "g4", subject: "地理", d: 3, apt: "常识", q: "长江与黄河都发源于哪一地区？", options: ["云贵高原", "青藏高原", "内蒙古高原", "黄土高原"], answer: 1, note: "两条大河都发源于青藏高原，向东注入海洋。" },
  // 哲学
  { id: "ph1", subject: "哲学", d: 2, apt: "常识", q: "「我思故我在」是哪位哲学家的名言？", options: ["苏格拉底", "笛卡尔", "柏拉图", "康德"], answer: 1, note: "笛卡尔的名言，强调思考本身证明了自我的存在。" },
  { id: "ph2", subject: "哲学", d: 2, apt: "逻辑", q: "苏格拉底不直接给答案，而是不断追问、引导对方自己想清楚。这种方法叫？", options: ["灌输法", "苏格拉底式提问", "实验法", "背诵法"], answer: 1, note: "即「苏格拉底式诘问」，又称「产婆术」，用提问引出思考。" },
  { id: "ph3", subject: "哲学", d: 3, apt: "抽象", q: "「先有鸡还是先有蛋」这个老问题，本质上在探讨什么？", options: ["生物分类", "因果与起源", "营养价值", "概率高低"], answer: 1, note: "它追问的是因果链条的起点——一个关于「起源」的逻辑难题。" },
  { id: "ph4", subject: "哲学", d: 3, apt: "抽象", q: "「人不能两次踏进同一条河流」这句话，强调的是？", options: ["河流很危险", "万物都在不断变化", "要节约用水", "时间过得很慢"], answer: 1, note: "赫拉克利特之语：河水不停流动，万物皆在变化之中。" },
  // 数学
  { id: "m1", subject: "数学", d: 1, apt: "量化", q: "一个动作组合是 8 拍，一支舞由 24 个这样的组合连成，总共多少拍？", options: ["192", "32", "184", "200"], answer: 0, note: "8 × 24 = 192。" },
  { id: "m2", subject: "数学", d: 2, apt: "量化", q: "一件商品原价 800 元，打七五折（75%）后是多少钱？", options: ["600", "750", "560", "650"], answer: 0, note: "800 × 0.75 = 600。" },
  { id: "m3", subject: "数学", d: 2, apt: "空间", q: "一个正方形的边长变成原来的 2 倍，它的面积变成原来的几倍？", options: ["2 倍", "4 倍", "8 倍", "16 倍"], answer: 1, note: "面积 = 边长²，边长×2 则面积×2² = 4 倍。" },
  { id: "m4", subject: "数学", d: 3, apt: "抽象", q: "若 x + 3 = 2x − 1，那么 x 等于多少？", options: ["2", "4", "−4", "1"], answer: 1, note: "移项：3 + 1 = 2x − x，得 x = 4。" },
  // 物理
  { id: "p1", subject: "物理", d: 1, apt: "常识", q: "物体松手后会往下掉，主要是因为受到什么力？", options: ["重力", "摩擦力", "磁力", "浮力"], answer: 0, note: "地球的重力把物体往地心方向拉。" },
  { id: "p2", subject: "物理", d: 2, apt: "逻辑", q: "在真空中（没有空气），一根羽毛和一个铁球从同样高度同时落下，哪个先落地？", options: ["铁球", "羽毛", "同时落地", "无法确定"], answer: 2, note: "真空中没有空气阻力，所有物体下落一样快——同时落地。" },
  { id: "p3", subject: "物理", d: 2, apt: "量化", q: "一辆车 2 小时行驶了 120 公里，它的平均速度是多少？", options: ["60 公里/小时", "240 公里/小时", "120 公里/小时", "30 公里/小时"], answer: 0, note: "速度 = 距离 ÷ 时间 = 120 ÷ 2 = 60。" },
  { id: "p4", subject: "物理", d: 3, apt: "抽象", q: "向上跳起，到达最高点的那一瞬间，身体在竖直方向上的速度是多少？", options: ["最大", "为 0（瞬间静止）", "和起跳时一样", "起跳时的一半"], answer: 1, note: "在最高点，上升停止、还未下落，竖直速度恰为 0。" },
  // 化学
  { id: "c1", subject: "化学", d: 1, apt: "常识", q: "水的化学式是？", options: ["H₂O", "CO₂", "O₂", "NaCl"], answer: 0, note: "水由两个氢、一个氧组成，写作 H₂O。" },
  { id: "c2", subject: "化学", d: 1, apt: "常识", q: "下面哪一个是金属？", options: ["氧气", "铁", "水", "二氧化碳"], answer: 1, note: "铁是金属；其余是气体或化合物。" },
  { id: "c3", subject: "化学", d: 2, apt: "逻辑", q: "把糖溶解在水里，糖发生的是什么变化？", options: ["化学变化", "物理变化", "燃烧", "分解"], answer: 1, note: "糖只是分散到水中，没有生成新物质，属于物理变化。" },
  { id: "c4", subject: "化学", d: 3, apt: "常识", q: "食盐（NaCl）由哪两种元素组成？", options: ["钠和氯", "氢和氧", "碳和氧", "钠和氧"], answer: 0, note: "NaCl = 钠(Na) + 氯(Cl)。" },
  // 生物
  { id: "b1", subject: "生物", d: 1, apt: "常识", q: "人体血液中主要负责运送氧气的是哪种细胞？", options: ["红细胞", "白细胞", "血小板", "神经细胞"], answer: 0, note: "红细胞含血红蛋白，负责携带和运送氧气。" },
  { id: "b2", subject: "生物", d: 1, apt: "常识", q: "植物把阳光转化为自身能量的过程，叫做？", options: ["呼吸作用", "光合作用", "蒸腾作用", "消化作用"], answer: 1, note: "光合作用：植物用阳光、水和二氧化碳制造养分。" },
  { id: "b3", subject: "生物", d: 2, apt: "常识", q: "指挥人体做出动作的命令，主要来自哪个系统？", options: ["消化系统", "神经系统", "循环系统", "呼吸系统"], answer: 1, note: "神经系统（大脑与神经）发出指令，控制肌肉运动。" },
  { id: "b4", subject: "生物", d: 3, apt: "逻辑", q: "孩子长得像父母，主要是因为遗传了什么？", options: ["血液", "基因（DNA）", "生活习惯", "吃的食物"], answer: 1, note: "外貌等特征由基因（DNA）从父母遗传给子女。" },
  // 英语
  { id: "e1", subject: "英语", d: 1, apt: "语言", q: "下面哪一句英语是语法正确的？", options: ["She dance very good.", "She dances very well.", "She is dance well.", "She do dance good."], answer: 1, note: "第三人称单数动词加 s（dances），副词用 well 修饰动词。" },
  { id: "e2", subject: "英语", d: 2, apt: "语言", q: "英语里对即将上台的人说「Break a leg」，通常是什么意思？", options: ["真的会摔断腿", "祝你演出顺利、好运", "叫你快点跑", "提醒你该休息了"], answer: 1, note: "这是演出界的习语，意思是「祝你成功、好运」。" },
  { id: "e3", subject: "英语", d: 3, apt: "语言", q: "「Despite the rain, the show went on.」这句话的意思是？", options: ["因为下雨，演出取消了", "尽管下雨，演出仍照常进行", "演出推迟到雨停以后", "下雨让演出更精彩"], answer: 1, note: "Despite = 尽管；went on = 继续进行。即：虽然下雨，演出照常。" },
];

const ORDERED = [...QUESTIONS].sort(
  (a, b) => SUBJECTS[a.subject].order - SUBJECTS[b.subject].order
);

/* ───────────────────────── 评分与判断 ───────────────────────── */
function levelOf(pct) {
  if (pct >= 0.7) return { name: "扎实", tone: C.goldSoft };
  if (pct >= 0.4) return { name: "基础", tone: C.sage };
  return { name: "起步", tone: C.faint };
}

function score(answers) {
  const subj = {};
  const apt = {};
  for (const q of QUESTIONS) {
    const s = (subj[q.subject] ||= { earned: 0, possible: 0, correct: 0, total: 0 });
    const a = (apt[q.apt] ||= { earned: 0, possible: 0, correct: 0, total: 0 });
    s.possible += q.d; s.total += 1;
    a.possible += q.d; a.total += 1;
    if (answers[q.id] === q.answer) {
      s.earned += q.d; s.correct += 1;
      a.earned += q.d; a.correct += 1;
    }
  }
  for (const k in subj) subj[k].pct = subj[k].earned / subj[k].possible;
  for (const k in apt) apt[k].pct = apt[k].earned / apt[k].possible;
  return { subj, apt };
}

/* 生成"洞察"——焦点科目、立即开始、文字解读 */
function buildInsight(subj, apt) {
  const subjList = Object.keys(subj).map((k) => ({ k, ...subj[k], group: SUBJECTS[k].group }));
  const aptList = Object.keys(apt).map((k) => ({ k, ...apt[k] }));
  const aptByPct = [...aptList].sort((a, b) => b.pct - a.pct);

  const groupAvg = (g) => {
    const arr = subjList.filter((s) => s.group === g);
    return arr.reduce((t, s) => t + s.pct, 0) / arr.length;
  };
  const wen = groupAvg("文科");
  const li = groupAvg("理科");

  const strongGroup = wen >= li ? "文科" : "理科";
  const strongGroupGap = Math.abs(wen - li);

  const topApts = aptByPct.slice(0, 2);

  // 立即开始：取最强的文科 + 最强的理科（各一），保持均衡起步
  const bestWen = subjList.filter((s) => s.group === "文科").sort((a, b) => b.pct - a.pct)[0];
  const bestLi = subjList.filter((s) => s.group === "理科").sort((a, b) => b.pct - a.pct)[0];
  const bestLang = subjList.find((s) => s.k === "英语");
  const startNow = [];
  [bestWen, bestLi].forEach((s) => { if (s) startNow.push(s.k); });
  if (bestLang && bestLang.pct >= 0.4 && !startNow.includes("英语")) startNow.push("英语");

  // 重点投入：作为"地基"的薄弱科目优先（数学/语文/英语），再加上长期方向
  const gateways = ["数学", "语文", "英语"];
  const weakGateways = gateways
    .map((g) => subjList.find((s) => s.k === g))
    .filter((s) => s && s.pct < 0.4)
    .map((s) => s.k);

  const focus = [...new Set([...weakGateways, strongGroup === "文科" ? bestWen?.k : bestLi?.k].filter(Boolean))];

  return { wen, li, strongGroup, strongGroupGap, topApts, startNow, focus, weakGateways };
}

/* ───────────────────────── 通用小组件 ───────────────────────── */
function Eyebrow({ children }) {
  return (
    <div style={{ fontFamily: SANS, fontSize: 12, letterSpacing: "0.34em", color: C.gold, textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

function GoldLine({ w = "100%" }) {
  return <div style={{ height: 1, width: w, background: C.line }} />;
}

/* ───────────────────────── 主组件 ───────────────────────── */
export default function App() {
  const [stage, setStage] = useState("intro"); // intro | quiz | result
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);

  const total = ORDERED.length;
  const current = ORDERED[idx];
  const chosen = answers[current?.id];
  const progress = stage === "quiz" ? (idx) / total : stage === "result" ? 1 : 0;

  const result = useMemo(() => (stage === "result" ? score(answers) : null), [stage, answers]);
  const insight = useMemo(() => (result ? buildInsight(result.subj, result.apt) : null), [result]);

  const radarData = result
    ? Object.keys(SUBJECTS)
        .sort((a, b) => SUBJECTS[a].order - SUBJECTS[b].order)
        .map((k) => ({ subject: k, v: Math.round((result.subj[k]?.pct || 0) * 100) }))
    : [];

  function choose(i) {
    setAnswers((a) => ({ ...a, [current.id]: i }));
  }
  function next() {
    if (idx < total - 1) setIdx(idx + 1);
    else setStage("result");
  }
  function restart() {
    setAnswers({}); setIdx(0); setReviewOpen(false); setStage("intro");
  }

  const pct = (x) => Math.round(x * 100);

  return (
    <div style={{ background: C.ink, color: C.paper, fontFamily: SANS, minHeight: "100vh", width: "100%" }}>
      <style>{`
        .ad-opt:hover { border-color: ${C.gold} !important; }
        .ad-btn:hover { background:${C.gold} !important; color:${C.ink} !important; }
        *:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 2px; }
      `}</style>

      {/* 顶部：水线进度 */}
      <div style={{ padding: "0 4px" }}>
        <div style={{ height: 2, background: C.lineSoft, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: 2, width: `${progress * 100}%`, background: `linear-gradient(90deg, transparent, ${C.gold})`, transition: "width .5s ease" }} />
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 22px 40px" }}>

        {/* ───────────── 引导页 ───────────── */}
        {stage === "intro" && (
          <div style={{ paddingTop: 56 }}>
            <Eyebrow>学术底色诊断 · Academic Baseline</Eyebrow>
            <h1 style={{ fontFamily: SERIF, fontSize: 46, lineHeight: 1.12, margin: "18px 0 4px", fontWeight: 600, color: C.cream }}>
              静水之下
            </h1>
            <p style={{ fontFamily: SERIF, fontSize: 19, color: C.goldSoft, margin: "0 0 26px", letterSpacing: "0.04em" }}>
              看清你现在站在哪里，以及水面之下真正的力量。
            </p>

            <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 2, padding: "26px 26px 22px" }}>
              <p style={{ margin: "0 0 16px", lineHeight: 1.9, color: C.paper, fontSize: 15.5 }}>
                这不是一场考试，没有及格线。它只做一件事：把你此刻在各个学科上的真实位置，诚实地标出来——同时把你在多年舞台与训练中练就的<span style={{ color: C.goldSoft }}>底层能力</span>（逻辑、空间、表达、思辨）单独看见。
              </p>
              <p style={{ margin: "0 0 20px", lineHeight: 1.9, color: C.mute, fontSize: 14.5 }}>
                很多题目你可能没在课堂上系统学过，那完全正常。不会，就选最接近的——重点是看出「会什么、缺什么、强在哪」，而不是分数。
              </p>

              <GoldLine />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 28px", margin: "18px 0 22px" }}>
                {[
                  ["文科", "语文 · 历史 · 地理 · 哲学"],
                  ["理科", "数学 · 物理 · 化学 · 生物"],
                  ["语言", "英语"],
                ].map(([g, s]) => (
                  <div key={g} style={{ minWidth: 150 }}>
                    <div style={{ fontSize: 12, letterSpacing: "0.2em", color: GROUP_COLOR[g], marginBottom: 4 }}>{g}</div>
                    <div style={{ fontSize: 13.5, color: C.paper, fontFamily: SERIF }}>{s}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 14, color: C.faint, fontSize: 13, flexWrap: "wrap" }}>
                <span>共 {total} 题</span><span>·</span><span>约 12–18 分钟</span><span>·</span><span>随时可停下</span>
              </div>
            </div>

            <button className="ad-btn" onClick={() => setStage("quiz")}
              style={{ marginTop: 26, background: "transparent", color: C.gold, border: `1px solid ${C.gold}`, padding: "14px 34px", fontFamily: SANS, fontSize: 15, letterSpacing: "0.12em", cursor: "pointer", borderRadius: 2, transition: "all .2s" }}>
              开始 ⟶
            </button>
          </div>
        )}

        {/* ───────────── 答题页 ───────────── */}
        {stage === "quiz" && current && (
          <div style={{ paddingTop: 40 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 26 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, letterSpacing: "0.2em", color: GROUP_COLOR[SUBJECTS[current.subject].group] }}>
                  {SUBJECTS[current.subject].group} · {current.subject}
                </span>
                <span style={{ display: "flex", gap: 4 }}>
                  {[1, 2, 3].map((n) => (
                    <span key={n} style={{ width: 14, height: 2, background: n <= current.d ? C.gold : C.lineSoft }} />
                  ))}
                </span>
              </div>
              <span style={{ fontFamily: SERIF, fontSize: 15, color: C.faint }}>
                {String(idx + 1).padStart(2, "0")} <span style={{ color: C.lineSoft }}>/ {total}</span>
              </span>
            </div>

            <h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.5, fontWeight: 500, color: C.cream, margin: "0 0 30px", minHeight: 76 }}>
              {current.q}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {current.options.map((opt, i) => {
                const sel = chosen === i;
                return (
                  <button key={i} className="ad-opt" onClick={() => choose(i)}
                    style={{
                      textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 16,
                      background: sel ? C.panelHi : C.panel, color: sel ? C.cream : C.paper,
                      border: `1px solid ${sel ? C.gold : C.lineSoft}`, borderRadius: 2,
                      padding: "16px 18px", fontSize: 16, fontFamily: SANS, transition: "all .18s", lineHeight: 1.5,
                    }}>
                    <span style={{ fontFamily: SERIF, fontSize: 15, color: sel ? C.gold : C.faint, width: 16, flexShrink: 0 }}>
                      {["A", "B", "C", "D"][i]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 32 }}>
              <button onClick={() => idx > 0 && setIdx(idx - 1)} disabled={idx === 0}
                style={{ background: "none", border: "none", color: idx === 0 ? C.lineSoft : C.mute, cursor: idx === 0 ? "default" : "pointer", fontFamily: SANS, fontSize: 14, padding: 0 }}>
                ⟵ 上一题
              </button>
              <button className="ad-btn" onClick={next} disabled={chosen === undefined}
                style={{
                  background: "transparent", color: chosen === undefined ? C.faint : C.gold,
                  border: `1px solid ${chosen === undefined ? C.lineSoft : C.gold}`,
                  padding: "12px 30px", fontFamily: SANS, fontSize: 14.5, letterSpacing: "0.1em",
                  cursor: chosen === undefined ? "default" : "pointer", borderRadius: 2, transition: "all .2s",
                }}>
                {idx < total - 1 ? "下一题 ⟶" : "看结果 ⟶"}
              </button>
            </div>
          </div>
        )}

        {/* ───────────── 结果页 ───────────── */}
        {stage === "result" && result && insight && (
          <div style={{ paddingTop: 44 }}>
            <Eyebrow>诊断结果 · Reading the depth</Eyebrow>
            <h1 style={{ fontFamily: SERIF, fontSize: 38, fontWeight: 600, color: C.cream, margin: "16px 0 30px" }}>
              水面之下
            </h1>

            {/* 雷达图 */}
            <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 2, padding: "10px 6px 4px" }}>
              <div style={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="72%">
                    <PolarGrid stroke={C.lineSoft} />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: C.paper, fontSize: 13, fontFamily: SERIF }} />
                    <Radar dataKey="v" stroke={C.gold} fill={C.gold} fillOpacity={0.22} strokeWidth={1.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 各科水平 */}
            <h3 style={{ fontFamily: SERIF, fontSize: 20, color: C.goldSoft, margin: "34px 0 16px", fontWeight: 500 }}>各科目当前水平</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 }}>
              {Object.keys(SUBJECTS).sort((a, b) => SUBJECTS[a].order - SUBJECTS[b].order).map((k) => {
                const s = result.subj[k]; const lv = levelOf(s.pct);
                return (
                  <div key={k} style={{ background: C.panel, border: `1px solid ${C.lineSoft}`, borderRadius: 2, padding: "13px 14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span style={{ fontFamily: SERIF, fontSize: 17, color: C.cream }}>{k}</span>
                      <span style={{ fontSize: 12, color: lv.tone, letterSpacing: "0.1em" }}>{lv.name}</span>
                    </div>
                    <div style={{ height: 4, background: C.lineSoft, marginTop: 10, borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${pct(s.pct)}%`, height: 4, background: lv.tone }} />
                    </div>
                    <div style={{ fontSize: 11.5, color: C.faint, marginTop: 6 }}>答对 {s.correct}/{s.total}</div>
                  </div>
                );
              })}
            </div>

            {/* 能力维度 */}
            <h3 style={{ fontFamily: SERIF, fontSize: 20, color: C.goldSoft, margin: "36px 0 8px", fontWeight: 500 }}>底层能力 · 跨学科的真功夫</h3>
            <p style={{ color: C.mute, fontSize: 13.5, margin: "0 0 18px", lineHeight: 1.7 }}>
              知识可以补，但这些能力是你多年训练沉淀下来的底子——它决定了你「学得快不快」。
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {Object.keys(result.apt).sort((a, b) => result.apt[b].pct - result.apt[a].pct).map((k) => {
                const a = result.apt[k];
                return (
                  <div key={k}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 14.5, color: C.paper }}>{APT_LABEL[k]}</span>
                      <span style={{ fontSize: 13, color: C.goldSoft }}>{pct(a.pct)}</span>
                    </div>
                    <div style={{ height: 5, background: C.lineSoft, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${pct(a.pct)}%`, height: 5, background: `linear-gradient(90deg,${C.gold},${C.goldSoft})` }} />
                    </div>
                    <div style={{ fontSize: 12, color: C.faint, marginTop: 5 }}>{APT_NOTE[k]}</div>
                  </div>
                );
              })}
            </div>

            {/* 解读与建议 */}
            <div style={{ marginTop: 38, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 2, padding: "28px 26px" }}>
              <Eyebrow>给 Jungle 的判断</Eyebrow>

              <h4 style={{ fontFamily: SERIF, fontSize: 18, color: C.cream, margin: "16px 0 8px", fontWeight: 500 }}>总体</h4>
              <p style={{ lineHeight: 1.9, fontSize: 15, color: C.paper, margin: 0 }}>
                你的<span style={{ color: GROUP_COLOR[insight.strongGroup] }}>{insight.strongGroup}</span>整体更有手感（文科 {pct(insight.wen)} ／ 理科 {pct(insight.li)}）。
                {insight.strongGroupGap > 0.18
                  ? "两边差距较明显——这通常意味着你已经有了一个天然的发力方向，可以先靠它建立信心，再回头补另一边。"
                  : "两边相当接近——说明你的底子是均衡的，方向上有很大的选择余地，可以按兴趣来挑。"}
                你最强的能力是<span style={{ color: C.goldSoft }}>「{APT_LABEL[insight.topApts[0].k]}」与「{APT_LABEL[insight.topApts[1].k]}」</span>，
                这正是舞台和长期训练给你的底子——它比任何一科的现有分数都更值钱，因为它决定了你补课的速度。
              </p>

              <h4 style={{ fontFamily: SERIF, fontSize: 18, color: C.cream, margin: "24px 0 8px", fontWeight: 500 }}>现在就能开始</h4>
              <p style={{ lineHeight: 1.7, fontSize: 14, color: C.mute, margin: "0 0 14px" }}>从你已经站得住的地方起步，先要的是节奏和信心，不是难度。</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {insight.startNow.map((k) => (
                  <div key={k} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <span style={{ fontFamily: SERIF, fontSize: 16, color: C.gold, minWidth: 30, paddingTop: 1 }}>{k}</span>
                    <span style={{ fontSize: 14.5, color: C.paper, lineHeight: 1.7 }}>{FIRST_STEP[k]}</span>
                  </div>
                ))}
              </div>

              <h4 style={{ fontFamily: SERIF, fontSize: 18, color: C.cream, margin: "26px 0 8px", fontWeight: 500 }}>重点投入 · 下一阶段</h4>
              <p style={{ lineHeight: 1.9, fontSize: 15, color: C.paper, margin: 0 }}>
                {insight.weakGateways.length > 0 ? (
                  <>
                    把<span style={{ color: C.goldSoft }}>{insight.weakGateways.join("、")}</span>作为优先级最高的「地基」——它们不是某一个专业的事，而是几乎所有大学课程的入场券，越早补越省力。
                    {" "}与此同时，沿着你更强的{insight.strongGroup}方向深入，作为你未来专业的主轴。
                  </>
                ) : (
                  <>
                    难得的是，作为地基的数学、语文、英语你都已经过关了。下一步不必再补短板，而应该<span style={{ color: C.goldSoft }}>顺着{insight.strongGroup}的方向往深里走</span>，把它锤炼成你未来专业的主轴。
                  </>
                )}
              </p>

              <div style={{ marginTop: 22, paddingTop: 18, borderTop: `1px solid ${C.line}` }}>
                <p style={{ fontFamily: SERIF, fontSize: 15.5, color: C.goldSoft, lineHeight: 1.9, margin: 0 }}>
                  「纸上得来终觉浅，绝知此事要躬行。」——你这辈子最擅长的，正是用身体去把抽象的东西练成本能。把这套方法搬到书本上，你会比想象中走得快。
                </p>
              </div>
            </div>

            {/* 逐题解析 */}
            <button onClick={() => setReviewOpen((v) => !v)}
              style={{ marginTop: 28, background: "none", border: "none", color: C.mute, cursor: "pointer", fontFamily: SANS, fontSize: 14, padding: 0, letterSpacing: "0.05em" }}>
              {reviewOpen ? "收起逐题解析 ▲" : "查看逐题解析 ▼"}
            </button>

            {reviewOpen && (
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                {ORDERED.map((q, i) => {
                  const ua = answers[q.id]; const ok = ua === q.answer;
                  return (
                    <div key={q.id} style={{ background: C.panel, border: `1px solid ${C.lineSoft}`, borderRadius: 2, padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 12, color: GROUP_COLOR[SUBJECTS[q.subject].group], letterSpacing: "0.1em" }}>
                          {String(i + 1).padStart(2, "0")} · {q.subject}
                        </span>
                        <span style={{ fontSize: 12.5, color: ok ? C.goldSoft : C.faint }}>{ok ? "✓ 答对" : "— 待巩固"}</span>
                      </div>
                      <div style={{ fontFamily: SERIF, fontSize: 15.5, color: C.cream, lineHeight: 1.6, marginBottom: 8 }}>{q.q}</div>
                      <div style={{ fontSize: 13.5, color: C.paper, marginBottom: 3 }}>
                        正确答案：<span style={{ color: C.goldSoft }}>{["A", "B", "C", "D"][q.answer]}. {q.options[q.answer]}</span>
                        {!ok && ua !== undefined && (
                          <span style={{ color: C.faint }}>　（你选了 {["A", "B", "C", "D"][ua]}）</span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, color: C.mute, lineHeight: 1.7 }}>{q.note}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <button className="ad-btn" onClick={restart}
              style={{ marginTop: 30, background: "transparent", color: C.gold, border: `1px solid ${C.gold}`, padding: "12px 30px", fontFamily: SANS, fontSize: 14, letterSpacing: "0.1em", cursor: "pointer", borderRadius: 2, transition: "all .2s" }}>
              重新测一次
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
