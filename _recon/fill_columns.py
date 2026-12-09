# -*- coding: utf-8 -*-
"""按南岭禅寺已核实事实，为各栏目撰写并发布内容（走 zzcli publish）。"""
import json, subprocess, sys, os, tempfile

CLI = r"F:/project/nl/rust/zzmcp/zzcli.py"
PY = sys.executable
IMG = "/site/assets/img/"
COVER = IMG + "covers/"
# 按栏目语义排好的封面序列（已剔除空白/平面图/广告等废图）
COVERS = ["c12", "c02", "c10", "c23", "c19", "c21", "c07", "c06", "c10", "c19",
          "c02", "c05", "c23", "c04", "c01", "c16", "c09", "c20", "c14", "c18",
          "c01", "c05", "c09", "c23", "c04", "c12", "c14", "c24", "c20", "c06"]

EV_ID = dict(evidenceLevel="B")

ITEMS = [
    # ── 寺院概况（单例）──
    ("nl_temple", {
        "title": "南岭禅寺",
        "summary": "湘南耒阳西郊鹿岐峰上的千年古道场，海拔近三百米，距高铁耒阳西站不足三公里。寺名虽为「禅寺」，法脉实承天台，今以台净双修立宗。",
        "content": "<p>南岭禅寺位于湖南省衡阳市耒阳市西郊鹿岐峰，处城郊制高点，海拔近 300 米。自山下仰望，殿宇依山而列；「日受千人拜，夜照万盏灯」之联，说的正是此地形胜。</p><p>寺名虽为「禅寺」，法脉实承天台，历代亦兼修净业。今日道场以「教宗天台，行归净土」为纲：教理依天台判教与止观，行持以持名念佛、回向为归。</p><p>始建年代诸说不一，旧志与口碑并存，本站并列呈现而不强行归并，详见「始建沿革」。</p>",
        "tradition": "台净",
        "foundedNote": "东晋 相传肇始（D 级·据传）；唐代 旧志载为南岳行宫（C 级·旧志）；明嘉靖 有重修记载（B 级）；1938 现存主体建筑（B 级）",
        "abbot": "释明修法师",
        "phone": "18890285548",
        "address": "耒阳市南亭仙山南岭公园",
        "evidenceLevel": "B",
    }),
    # ── 殿堂 ──
    ("nl_hall", {
        "title": "大雄宝殿",
        "summary": "寺院主殿，早晚课诵与法会祝圣、上供皆在此举行。",
        "content": "<p>大雄宝殿为全寺主殿，供奉本尊，是日常上殿过堂与法会祝圣、佛前上供的场所。浴佛、盂兰盆、观音法会等均在殿内启建。</p>",
        "deity": "本师释迦牟尼佛",
        "location": "中轴主殿",
        "openTime": "白天开放",
        "etiquette": "<p>入殿前整理衣履，勿穿短裙、拖鞋；殿内止语、手机静音；礼佛三拜即可，不必攀比形式；法器、供具请勿擅动。</p>",
        "evidenceLevel": "B",
        "featuredImage": IMG + "deluan_14.webp",
        "sortOrder": 10,
    }),
    ("nl_hall", {
        "title": "观音殿",
        "summary": "供奉观世音菩萨，浴佛日于此迎请太子像。",
        "content": "<p>观音殿供奉观世音菩萨。乙巳年浴佛法会当日上午 08:30，即在此迎请太子像，随后移驾大雄宝殿行浴佛仪式。</p>",
        "deity": "观世音菩萨",
        "location": "主殿侧院",
        "openTime": "白天开放",
        "etiquette": "<p>殿内可礼拜、可静立默念；请勿高声喧哗，勿在殿内饮食。</p>",
        "evidenceLevel": "B",
        "featuredImage": IMG + "meipian_05.webp",
        "sortOrder": 20,
    }),
    ("nl_hall", {
        "title": "琉璃瓦塔楼",
        "summary": "山巅塔影，覆琉璃瓦，为耒阳西郊远近可辨的标识。",
        "content": "<p>塔楼覆琉璃瓦，立于山巅，与殿宇群一同构成南岭禅寺的天际线。由高铁西站方向远望，塔影先于殿宇入眼。</p><p>登塔可俯瞰耒阳城郊与鹿岐峰山色，惟塔内通道以现场管理为准。</p>",
        "deity": "—",
        "location": "山巅",
        "openTime": "以现场为准",
        "etiquette": "<p>登塔请勿拥挤，雨雪天注意台阶湿滑。</p>",
        "evidenceLevel": "B",
        "featuredImage": IMG + "deluan_11.webp",
        "sortOrder": 30,
    }),
    # ── 教观（天台）──
    ("nl_teaching", {
        "title": "五时八教：天台判教总纲",
        "summary": "以「五时」判佛陀一代时教之次第，以「八教」判化仪与化法，令一代教法各得其位。",
        "content": "<p>天台以判教统摄一代时教：<strong>五时</strong>指华严、阿含、方等、般若、法华涅槃，示说法次第；<strong>八教</strong>分化仪四教（顿、渐、秘密、不定）与化法四教（藏、通、别、圆）。</p><p>判教不是分高下，而是让每一部经、每一种行门都找到自己的位置，行者据此知所归趣。</p><p><em>本栏为通行教理导读，具体修学请依止寺院法师指导。</em></p>",
        "topicType": "jiao",
        "level": "2",
        "keyPoints": "五时示次第,八教判化仪化法,归趣在法华",
        "evidenceLevel": "B",
        "featuredImage": IMG + "meipian_06.webp",
        "sortOrder": 10,
    }),
    ("nl_teaching", {
        "title": "一念三千",
        "summary": "一念之中具足十法界、百界千如，三千性相圆具于一念，是台宗观法之枢。",
        "content": "<p>一念三千者：一念具十法界，十界互具成百界，每界各具十如，复有众生、国土、五阴三种世间，三倍成三十，百界乘三十即三千。</p><p>其义不在数，而在「具」——烦恼处即佛法处，日用中即可观照，无须离世觅菩提。</p><p><em>本栏为通行教理导读，具体修学请依止寺院法师指导。</em></p>",
        "topicType": "li",
        "level": "3",
        "keyPoints": "十界互具,百界千如,三世间",
        "evidenceLevel": "B",
        "sortOrder": 20,
    }),
    ("nl_teaching", {
        "title": "三谛圆融：空、假、中",
        "summary": "即空、即假、即中，三谛一念圆具，非前后次第，是台宗观境之要。",
        "content": "<p>一切法缘起无自性曰<strong>空</strong>，因缘和合宛然显现曰<strong>假</strong>，空假不二、双遮双照曰<strong>中</strong>。三谛非三时，而是一念圆具。</p><p>观空不堕断灭，观假不落执著，观中不滞两边——此即台宗「一心三观」之所依。</p><p><em>本栏为通行教理导读，具体修学请依止寺院法师指导。</em></p>",
        "topicType": "li",
        "level": "3",
        "keyPoints": "即空即假即中,一心三观,双遮双照",
        "evidenceLevel": "B",
        "sortOrder": 30,
    }),
    # ── 行门（净土·止观）──
    ("nl_practice", {
        "title": "持名念佛",
        "summary": "以信愿行三资粮为基，执持「南无阿弥陀佛」名号，都摄六根，净念相继。",
        "content": "<p><strong>一、端正</strong>：安坐或经行皆可，脊直、肩松、目垂帘。<br><strong>二、口念</strong>：六字「南无阿弥陀佛」或四字「阿弥陀佛」，字字分明，耳听自念之声。<br><strong>三、心念</strong>：念起即觉，觉已即归名号，不追不压。<br><strong>四、收束</strong>：功课毕，合掌回向。</p><p>初学可从每日十分钟起，重在相续，不在一时勇猛。</p><p><em>本栏为通行行门导读，具体修学请依止寺院法师指导。</em></p>",
        "method": "nianfo",
        "durationMin": 15,
        "steps": "<p>1. 洗手、整衣，于佛前问讯。<br>2. 称念名号，可默可出声。<br>3. 念至心稍定，转听自念之声。<br>4. 结束时合掌，念回向偈。</p>",
        "precepts": "勿求境界、勿比数量；散乱时不必自责，回到名号即可。",
        "evidenceLevel": "B",
        "featuredImage": IMG + "meipian_10.webp",
        "sortOrder": 10,
    }),
    ("nl_practice", {
        "title": "止观入门：先止后观",
        "summary": "止是系心一处、息诸攀缘；观是于定心中如实观察。台宗以止观为修证正轨。",
        "content": "<p><strong>止</strong>：择一所缘（气息、佛号、脚下触感），心住其上，走失即牵回。<br><strong>观</strong>：心稍澄静后，观所缘无常、缘生、无自性，不取不舍。</p><p>《摩诃止观》以二十五方便为前行，初学不必求全，先把「坐得住、看得清」练起来。</p><p><em>本栏为通行行门导读，具体修学请依止寺院法师指导。</em></p>",
        "method": "zhiguan",
        "durationMin": 20,
        "steps": "<p>1. 调身：七支坐法或平坐。<br>2. 调息：自然呼吸，不数不憋。<br>3. 修止：系心气息，走失即归。<br>4. 修观：观息无常、缘生。<br>5. 结束：搓手、抚面，勿骤起。</p>",
        "precepts": "饱食、酒后、过度疲劳不宜久坐；有身心疾患请先就医。",
        "evidenceLevel": "B",
        "sortOrder": 20,
    }),
    ("nl_practice", {
        "title": "回向：功课的收束",
        "summary": "以所修功德回向众生与菩提，不存己有，是台净共通的收束法。",
        "content": "<p>回向者，转自向他也。功课毕，合掌念：「愿以此功德，庄严佛净土；上报四重恩，下济三途苦。」</p><p>回向不是把功德送出去就少了，而是把心量打开——所修不为自求，方与菩提相应。</p><p><em>本栏为通行行门导读，具体修学请依止寺院法师指导。</em></p>",
        "method": "huixiang",
        "durationMin": 3,
        "steps": "<p>1. 合掌。<br>2. 念回向偈。<br>3. 三问讯。</p>",
        "evidenceLevel": "B",
        "sortOrder": 30,
    }),
    # ── 法脉 ──
    ("nl_patriarch", {
        "title": "智者大师（538–597）",
        "summary": "天台宗实际创立者，世称「东土小释迦」，说《法华玄义》《法华文句》《摩诃止观》三大部。",
        "content": "<p>智者大师，俗姓陈，十八岁出家，师事南岳慧思，后驻天台山，创五时八教之判、立一心三观之观，为天台一宗之实际创立者。</p><p>其说见于弟子灌顶所记「天台三大部」，台宗教观由此确立。</p>",
        "lineage": "tiantai",
        "era": "538–597",
        "works": "法华玄义、法华文句、摩诃止观",
        "evidenceLevel": "A",
        "sortOrder": 10,
    }),
    ("nl_patriarch", {
        "title": "蕅益智旭（1599–1655）",
        "summary": "明末四大高僧之一，台净兼修，著《弥陀要解》，为台净合流之关键。",
        "content": "<p>蕅益大师由儒入佛，遍研台宗教观，而行归净土。所著《佛说阿弥陀经要解》，以台宗判教释净土经典，确立「教宗天台，行归净土」之路径。</p>",
        "lineage": "both",
        "era": "1599–1655",
        "works": "弥陀要解、楞严文句、灵峰宗论",
        "evidenceLevel": "A",
        "sortOrder": 20,
    }),
    ("nl_patriarch", {
        "title": "幽溪传灯（1554–1628）",
        "summary": "明代天台宗僧，弘台宗于幽溪，兼扬净业，著《净土生无生论》。",
        "content": "<p>幽溪传灯大师为重振台宗之一代宗师，讲席常开，兼弘净土。其《净土生无生论》以台宗理趣释净土往生，是台净合流的重要论典。</p>",
        "lineage": "both",
        "era": "1554–1628",
        "works": "净土生无生论、天台山方外志",
        "evidenceLevel": "B",
        "sortOrder": 30,
    }),
    # ── 经论 ──
    ("nl_canon", {
        "title": "妙法莲华经",
        "summary": "天台宗根本经典，开权显实、会三归一，七卷二十八品。",
        "content": "<p>《妙法莲华经》为天台一宗所依根本经典。经中以「开权显实」会三乘归一乘，明一切众生皆可成佛。</p><p>《观世音菩萨普门品》即出此经，为大众多所持诵。</p>",
        "school": "tiantai",
        "volumes": "七卷二十八品",
        "translator": "后秦 鸠摩罗什译",
        "excerpt": "「开方便门，示真实相。」",
        "evidenceLevel": "A",
        "sortOrder": 10,
    }),
    ("nl_canon", {
        "title": "摩诃止观",
        "summary": "智者大师说、灌顶记，天台观法之总汇，十章摄一切行门。",
        "content": "<p>《摩诃止观》为天台三大部之一，说于隋开皇年间，弟子灌顶笔录。全书十境十乘，为大乘止观之体系化论述。</p><p>初学可先读《童蒙止观》（小止观）或《六妙门》，再入大部。</p>",
        "school": "tiantai",
        "volumes": "十卷",
        "translator": "隋 智顗说、灌顶记",
        "excerpt": "「止观者，乃大乘之要门。」",
        "evidenceLevel": "A",
        "sortOrder": 20,
    }),
    ("nl_canon", {
        "title": "佛说阿弥陀经",
        "summary": "净土正依经典之一，示执持名号、一心不乱、临终往生之要。",
        "content": "<p>《佛说阿弥陀经》为净土三经之一，说西方极乐依正庄严，劝众生执持名号，若一日乃至七日一心不乱。</p><p>蕅益大师《弥陀要解》即以台宗理趣释此经，为台净合流之代表作。</p>",
        "school": "jingtu",
        "volumes": "一卷",
        "translator": "后秦 鸠摩罗什译",
        "excerpt": "「执持名号，若一日乃至七日。」",
        "evidenceLevel": "A",
        "sortOrder": 30,
    }),
    # ── 福田（只写项目与渠道）──
    ("nl_merit", {
        "title": "长年灯",
        "summary": "殿内长年供养，昼夜不熄，法师长年诵经回向。",
        "content": "<p>长年灯于殿内长年供养，昼夜不熄。寺院如往年设立长年灯供奉事宜，法师长年诵经，为大众健康、平安、学业、事业祈福消灾。</p><p><strong>登记请经客堂办理，本站不设线上收款。</strong></p>",
        "meritType": "deng",
        "registerVia": "客堂登记（18890285548，微信同号）",
        "legalNote": "本页仅作福田项目说明，不提供在线支付、收款码或账号；登记与随喜请经客堂办理。",
        "evidenceLevel": "B",
        "sortOrder": 10,
    }),
    ("nl_merit", {
        "title": "供香",
        "summary": "香期与日常供香，随分随力，寺院提供环保香烛。",
        "content": "<p>寺院提供环保香烛，法会期间勿外带香烛入殿。供香以心为本，一支即可，不必多焚。</p><p><strong>登记请经客堂办理，本站不设线上收款。</strong></p>",
        "meritType": "xiang",
        "registerVia": "客堂登记（18890285548）",
        "legalNote": "本页仅作说明，不提供在线支付或收款账号。",
        "evidenceLevel": "B",
        "sortOrder": 20,
    }),
    ("nl_merit", {
        "title": "牌位",
        "summary": "祈福禄位与往生莲位，按期回向；法会前请至客堂登记。",
        "content": "<p>法会前可至客堂登记祈福牌位。盂兰盆法会则设超荐莲位，回向历代宗亲。</p><p><strong>牌位登记涉及个人信息，仅寺院内部使用，本站不公开展示。</strong></p>",
        "meritType": "paiwei",
        "registerVia": "客堂登记（18890285548）",
        "legalNote": "本页仅作说明，不提供在线支付；登记信息仅寺院内部使用。",
        "evidenceLevel": "B",
        "sortOrder": 30,
    }),
    ("nl_merit", {
        "title": "供斋",
        "summary": "法会期间供斋供僧，结众生缘。",
        "content": "<p>法会当日午斋供僧，诚邀善信随喜发心。供斋以清净心为本，不拘多少。</p><p><strong>登记请经客堂办理，本站不设线上收款。</strong></p>",
        "meritType": "zhai",
        "registerVia": "客堂登记（18890285548）",
        "legalNote": "本页仅作说明，不提供在线支付或收款账号。",
        "evidenceLevel": "B",
        "sortOrder": 40,
    }),
    ("nl_merit", {
        "title": "建寺修缮",
        "summary": "重建工程持续推进，随喜功德；仅披露进展，不发起网络募捐。",
        "content": "<p>寺院重建分阶段推进，殿堂与塔楼次第修缮。工程进展见「重建进行时」栏目。</p><p><strong>本站不发起网络募捐、不设线上募款链接</strong>；如需随喜，请经客堂当面办理。</p>",
        "meritType": "jiansi",
        "registerVia": "客堂咨询（18890285548）",
        "legalNote": "本页仅作说明，不发起网络募捐，不提供在线支付。",
        "evidenceLevel": "B",
        "sortOrder": 50,
    }),
    # ── 朝山路线 ──
    ("nl_route", {
        "title": "半日礼佛：山门 · 主殿 · 塔楼",
        "summary": "自山门入，经主殿礼佛，再登塔远眺，约两小时。",
        "content": "<p><strong>路线</strong>：山门 → 大雄宝殿 → 观音殿 → 琉璃瓦塔楼 → 山径回返。</p><p>适合初次来寺者。殿内礼佛三拜，塔楼观景不超过半小时。</p>",
        "stops": "山门,大雄宝殿,观音殿,琉璃瓦塔楼",
        "durationMin": 120,
        "difficulty": "2",
        "season": "四季皆宜，雨雪天注意台阶",
        "evidenceLevel": "C",
        "sortOrder": 10,
    }),
    ("nl_route", {
        "title": "一日朝山：礼佛 · 抄经 · 静坐",
        "summary": "上午礼佛与殿堂巡礼，午后抄经静修，傍晚回向。",
        "content": "<p><strong>上午</strong>：山门集合 → 大雄宝殿礼佛 → 殿堂巡礼。<br><strong>午后</strong>：抄经静修区书写经句（寺院备有金粉墨宝）。<br><strong>傍晚</strong>：回向、赋归。</p><p>抄经静修区于法会期间开放，平日请先与客堂确认。</p>",
        "stops": "山门,大雄宝殿,抄经静修区,琉璃瓦塔楼",
        "durationMin": 300,
        "difficulty": "3",
        "season": "春秋最佳",
        "evidenceLevel": "C",
        "sortOrder": 20,
    }),
    # ── 重建进行时 ──
    ("nl_rebuild", {
        "title": "重建工程分期推进",
        "summary": "殿堂与塔楼次第修缮，规划设计已完成，施工按阶段推进。",
        "content": "<p>寺院重建按「规划—施工—庄严」三阶段推进：先定总体布局与殿堂形制，再依序施工，最后佛像与陈设庄严。</p><p>本站仅披露工程进展，不发起网络募捐；随喜事宜请经客堂办理。</p>",
        "phase": "施工推进中",
        "progress": 45,
        "evidenceLevel": "B",
        "sortOrder": 10,
    }),
    ("nl_rebuild", {
        "title": "规划设计：依山就势的殿宇群",
        "summary": "顺应鹿岐峰地形布置山门、主殿与塔楼，形成由下而上的礼佛动线。",
        "content": "<p>规划以「依山就势」为原则：山门在下，主殿居中，塔楼踞顶，形成自下而上的礼佛动线。游人自高铁西站方向即可望见塔影。</p>",
        "phase": "规划设计",
        "progress": 100,
        "evidenceLevel": "C",
        "sortOrder": 20,
    }),
    # ── 客堂问答 ──
    ("nl_faq", {
        "title": "怎么去南岭禅寺？",
        "summary": "耒阳市西郊鹿岐峰，距高铁耒阳西站不足三公里，打车或自驾均可。",
        "content": "<p>寺院位于耒阳市南亭仙山南岭公园内，距高铁耒阳西站不足 3 公里，出站即可望见山门方向。</p><p>自驾请按现场指引停车；团体大巴请提前与客堂联系。</p>",
        "faqGroup": "visit",
        "sortOrder": 20,
    }),
    ("nl_faq", {
        "title": "来寺着装有什么要求？",
        "summary": "宽松素色衣履为宜，勿穿短裙、拖鞋；殿内止语、手机静音。",
        "content": "<p>寺院通启明确：着宽松素色衣履，勿穿短裙拖鞋；法会期间手机调至静音，止语摄心；殿内勿饮食、勿喧哗。</p>",
        "faqGroup": "visit",
        "sortOrder": 30,
    }),
    ("nl_faq", {
        "title": "法会怎么参加？需要报名吗？",
        "summary": "法会通启见「法讯」栏；牌位登记与随喜请经客堂，本站不设在线报名与支付。",
        "content": "<p>各法会时间与内容见「法讯 · 法会」栏，均为线下活动信息展示。</p><p>牌位登记、供斋等请提前至客堂办理，或致电 18890285548（微信同号）。<strong>本站不提供在线报名、在线支付或收款账号。</strong></p>",
        "faqGroup": "event",
        "sortOrder": 40,
    }),
    # ── 文创法物（仅展示与请购指引）──
    ("nl_product", {
        "title": "念珠（菩提子）",
        "summary": "常用念珠，便于计数摄心；客堂请购，本站不作线上交易。",
        "content": "<p>菩提子念珠，粒数规整，适合日常持名计数。</p><p><strong>请购请至客堂，本站仅作展示，不设线上支付。</strong></p>",
        "price": 0,
        "spec": "108 粒",
        "stock": 0,
        "buyNote": "客堂请购",
        "evidenceLevel": "D",
        "sortOrder": 10,
    }),
    ("nl_product", {
        "title": "环保香（寺院自制）",
        "summary": "低烟环保香，供殿内使用；法会期间寺院统一提供。",
        "content": "<p>寺院提供环保香烛，法会期间勿外带香烛。日常供香一支即可，以心为本。</p><p><strong>请购请至客堂，本站不设线上支付。</strong></p>",
        "price": 0,
        "spec": "一盒",
        "stock": 0,
        "buyNote": "客堂请购",
        "evidenceLevel": "D",
        "sortOrder": 20,
    }),
]


def run(kind, payload):
    fd, path = tempfile.mkstemp(suffix=".json")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    r = subprocess.run([PY, CLI, "publish", "--kind", kind, "--json-file", path,
                        "--status", "published"],
                       capture_output=True, text=True, encoding="utf-8", errors="ignore")
    os.unlink(path)
    out = (r.stdout or "").strip()
    try:
        d = json.loads(out)
        return d.get("articleId"), d.get("ok"), d.get("missing"), d.get("semanticErrors"), (r.stderr or "").strip()
    except Exception:
        return None, False, None, None, (out or r.stderr or "")[:200]


def main():
    ok = fail = 0
    for idx, (kind, payload) in enumerate(ITEMS):
        payload.setdefault("featuredImage", COVER + COVERS[idx % len(COVERS)] + ".webp")
        aid, good, miss, serr, err = run(kind, payload)
        if good:
            ok += 1
            print("OK   %-12s %s" % (kind, aid))
        else:
            fail += 1
            print("FAIL %-12s missing=%s errors=%s %s" % (kind, miss, serr, err))
    print("\n完成：成功 %d / 失败 %d / 共 %d" % (ok, fail, len(ITEMS)))


if __name__ == "__main__":
    main()
