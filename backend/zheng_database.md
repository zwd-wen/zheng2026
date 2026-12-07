# 数据库脚本记录

> 每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）。
> 仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-12-03 15:35 创建数据库

```sql
-- 创建项目数据库（utf8mb4 支持中文）
CREATE DATABASE IF NOT EXISTS zheng_tea
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

## 2026-12-03 15:49 创建科技新闻表并写入测试数据

```sql
CREATE TABLE IF NOT EXISTS zheng_news (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  zheng_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  zheng_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  zheng_category VARCHAR(30) NOT NULL COMMENT '新闻分类',
  zheng_source VARCHAR(50) NOT NULL COMMENT '来源媒体',
  zheng_url VARCHAR(255) DEFAULT NULL COMMENT '原文链接',
  zheng_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  zheng_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (zheng_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='科技新闻表';

INSERT INTO zheng_news (zheng_title, zheng_summary, zheng_category, zheng_source, zheng_url, zheng_views, zheng_publish_time) VALUES
('国产开源大模型发布 2.0 版本，推理成本下降四成', '新版模型在中文理解与代码生成两项基准测试中大幅提升，并首次支持端侧离线部署，多家终端厂商宣布接入。', '人工智能', '科技日报', 'https://example.com/tech/2026120201', 12860, '2026-12-02 09:30:00'),
('3 纳米车规级芯片实现规模量产', '首批芯片已交付两家整车企业，用于智能座舱与辅助驾驶域控制器，量产良率稳定在九成以上。', '芯片半导体', '电子时报', 'https://example.com/tech/2026120102', 9432, '2026-12-01 14:10:00'),
('超导量子计算原型机完成 512 比特纠错实验', '研究团队首次在 512 比特规模上验证表面码纠错方案，逻辑量子比特错误率较上一代降低一个数量级。', '量子科技', '中国科学报', 'https://example.com/tech/2026113003', 7821, '2026-11-30 10:05:00'),
('低轨卫星互联网完成首次全球组网测试', '由三百余颗卫星组成的星座完成跨洲链路测试，偏远地区实测下行速率超过 200Mbps。', '通信网络', '环球科技', 'https://example.com/tech/2026112904', 15230, '2026-11-29 18:40:00'),
('固态动力电池能量密度突破 400Wh/kg', '中试线数据显示新体系电池循环寿命超过一千次，整车续航有望提升至一千公里以上。', '新能源', '汽车之家', 'https://example.com/tech/2026112805', 10450, '2026-11-28 11:20:00'),
('人形机器人进驻汽车工厂完成三个月实训', '两台人形机器人参与总装线物料搬运与质检工序，连续作业稳定性达到 98%，企业计划扩大试点。', '机器人', '智能制造周刊', 'https://example.com/tech/2026112706', 6120, '2026-11-27 08:50:00'),
('6G 通感一体试验网在三座城市开通', '试验网同时提供通信与感知能力，可对低空飞行器进行米级定位，为低空经济提供网络基础。', '通信网络', '人民邮电报', 'https://example.com/tech/2026112607', 5890, '2026-11-26 16:15:00'),
('AI 辅助设计的新药进入二期临床', '该候选分子由生成式模型筛选得到，从靶点确认到临床前研究仅用十一个月，研发周期显著缩短。', '生物科技', '医学前沿', 'https://example.com/tech/2026112508', 4370, '2026-11-25 13:35:00'),
('国产桌面操作系统生态适配应用突破十万款', '办公、设计、工业软件等关键领域完成适配，系统装机量在政企市场保持两位数增长。', '软件生态', '计算机世界', 'https://example.com/tech/2026112409', 8310, '2026-11-24 09:00:00'),
('可回收火箭完成第十次陆地回收', '一级火箭在发射场附近精准着陆，复用次数达到五次，单次发射成本进一步下降。', '航天探索', '航天观察', 'https://example.com/tech/2026112310', 19780, '2026-11-23 20:25:00');
```

---

## 2026-12-03 15:52 创建茶文化图文表并写入测试数据

```sql
CREATE TABLE IF NOT EXISTS zheng_gallery (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  zheng_title VARCHAR(120) NOT NULL COMMENT '图文标题',
  zheng_description VARCHAR(300) NOT NULL COMMENT '图文简介',
  zheng_category VARCHAR(20) NOT NULL COMMENT '所属分类',
  zheng_image_url VARCHAR(500) NOT NULL COMMENT '图片地址',
  zheng_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  zheng_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (zheng_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='茶文化图文表';

INSERT INTO zheng_gallery (zheng_title, zheng_description, zheng_category, zheng_image_url, zheng_views, zheng_publish_time) VALUES
('西湖龙井：一芽一叶的春日清香', '清明前后的狮峰山麓，茶农只采一芽一叶，摊青、辉锅之后成就这一杯清冽豆香。', '绿茶', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20green%20tea%20leaves%20in%20a%20white%20porcelain%20bowl%2C%20misty%20tea%20garden%20background%2C%20soft%20morning%20light%2C%20photorealistic&image_size=landscape_4_3', 9860, '2026-04-02 08:20:00'),
('白毫银针：只在清明前采下的芽头', '不炒不揉，只经萎凋与干燥，满披白毫的芽头在杯中缓缓舒展，汤色浅杏而清甜。', '白茶', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Silver%20needle%20white%20tea%20buds%20close-up%20on%20a%20bamboo%20tray%2C%20soft%20diffused%20light%2C%20photorealistic&image_size=landscape_4_3', 7420, '2026-03-28 10:05:00'),
('武夷岩茶：炭火焙出的岩骨花香', '传统炭焙需经数道火功，肉桂的辛锐与水仙的醇厚，都藏在这一缕木质焦香里。', '乌龙茶', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Wuyi%20rock%20oolong%20tea%20leaves%20roasting%20over%20charcoal%20fire%2C%20warm%20amber%20tones%2C%20photorealistic&image_size=landscape_4_3', 6810, '2026-03-20 15:40:00'),
('普洱饼茶：时间陈化出的醇厚', '晒青毛茶经蒸压成饼，在通风干燥的仓房中慢慢转化，十年之后汤色红浓、滋味绵滑。', '黑茶', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Aged%20Pu-erh%20tea%20cake%20wrapped%20in%20rice%20paper%20on%20a%20wooden%20table%2C%20natural%20light%2C%20photorealistic&image_size=landscape_4_3', 8320, '2026-03-15 09:15:00'),
('铁观音：七泡有余香的兰韵', '安溪传统工艺讲究「绿叶红镶边」，盖碗高冲之下，兰花香一层层铺开。', '乌龙茶', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tieguanyin%20oolong%20tea%20brewing%20in%20a%20white%20gaiwan%2C%20rising%20steam%2C%20minimal%20composition%2C%20photorealistic&image_size=landscape_4_3', 5970, '2026-03-10 14:30:00'),
('宋代点茶：一盏茶汤里的风雅', '碾茶为末，注汤击拂，乳花咬盏。复原宋人点茶，是把日常喝成一门审美。', '茶艺', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chinese%20tea%20whisking%20with%20a%20bamboo%20whisk%20in%20a%20dark%20glazed%20bowl%2C%20zen%20atmosphere%2C%20photorealistic&image_size=landscape_4_3', 11240, '2026-02-28 11:50:00'),
('一间茶室：留白处的安静', '原木、素墙、一束斜光。茶室不必大，容得下一只壶与两个人的沉默就好。', '茶空间', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Minimal%20tea%20room%20with%20a%20wooden%20table%20and%20ceramic%20teapot%2C%20warm%20sunlight%2C%20photorealistic&image_size=landscape_4_3', 4650, '2026-02-20 16:10:00'),
('采茶人：山雾里的清晨', '天光未亮便上山，竹篓里的嫩芽带着露水。一杯茶的起点，是茶农弯腰的清晨。', '人文', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tea%20pickers%20with%20bamboo%20baskets%20in%20a%20terraced%20tea%20garden%2C%20morning%20mist%2C%20documentary%20photography&image_size=landscape_4_3', 12380, '2026-02-12 07:45:00');
```

---

## 2026-12-03 16:20 创建茶分类、茶品、用户、收藏表并写入测试数据

```sql
-- 按外键依赖顺序清理旧表，便于在新机器上完整重建
DROP TABLE IF EXISTS zheng_favorite;
DROP TABLE IF EXISTS zheng_tea;
DROP TABLE IF EXISTS zheng_user;
DROP TABLE IF EXISTS zheng_category;

-- 茶分类表
CREATE TABLE IF NOT EXISTS zheng_category (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  zheng_name VARCHAR(30) NOT NULL COMMENT '分类名称',
  zheng_slug VARCHAR(50) NOT NULL COMMENT '分类英文标识',
  zheng_intro VARCHAR(200) NOT NULL DEFAULT '' COMMENT '分类简介',
  zheng_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类封面图',
  zheng_sort INT NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  PRIMARY KEY (zheng_id),
  UNIQUE KEY uk_zheng_category_slug (zheng_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='茶分类表';

INSERT INTO zheng_category (zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort) VALUES
('绿茶', 'green-tea', '不发酵茶，杀青后保留鲜叶本味，清汤绿叶，鲜爽回甘。', '/images/tea_garden_morning.jpg', 1),
('白茶', 'white-tea', '轻微发酵，不炒不揉，只经萎凋与干燥，满披白毫，清甜柔和。', '/images/white_tea_buds.jpg', 2),
('黄茶', 'yellow-tea', '在杀青后增加闷黄工序，汤色杏黄，滋味比绿茶更醇和。', '/images/tea_garden_morning.jpg', 3),
('乌龙茶', 'oolong-tea', '半发酵茶，做青与焙火并重，香气层次丰富，七泡有余香。', '/images/tea_ceremony.jpg', 4),
('红茶', 'black-tea', '全发酵茶，茶多酚氧化充分，汤色红艳，甜香温润。', '/images/tea_room_interior.jpg', 5),
('黑茶', 'dark-tea', '后发酵茶，经渥堆或长期陈化，汤色红浓，滋味醇厚绵滑。', '/images/puerh_tea_cake.jpg', 6),
('茶器', 'tea-ware', '盖碗、紫砂、茶则与公道杯，器为茶之父，好器方能衬出茶味。', '/images/tea_room_interior.jpg', 7),
('茶艺', 'tea-art', '从唐煮宋点到明清瀹饮，冲泡手法与茶席布置都是生活的审美。', '/images/tea_ceremony.jpg', 8);

-- 茶品表
CREATE TABLE IF NOT EXISTS zheng_tea (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '茶品ID',
  zheng_category_id INT UNSIGNED NOT NULL COMMENT '所属分类ID',
  zheng_title VARCHAR(120) NOT NULL COMMENT '茶品名称',
  zheng_subtitle VARCHAR(200) NOT NULL DEFAULT '' COMMENT '副标题',
  zheng_summary VARCHAR(500) NOT NULL COMMENT '简介',
  zheng_content TEXT NOT NULL COMMENT '正文，段落以空行分隔',
  zheng_tags VARCHAR(200) NOT NULL DEFAULT '' COMMENT '标签，逗号分隔',
  zheng_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图',
  zheng_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  zheng_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (zheng_id),
  KEY idx_zheng_tea_category (zheng_category_id),
  KEY idx_zheng_tea_publish (zheng_publish_time),
  CONSTRAINT fk_zheng_tea_category FOREIGN KEY (zheng_category_id) REFERENCES zheng_category (zheng_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='茶品表';

INSERT INTO zheng_tea (zheng_category_id, zheng_title, zheng_subtitle, zheng_summary, zheng_content, zheng_tags, zheng_cover, zheng_views, zheng_publish_time) VALUES
(1, '西湖龙井', '一芽一叶的春日清香', '清明前后的狮峰山麓，茶农只取一芽一叶初展，摊青、辉锅之后成就这一杯清冽豆香。', '狮峰山麓的清明前后，茶农在晨雾里只取一芽一叶初展，竹篓里的嫩芽还带着露水。采摘标准严苛，一亩茶园一个春天也只能摊出几斤干茶。\n\n鲜叶下山后先摊青六到八小时，让青草气散尽，再入锅杀青。铁锅温度要在一百八十度上下，手掌离锅底半尺便能感到灼热，抖、搭、拓、甩，手法全凭经验。\n\n辉锅是龙井成形与提香的关键，十指压、推、扣、抓，茶条在锅中渐渐扁平光滑，豆香与兰香一层层被压出来。全程不揉不捻，才有了龙井特有的扁平挺直。\n\n冲泡用八十五度左右的山泉水，玻璃杯下投三克茶，先注水没过茶叶润一润，再沿杯壁高冲。汤色嫩绿明亮，入口鲜爽，回甘里带着一点炒豆子的甜。', '绿茶,西湖,春茶', '/images/longjing_tea_processing.jpg', 9860, '2026-04-02 08:20:00'),
(1, '洞庭碧螺春', '吓煞人香的明前嫩芽', '太湖洞庭东山的花果间种，让碧螺春天生带一缕花果香，卷曲成螺，白毫隐翠。', '碧螺春产自太湖洞庭东山与西山，茶树与枇杷、杨梅间种，根系共享一片土壤，茶汤里便有了隐约的果香。\n\n采摘要赶在春分至清明之间，只取一芽一叶，芽叶细嫩得像刚抽出的柳丝。当地人说一斤干茶要六到七万个芽头，采茶人的指尖一个春天都是绿的。\n\n杀青、揉捻、搓团显毫、烘干，四道工序在同一个锅里完成。手不离茶、茶不离锅，揉团时力道由轻到重，白毫被一点点搓出，茶条卷曲如螺。\n\n八十五度水温上投法冲泡，芽叶徐徐沉底，汤色碧绿清澈，香气清高持久，入口鲜醇，咽下之后喉间泛起清甜。', '绿茶,洞庭,明前', '/images/tea_garden_morning.jpg', 7420, '2026-03-28 09:40:00'),
(2, '白毫银针', '只在清明前采下的芽头', '不炒不揉，只经萎凋与干燥，满披白毫的芽头在杯中缓缓舒展，汤色浅杏而清甜。', '白毫银针是白茶中等级最高的品类，只采肥壮单芽，清明前十来天的晴天为最佳，雨天不采、露水未干不采。\n\n鲜芽薄摊在竹筛上，置于通风的萎凋室里自然失水，其间不翻不揉，全靠空气与时间让青气慢慢退去。\n\n干燥多用低温慢烘，保留芽头里的活性。成茶芽头肥壮挺直，满披白毫，色白如银，因此得名。\n\n冲泡宜用九十度水与玻璃杯，芽头在水中上下浮沉，像一群立着的银针。汤色浅杏黄，香气清鲜，滋味清淡却回甘绵长，存放三年以上会转出药香。', '白茶,福鼎,芽头', '/images/white_tea_buds.jpg', 7320, '2026-03-25 10:15:00'),
(2, '白牡丹', '一芽两叶的花香白茶', '一芽一二叶的采摘标准，芽叶连枝，冲泡后如牡丹初绽，花香与毫香交织。', '白牡丹采一芽一二叶，芽头与嫩叶连枝，成茶灰绿夹银白，形态舒展，像一朵尚未完全打开的牡丹。\n\n制作上沿用白茶最简的工艺：萎凋与干燥。不炒不揉，最大程度保留茶叶本身的清甜与毫香。\n\n新茶花香清扬，汤色浅黄明亮；存放两三年后，汤色转深，滋味变得稠滑，花香沉入水中，多了枣香与陈韵。\n\n用盖碗冲泡，九十五度水快出汤，前几泡清甜，五泡之后可稍作坐杯，滋味依旧稳定。适合作为日常口粮白茶。', '白茶,福鼎,陈化', '/images/white_tea_buds.jpg', 5260, '2026-03-18 14:30:00'),
(3, '君山银针', '洞庭湖上的金镶玉', '产于岳阳君山岛，芽头肥壮，闷黄之后外层金黄、内里银白，人称金镶玉。', '君山银针产于湖南岳阳君山岛，岛上土壤疏松、湖雾常年不散，茶树发芽早而芽头肥壮。\n\n采摘极为讲究，只取清明前后肥壮的单个芽头，要求芽长、芽身挺直，采下后还要经过拣剔，去除紫芽与雨水芽。\n\n区别于绿茶的关键在闷黄：杀青后趁热用纸包好，放进竹筐里保温闷上数小时，茶多酚轻微微氧化，青气退去，汤色由绿转杏黄。\n\n成茶芽身金黄、内里银白，冲泡时芽头在杯中三起三落，是君山银针最著名的景观。汤色杏黄明亮，香气清纯，滋味甘醇爽口。', '黄茶,岳阳,闷黄', '/images/tea_garden_morning.jpg', 4180, '2026-03-12 11:05:00'),
(3, '蒙顶黄芽', '蒙顶山上的一抹杏黄', '四川蒙顶山的传统黄茶，芽叶细嫩，闷黄得当，汤色杏黄，甜醇里带一点熟栗香。', '蒙顶黄芽出自四川雅安蒙顶山，自古有「扬子江中水，蒙山顶上茶」之说，是黄茶中的古老名品。\n\n采明前肥壮芽头，经杀青、初包、复炒、复包、三炒、摊放、烘干等多道工序，两次闷黄让茶色与滋味都发生变化。\n\n干茶芽叶扁平挺直，色泽嫩黄，香气清甜带熟栗香。闷黄程度拿捏得好，既不青涩也不闷熟。\n\n冲泡用八十五度水，汤色杏黄明净，入口甜醇，回甘持久。与绿茶相比，它的鲜爽更柔和，对肠胃也更友好。', '黄茶,蒙顶山,春茶', '/images/longjing_tea_processing.jpg', 3620, '2026-03-06 09:25:00'),
(4, '武夷岩茶肉桂', '岩骨花香里的辛锐', '武夷山正岩茶区的肉桂，炭火焙足三道，桂皮辛香与岩韵并存，汤感厚实。', '肉桂是武夷岩茶的当家品种之一，产自慧苑坑、牛栏坑等正岩茶区，岩壁风化的土壤让茶汤带上独特的矿物感。\n\n采摘在谷雨前后，开面采三四叶。做青是岩茶最耗神的一步，摇青与静置交替，叶片边缘碰撞出红边，青气转成花香。\n\n杀青后揉捻、初焙，再经拣剔与足火。传统炭焙要焙足三道，火功吃透，茶汤才够厚，也更耐存放。\n\n沸水高冲，前两泡快出汤。汤色橙黄明亮，桂皮香与兰花香交织，入口辛锐，咽下后喉部泛起清凉的岩韵，回甘绵长。', '乌龙茶,武夷山,岩韵', '/images/tea_ceremony.jpg', 6810, '2026-02-28 15:40:00'),
(4, '安溪铁观音', '七泡有余香的兰韵', '安溪传统工艺讲究绿叶红镶边，盖碗高冲之下，兰花香一层层铺开，观音韵清晰。', '铁观音原产福建安溪西坪镇，传统工艺做青到位，叶片边缘呈红、叶心保持翠绿，所谓绿叶红镶边。\n\n采摘标准为一芽三四叶，午后采摘最佳。晒青、晾青、摇青反复进行，让香气从青草气逐步发展为兰花香。\n\n杀青后再经揉捻、初烘、包揉、复烘，半球形的茶条紧结沉重，色泽砂绿油润。\n\n用一百度沸水与白瓷盖碗冲泡，第一泡润茶即出。香气清高如兰，汤色金黄明亮，入口醇厚，七泡之后仍有余香，这就是常说的观音韵。', '乌龙茶,安溪,兰花香', '/images/tea_ceremony.jpg', 5970, '2026-02-22 14:10:00'),
(5, '正山小种', '桐木关的松烟甜香', '世界红茶的起点，武夷山桐木关的松木熏焙，让茶汤带一缕松烟香与桂圆甜。', '正山小种产自福建武夷山桐木关，被认为是世界红茶的鼻祖，十七世纪便经由海路运往欧洲。\n\n传统工艺在萎凋与干燥阶段使用马尾松木熏焙，松烟渗入茶条，形成独特的松烟香。\n\n发酵是红茶的关键，茶多酚氧化成茶黄素与茶红素，叶片转为铜红色，青气完全散去，甜香浮现。\n\n沸水冲泡，汤色红艳明亮，松烟香与桂圆干的甜香交织，入口醇厚顺滑。加少量牛奶也很协调，是冬季很舒服的一杯茶。', '红茶,桐木关,松烟', '/images/tea_room_interior.jpg', 5650, '2026-02-16 10:50:00'),
(5, '祁门红茶', '祁门香里的花果蜜', '安徽祁门槠叶种，发酵充分，香气似花似果似蜜，被称作祁门香。', '祁门红茶产自安徽祁门一带，以槠叶种为主，山地云雾与红黄壤让茶叶内含物质丰富。\n\n采摘一芽二叶，萎凋、揉捻、发酵、烘干四步走完。发酵温度与湿度都要稳住，叶片由绿转铜红，花果香才会充分生成。\n\n成茶条索紧细，色泽乌润带金毫。香气是祁红最迷人的地方，似花、似果、似蜜，层次复杂而优雅，国际茶市上直接以祁门香命名。\n\n九十度水冲泡，汤色红艳透亮，入口甜醇，回甘中带着淡淡的花香余韵，清饮最能体会它的细腻。', '红茶,祁门,果香', '/images/tea_room_interior.jpg', 6120, '2026-02-10 16:05:00'),
(6, '十年陈普洱饼', '时间陈化出的醇厚', '晒青毛茶蒸压成饼，在通风干燥的仓房中慢慢转化，十年之后汤色红浓、滋味绵滑。', '这款普洱生茶选用云南大叶种晒青毛茶，经蒸压成饼，每饼三百五十七克，棉纸包装利于陈化。\n\n存放于昆明干仓十年，温湿度平稳，茶饼转化缓慢而干净，没有仓味，只有时间带来的陈香。\n\n冲泡前用茶针沿饼面撬取七克，醒茶一周再喝。沸水冲泡，前两泡润茶不喝，第三泡开始滋味渐出。\n\n汤色由金黄转为红浓，入口绵滑，苦涩感几乎褪尽，陈香与木香交织，尾水甜润。这样的老茶适合慢慢喝，也适合与朋友分享。', '黑茶,普洱,陈化', '/images/puerh_tea_cake.jpg', 8320, '2026-02-04 09:30:00'),
(6, '安化千两茶', '踩制在竹篓里的黑茶', '湖南安化的传统花卷茶，竹篓捆压成型，渥堆发酵后汤色橙红，菌花香明显。', '千两茶是湖南安化的传统黑茶，因每支净重约一千两而得名，茶身用竹篾捆压成圆柱形，制作全凭人工踩制。\n\n原料经过渥堆发酵，微生物参与转化，茶多酚与糖类发生变化，形成黑茶特有的醇和滋味。\n\n成茶紧压结实，需要锯取或撬取。干燥通风处可长期存放，越陈越醇，是黑茶里很有代表性的品类。\n\n沸水冲泡或煮饮皆可，汤色橙红明亮，菌花香与陈香明显，入口醇厚不涩，很适合搭配油腻的饭菜，边疆地区历来有不可一日无茶之说。', '黑茶,安化,茯砖', '/images/puerh_tea_cake.jpg', 3980, '2026-01-28 13:20:00'),
(7, '青瓷盖碗', '一只盖碗的三才之道', '盖为天、托为地、碗为人，一百三十毫升的青瓷盖碗，出汤利落，适合冲泡各类茶。', '盖碗由盖、碗、托三部分组成，古人称三才碗，盖为天、托为地、碗为人，寓意天地人合一。\n\n这只青瓷盖碗容量一百三十毫升，釉色温润，碗沿外撇，出汤时茶汤能形成漂亮的水柱，断水利落不挂水。\n\n青瓷胎体厚薄均匀，保温性适中，既不会像薄胎瓷那样散热太快，也不至于闷坏细嫩的绿茶。\n\n日常使用注意避免骤冷骤热，清洗时不用钢丝球。养得久了，釉面会泛出柔和的宝光，是茶器与人相处留下的痕迹。', '茶器,盖碗,青瓷', '/images/tea_room_interior.jpg', 3420, '2026-01-22 10:40:00'),
(7, '紫砂石瓢壶', '宜兴原矿的一把石瓢', '宜兴原矿紫泥，二百毫升经典石瓢器型，壶身稳重，出水爽利，适合冲泡乌龙与黑茶。', '石瓢是紫砂壶中的经典器型，壶身呈梯形，重心偏低，壶流为直流，出汤爽利，是很多茶人入门的第一把壶。\n\n这把壶选用宜兴原矿紫泥，泥料颗粒感明显，透气性好，长期冲泡同一种茶会慢慢养出茶锈与包浆。\n\n容量二百毫升，适合两三人对饮。壶口与壶盖配合严密，倒水时盖不落，是检验做工的一个小细节。\n\n新壶需开壶，用清水煮过再与茶同养。日常一壶侍一茶，乌龙与黑茶都很合适，用久了壶身温润如脂。', '茶器,紫砂,宜兴', '/images/tea_room_interior.jpg', 4890, '2026-01-16 15:10:00'),
(8, '宋代点茶', '一盏茶汤里的风雅', '碾茶为末，注汤击拂，乳花咬盏。复原宋人点茶，是把日常喝成一门审美。', '点茶兴于唐、盛于宋，宋人将茶饼碾成细末，放入茶盏，先注少量沸水调成茶膏，再一边注水一边用茶筅击拂。\n\n击拂讲究手腕发力，茶汤表面渐渐泛起细密的白沫，沫饽咬住盏壁不散，称为咬盏。沫色越白、持续越久，茶艺越精。\n\n宋人还有斗茶与分茶的玩法，比试茶汤沫色与持久度，甚至在茶汤上作画，称为茶百戏，是极雅致的闲情。\n\n复原点茶不必拘泥古法，一只黑釉盏、一把竹茶筅、一匙茶粉，也能在现代的午后体会到那份专注与安静。', '茶艺,点茶,宋韵', '/images/tea_ceremony.jpg', 11240, '2026-01-10 11:30:00');

-- 用户表
CREATE TABLE IF NOT EXISTS zheng_user (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  zheng_username VARCHAR(50) NOT NULL COMMENT '用户名',
  zheng_email VARCHAR(100) NOT NULL COMMENT '邮箱',
  zheng_password VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  zheng_role VARCHAR(10) NOT NULL DEFAULT 'user' COMMENT '角色：admin / user',
  zheng_created_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (zheng_id),
  UNIQUE KEY uk_zheng_user_username (zheng_username),
  UNIQUE KEY uk_zheng_user_email (zheng_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

-- 8 个测试用户，密码明文均为 123456，以下为 bcrypt 加密结果
INSERT INTO zheng_user (zheng_username, zheng_email, zheng_password, zheng_role, zheng_created_time) VALUES
('admin', 'admin@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'admin', '2026-11-01 09:00:00'),
('demo', 'demo@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-05 10:20:00'),
('wenxi', 'wenxi@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-12 14:35:00'),
('muyang', 'muyang@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-15 20:10:00'),
('qingtian', 'qingtian@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-18 08:45:00'),
('chenshan', 'chenshan@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-22 16:00:00'),
('yuxi', 'yuxi@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-26 11:25:00'),
('jinze', 'jinze@zhengtea.com', '$2b$10$biq/F4mAi3sxaf2KN0MKEO6RuafqsQS6pyXrVyM9BFLuizr8gwQAu', 'user', '2026-11-30 19:05:00');

-- 收藏表
CREATE TABLE IF NOT EXISTS zheng_favorite (
  zheng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  zheng_user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  zheng_tea_id INT UNSIGNED NOT NULL COMMENT '茶品ID',
  zheng_created_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (zheng_id),
  UNIQUE KEY uk_zheng_favorite_user_tea (zheng_user_id, zheng_tea_id),
  KEY idx_zheng_favorite_time (zheng_created_time),
  CONSTRAINT fk_zheng_favorite_user FOREIGN KEY (zheng_user_id) REFERENCES zheng_user (zheng_id) ON DELETE CASCADE,
  CONSTRAINT fk_zheng_favorite_tea FOREIGN KEY (zheng_tea_id) REFERENCES zheng_tea (zheng_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户收藏表';

INSERT INTO zheng_favorite (zheng_user_id, zheng_tea_id, zheng_created_time) VALUES
(2, 1, '2026-11-27 09:20:00'),
(3, 2, '2026-11-27 20:10:00'),
(2, 7, '2026-11-28 10:05:00'),
(4, 3, '2026-11-29 08:40:00'),
(5, 9, '2026-11-29 21:30:00'),
(6, 4, '2026-11-30 15:15:00'),
(3, 11, '2026-12-01 09:05:00'),
(7, 5, '2026-12-01 19:45:00'),
(4, 13, '2026-12-02 10:30:00'),
(8, 8, '2026-12-02 21:50:00'),
(5, 15, '2026-12-03 08:25:00'),
(6, 10, '2026-12-03 09:35:00');
```

---
