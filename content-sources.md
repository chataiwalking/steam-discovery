# 80 个儿童跨学科主题：内容与知识来源

核对日期：2026-10-01。课程正文是为 2–8 岁儿童编写的原创简体中文，不逐句翻译或复制来源。`src/content/lessons.json` 是网页、字幕和本地配音的共同正文来源。

## 课程结构

- 科学、技术、工程、艺术、数学、生物、地理、历史八个领域各 10 个主题，共 80 个主题；每个主题有 2–3、4–5、6–8 岁三个年龄档，每档依次包含“看一看、动手试、发现规律”，共 240 套流程、720 段口播。
- 原有 6 个主题的 54 段口播、文本和标识保留不变，只补充领域归属；此前新增 44 个主题贡献 396 段口播，本轮生物、地理、历史各 10 课追加 270 段，合计 720 段。
- 新增主题的交互配置以 `src/content/experiments.json` 为准。低龄完成一次观察；中龄先选择目标选项、保持选项不变，用两个不同参数完整运行并比较；高龄按明确的目标值与选项运行。每次动画完成后才记录观察证据。
- 参数没有标注真实物理单位时，数字表示模型里的位置或程度。位置四、风速六等不代表真实角度、温度、长度或风速单位。所有模型都经过教学简化。

## 主题与依据

### 科学 Science：10 个主题

| 主题 | 知识依据或原创活动说明 | 概念与演示边界 |
| --- | --- | --- |
| 昼夜的秘密 | [NASA · 地球为什么有昼夜？](https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-earth-grades-5-8/) | 地球自转，让大多数地方交替经历昼夜。这里固定太阳方向、加快转速，大小和距离不按真实比例绘制。 |
| 小水滴旅行 | [USGS · 儿童水循环互动图](https://water.usgs.gov/edu/watercycle-kids-adv.html) | 真实的水蒸气是看不见的，漂浮粒子仅示意路径。云由小水滴或冰晶组成；这里展示水循环的一条简化路线。 |
| 月亮的脸 | [NASA · Moon Phases](https://science.nasa.gov/moon/moon-phases/) | 月亮本身不发光。月球绕地球运动时，从地球看见的受光部分会变化。 |
| 太阳系旅行 | [NASA · About the Planets](https://science.nasa.gov/solar-system/planets/) | 行星绕太阳公转。这里压缩了距离和时间，帮助看清轨道。 |
| 磁铁的朋友 | [Science Buddies · Floating Magnets](https://www.sciencebuddies.org/teacher-resources/lesson-plans/floating-magnets) | 同名磁极相斥，异名磁极相吸。磁铁越靠近，通常作用越明显。 |
| 沉下去还是浮起来 | [Science Buddies · Displacement and Buoyancy](https://www.sciencebuddies.org/science-fair-projects/project-ideas/Aero_p044/aerodynamics-hydrodynamics/archimedes-diameter-boat-sink) | 相同大小的物体也可能有不同的沉浮表现，要比较物体平均密度和水的密度。 |
| 种子的旅行 | [Science Buddies · Plant Basic Needs](https://www.sciencebuddies.org/teacher-resources/lesson-plans/plant-basic-needs) | 植物生长需要适量的水和光。动画加快了时间，不代表真实生长速度。 |
| 看得见的声音 | [Exploratorium · Pitch Switch](https://annex.exploratorium.edu/texnet/exhibits/sound/pitch/media/pitch_gb.pdf) | 振动越快，音调通常越高；振幅越大，声音通常越响。波纹是振动的示意。 |
| 影子变变变 | [Exploratorium · Colored Shadows](https://www.exploratorium.edu/snacks/colored-shadows) | 不透明物体挡住光会形成影子。光源方向和位置改变，影子也会改变。 |
| 水的三种样子 | [USGS · Glossary of Water Cycle Terms](https://www.usgs.gov/glossary/glossary-water-cycle-terms) | 水可以是冰、液态水和水蒸气。水蒸气不可见，白雾是细小的水滴。 |

### 技术 Technology：10 个主题

| 主题 | 知识依据或原创活动说明 | 概念与演示边界 |
| --- | --- | --- |
| 齿轮朋友 | [Science Buddies · Gear Up Your Candy](https://www.sciencebuddies.org/stem-activities/candy-gears) | 这里模拟两只相互啮合的外齿轮：转向相反，转速与齿数成反比。齿形经过简化，齿数与速度关系保持一致。 |
| 点亮小灯泡 | [Science Buddies · Electricity Tutorial](https://www.sciencebuddies.org/science-fair-projects/references/electricity-magnetism-electromagnetism-tutorial) | 简单电路闭合后电流才能通过。这里是安全的低压电路示意。 |
| 会思考的红绿灯 | [《中华人民共和国道路交通安全法实施条例》第三十八、三十九条](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_92d27a3736be4585af2357930349374c.html) | 路口有两组信号灯。模型中的小人看人行横道的红灯和绿灯，汽车看另一组灯。 |
| 机器人走迷宫 | 原创技术活动 · 机器人走迷宫；未引用外部文字或素材，不虚构参考链接。 | 机器人按照指令的方向和步数移动，清楚的指令才能得到预期结果。 |
| 阳光变电能 | [美国能源部 · Solar Photovoltaic Cell Basics](https://www.energy.gov/cmei/systems/solar-photovoltaic-cell-basics) | 太阳能板把一部分光能转成电能。光照方向和强度会影响发电。 |
| 风的发电机 | [美国能源部 · How Do Wind Turbines Work?](https://www.energy.gov/cmei/systems/how-do-wind-turbines-work) | 风推动叶片转动，带动发电机。动画只展示能量转换的主要过程。 |
| 净水小工厂 | 原创技术活动 · 净水小工厂；未引用外部文字或素材，不虚构参考链接。 | 过滤层能拦住一些悬浮杂质。看起来清澈的水不一定可以直接饮用。 |
| 远方的小消息 | 原创技术活动 · 远方的小消息；未引用外部文字或素材，不虚构参考链接。 | 用约定的长短信号可以传递消息。发送和接收的人需要知道同一套规则。 |
| 零和一的秘密 | 原创技术活动 · 零和一的秘密；未引用外部文字或素材，不虚构参考链接。 | 三个二进制位可以用零和一表示从零到七。每一位对应不同的数量。 |
| 自动门的眼睛 | 原创技术活动 · 自动门的眼睛；未引用外部文字或素材，不虚构参考链接。 | 感应器检测附近的变化，再让控制装置作出反应。不同感应器原理不同。 |

### 工程 Engineering：10 个主题

| 主题 | 知识依据或原创活动说明 | 概念与演示边界 |
| --- | --- | --- |
| 小小造桥师 | [Science in School · 桥梁如何保持稳定](https://www.scienceinschool.org/article/2023/building-bridges-how-structures-stay-upright/) | 这是比较支撑方式的定性教学演示，变形幅度经过夸张。没有真实承重计算，也不能作为实际桥梁设计依据。 |
| 跷跷板的秘密 | [TeachEngineering · Levers That Lift](https://www.teachengineering.org/lessons/cub_simp_machines_lesson03) | 力臂越长，产生相同转动效果通常需要的力越小。杠杆平衡要比较两边的力矩。 |
| 滑轮小帮手 | [TeachEngineering · Levers That Lift](https://www.teachengineering.org/lessons/cub_simp_machines_lesson03) | 理想定滑轮改变用力方向。理想动滑轮省力，但需要拉更长的绳子。 |
| 斜坡搬运工 | [TeachEngineering · Just Plane Simple](https://www.teachengineering.org/lessons/cub_simp_machines_lesson02) | 到达同样高度时，更长更缓的理想斜面能减小所需推力，但路程更长。 |
| 拱门为什么稳 | [Science in School · Building Bridges](https://www.scienceinschool.org/article/2023/building-bridges-how-structures-stay-upright/) | 拱形把荷载传向两边的支承。这个模型只展示结构关系，不计算实际承重。 |
| 稳稳的高塔 | [Exploratorium · Balance and Center of Gravity](https://annex.exploratorium.edu/xref/phenomena/balance_-_center__of_gravi.html) | 重心投影保持在支承范围内，物体才不容易倾倒。宽底座通常更稳定。 |
| 水坝工程师 | [USGS · Flow Through Water-Control Structures](https://pubs.usgs.gov/publication/ofr03473) | 水位差会推动水流。水坝的闸门可以调节放水，真实工程远比模型复杂。 |
| 起重机出动 | [TeachEngineering · Levers That Lift](https://www.teachengineering.org/lessons/cub_simp_machines_lesson03) | 起重机使用配重和支承保持平衡。吊臂伸得更远时，需要更仔细地考虑稳定性。 |
| 拉索撑起一座桥 | [Science in School · Building Bridges](https://www.scienceinschool.org/article/2023/building-bridges-how-structures-stay-upright/) | 悬索桥的桥面通过吊索连接到主缆，再把荷载传到桥塔和锚碇。这里只做定性演示。 |
| 小球蹦蹦床 | [PhET · 弹簧的弹力和势能](https://phet.colorado.edu/en/simulations/hookes-law) | 网面被压下时储存了弹性势能。用同一只球，在这个模型中，压得越深，第一次弹起越高。格数只表示相对距离。 |

### 艺术 Art：10 个主题

| 主题 | 知识依据或原创活动说明 | 概念与演示边界 |
| --- | --- | --- |
| 彩光画室 | [Exploratorium · Color Mixing Lab](https://annex.exploratorium.edu/wsw/projects/color_mixing_lab/) | 这里混合的是红、绿、蓝三种光，不是颜料。红光加绿光呈黄色，三色光比例合适时呈白色。 |
| 旋转的色轮 | 原创艺术活动 · 旋转的色轮；未引用外部文字或素材，不虚构参考链接。 | 快速交替出现的颜色会在视觉中发生混合。屏幕上的色轮是感知现象的简化演示。 |
| 对称花园 | 原创艺术活动 · 对称花园；未引用外部文字或素材，不虚构参考链接。 | 对称图案的对应部分具有相同关系，改变花瓣数量可以创作不同的节奏。 |
| 马赛克画室 | 原创艺术活动 · 马赛克画室；未引用外部文字或素材，不虚构参考链接。 | 小色块按照位置和颜色组合，可以形成更大的图案。这就是拼贴创作的一种方法。 |
| 小小陶艺师 | 原创艺术活动 · 小小陶艺师；未引用外部文字或素材，不虚构参考链接。 | 旋转的泥坯可以形成轴对称器物。改变轮廓和高度，会得到不同的造型。 |
| 节奏小乐队 | 原创艺术活动 · 节奏小乐队；未引用外部文字或素材，不虚构参考链接。 | 节奏由声音或动作出现的时间关系组成。均匀和交替的节拍带来不同的感觉。 |
| 远近的魔法 | 原创艺术活动 · 远近的魔法；未引用外部文字或素材，不虚构参考链接。 | 大小相同的物体，在透视观察中通常近大远小。平行投影可作为对照。 |
| 会动的雕塑 | 原创艺术活动 · 会动的雕塑；未引用外部文字或素材，不虚构参考链接。 | 动态雕塑把形状、平衡和运动放在一起，让空间里的图案不断变化。 |
| 光影小剧场 | 原创艺术活动 · 光影小剧场；未引用外部文字或素材，不虚构参考链接。 | 物体位于光源和幕布之间会投下影子。改变位置，可以改变影子的大小。 |
| 图案的节奏 | 原创艺术活动 · 图案的节奏；未引用外部文字或素材，不虚构参考链接。 | 重复、交替和循环可以形成图案规律。先发现一个单元，再看它怎样延续。 |

### 数学 Mathematics：10 个主题

| 主题 | 知识依据或原创活动说明 | 概念与演示边界 |
| --- | --- | --- |
| 形状与数量 | 基础数学 · 原创形状分类与计数活动；未引用外部文字或素材，不虚构参考链接。 | 把物体一个一个对应着数，每个只数一次。分类时看形状；改变排列方式，不会改变物体的总数。 |
| 数数实验室 | 原创数学活动 · 数数实验室；未引用外部文字或素材，不虚构参考链接。 | 物体只改变排列位置，数量不会改变。数数时每个物体都应只数一次。 |
| 一起有多少 | 原创数学活动 · 一起有多少；未引用外部文字或素材，不虚构参考链接。 | 把两组物体合并，可以用加法表示。数清每组，再数合起来的总数。 |
| 还剩下多少 | 原创数学活动 · 还剩下多少；未引用外部文字或素材，不虚构参考链接。 | 从一组物体里拿走一些，可以用减法表示剩下的数量。 |
| 数字小路 | 原创数学活动 · 数字小路；未引用外部文字或素材，不虚构参考链接。 | 数轴上相邻整数相差一。向右移动时数字增大，走过的格数可以帮助计数。 |
| 天平的等号 | 原创数学活动 · 天平的等号；未引用外部文字或素材，不虚构参考链接。 | 同样质量的物体，两边数量相同，理想天平就会平衡。等号表示两边相等。 |
| 分一分蛋糕 | 原创数学活动 · 分一分蛋糕；未引用外部文字或素材，不虚构参考链接。 | 分数描述整体与部分的关系。这里各份大小相等，四等份中的一份是四分之一。 |
| 谁更长 | 原创数学活动 · 谁更长；未引用外部文字或素材，不虚构参考链接。 | 测量长度要从同一起点开始，并使用相同的长度单位，才能公平比较。 |
| 地板有多大 | 原创数学活动 · 地板有多大；未引用外部文字或素材，不虚构参考链接。 | 用相同大小的方砖铺满一个平面，可以通过方砖总数比较面积。 |
| 装满一个盒子 | 原创数学活动 · 装满一个盒子；未引用外部文字或素材，不虚构参考链接。 | 用相同大小的小方块填满空间，可以通过小方块总数比较体积。 |

## 新增主题的明确操作目标

下面的数值与选项由固定实验配置直接生成，防止课程讲解与实际交互目标漂移。中龄比较时应保持选项相同；每次都等动画完整结束。

| 主题 | 4–5 岁比较 | 6–8 岁目标 |
| --- | --- | --- |
| 月亮的脸 | 选择从地球看；月球轨道位置：0 与 4，各运行一次 | 月球轨道位置 = 4；观察方式 = 从地球看 |
| 太阳系旅行 | 选择火星；运行速度：1 与 3，各运行一次 | 运行速度 = 3；观察行星 = 火星 |
| 磁铁的朋友 | 选择异名磁极；两磁铁距离：8 与 2，各运行一次 | 两磁铁距离 = 2；相对的磁极 = 异名磁极 |
| 沉下去还是浮起来 | 选择木块；放入水中的物体数：1 与 3，各运行一次 | 放入水中的物体数 = 3；物体材料 = 木块 |
| 种子的旅行 | 选择有水有光；生长时间：1 与 6，各运行一次 | 生长时间 = 6；种植条件 = 有水有光 |
| 看得见的声音 | 选择轻轻振动；振动快慢：1 与 6，各运行一次 | 振动快慢 = 6；振动幅度 = 轻轻振动 |
| 影子变变变 | 选择圆柱；光源的高度：2 与 7，各运行一次 | 光源的高度 = 7；挡光物体 = 圆柱 |
| 水的三种样子 | 选择加热；加热程度：0 与 6，各运行一次 | 加热程度 = 6；实验过程 = 加热 |
| 点亮小灯泡 | 选择闭合；灯泡数量：1 与 2，各运行一次 | 灯泡数量 = 2；开关状态 = 闭合 |
| 会思考的红绿灯 | 选择绿灯；行人等待时间：1 与 3，各运行一次 | 行人等待时间 = 3，行人信号 = 绿灯 |
| 机器人走迷宫 | 选择向右；前进步数：1 与 4，各运行一次 | 前进步数 = 4；前进方向 = 向右 |
| 阳光变电能 | 选择朝向太阳；太阳的高度：1 与 7，各运行一次 | 太阳的高度 = 7；面板方向 = 朝向太阳 |
| 风的发电机 | 选择正常叶片；风速等级：1 与 6，各运行一次 | 风速等级 = 6；叶片状态 = 正常叶片 |
| 净水小工厂 | 选择沙和细网；加入的水量：1 与 4，各运行一次 | 加入的水量 = 4；过滤层 = 沙和细网 |
| 远方的小消息 | 选择长信号；发送次数：1 与 3，各运行一次 | 发送次数 = 3；信号长度 = 长信号 |
| 零和一的秘密 | 选择灯光编码；要表示的数：0 与 5，各运行一次 | 要表示的数 = 5；显示方式 = 灯光编码 |
| 自动门的眼睛 | 选择开启；人与门的距离：8 与 2，各运行一次 | 人与门的距离 = 2；感应器 = 开启 |
| 跷跷板的秘密 | 选择两块；支点位置：4 与 6，各运行一次 | 支点位置 = 6；右侧重物 = 两块 |
| 滑轮小帮手 | 选择动滑轮；拉绳距离：1 与 6，各运行一次 | 拉绳距离 = 6；滑轮组合 = 动滑轮 |
| 斜坡搬运工 | 选择重箱子；坡道长度：2 与 7，各运行一次 | 坡道长度 = 7；箱子重量 = 重箱子 |
| 拱门为什么稳 | 选择装上拱顶石；拱石数量：3 与 7，各运行一次 | 拱石数量 = 7；结构连接 = 装上拱顶石 |
| 稳稳的高塔 | 选择宽地基；积木层数：1 与 6，各运行一次 | 积木层数 = 6；地基宽度 = 宽地基 |
| 水坝工程师 | 选择打开；上游水位：1 与 6，各运行一次 | 上游水位 = 6；闸门 = 打开 |
| 起重机出动 | 选择有配重；吊臂伸出长度：1 与 5，各运行一次 | 吊臂伸出长度 = 5；配重 = 有配重 |
| 拉索撑起一座桥 | 选择完整吊索；桥面跨度：2 与 7，各运行一次 | 桥面跨度 = 7；吊索 = 完整吊索 |
| 小球蹦蹦床 | 选择中等球，网面下压 1 格与 6 格，各松开一次 | 网面下压 6 格，中等球 |
| 旋转的色轮 | 选择红绿蓝；色轮转速：0 与 7，各运行一次 | 色轮转速 = 7；色块组合 = 红绿蓝 |
| 对称花园 | 选择对称排列；花瓣数量：2 与 8，各运行一次 | 花瓣数量 = 8；排列方式 = 对称排列 |
| 马赛克画室 | 选择暖阳色；每行拼片数量：2 与 6，各运行一次 | 每行拼片数量 = 6；拼片颜色 = 暖阳色 |
| 小小陶艺师 | 选择圆肚；陶器的高度：2 与 6，各运行一次 | 陶器的高度 = 6；陶器轮廓 = 圆肚 |
| 节奏小乐队 | 选择强弱交替；每组节拍数：2 与 6，各运行一次 | 每组节拍数 = 6；节奏组合 = 强弱交替 |
| 远近的魔法 | 选择透视观察；物体与观察点的距离：1 与 7，各运行一次 | 物体与观察点的距离 = 7；观察方式 = 透视观察 |
| 会动的雕塑 | 选择两边均衡；悬挂物数量：2 与 6，各运行一次 | 悬挂物数量 = 6；平衡方式 = 两边均衡 |
| 光影小剧场 | 选择小兔；物体离幕布的距离：1 与 6，各运行一次 | 物体离幕布的距离 = 6；主角形状 = 小兔 |
| 图案的节奏 | 选择三色循环；重复单元数量：2 与 8，各运行一次 | 重复单元数量 = 8；排列规律 = 三色循环 |
| 数数实验室 | 选择两排；物体数量：1 与 7，各运行一次 | 物体数量 = 7；排列方式 = 两排 |
| 一起有多少 | 选择三个；加入的物体数：0 与 4，各运行一次 | 加入的物体数 = 4；原有数量 = 三个 |
| 还剩下多少 | 选择八个；拿走的物体数：0 与 3，各运行一次 | 拿走的物体数 = 3；原有数量 = 八个 |
| 数字小路 | 选择从零出发；前进步数：0 与 6，各运行一次 | 前进步数 = 6；出发点 = 从零出发 |
| 天平的等号 | 选择六个；左盘物体数：1 与 6，各运行一次 | 左盘物体数 = 6；右盘数量 = 六个 |
| 分一分蛋糕 | 选择一份；平均分成的份数：2 与 4，各运行一次 | 平均分成的份数 = 4；选中的份数 = 一份 |
| 谁更长 | 选择一个小格；积木条长度：1 与 8，各运行一次 | 积木条长度 = 8；测量单位 = 一个小格 |
| 地板有多大 | 选择三行；每行方砖数：1 与 5，各运行一次 | 每行方砖数 = 5；行数 = 三行 |
| 装满一个盒子 | 选择三层；每层积木数：1 与 4，各运行一次 | 每层积木数 = 4；积木层数 = 三层 |

## 容易误解的边界

- 月亮反射太阳光；月相是可见受光部分改变，不是月球变形，也不是通常由地球影子遮住造成。太阳系模型不按真实距离、大小和时间比例绘制。
- 水蒸气不可见，白雾由小水滴组成；水循环粒子仅表示路径。植物模型加快生长时间，水和光也不是越多越好。
- 声音的频率、振幅分别关联音调与响度，波纹不是空气中真实可见的彩线。机械动画、灯光变化与节奏动作不等于已经提供额外物理音效。
- 光的加法混色、颜料混色与快速色轮的感知混合是不同情境。色轮的显示结果还受屏幕与颜色比例影响，不要求屏幕演示必然变纯白。
- 桥梁、拱门、水坝、起重机和投石器仅展示定性关系，不输出真实承重或工程测量。简单机械说明默认理想或忽略摩擦的情境。
- 过滤能够拦住部分悬浮杂质，但清澈不代表已消毒或可以直接饮用。自动门和交通灯是简化规则模型，不替代真实设备与道路环境判断。
- 原创技术课用于练习指令、信号与编码；艺术课用于观察和创作，没有虚构外部课程授权。数学课以相同单位、一一对应、整体不变等前提解释数量与测量。

## 配音与验证

- 使用已在本机缓存的 `Kokoro-82M-v1.1-zh`、`zf_001` 和语速 0.9，保持既有第二版童声风格。这个风格来自音高与共振峰处理并补偿语速，不宣称原始说话者是真实儿童。
- 增量合成依据正文哈希与合成设置跳过原有 54 条，只制作新增 396 条。模型与虚拟环境不发布，随网站提供的是本机生成的 MP3。
- `node scripts/check-content.mjs` 检查 50 个唯一主题、各领域 10 个、150 套流程、450 条字幕口播，以及文件 SHA256、正文 SHA256、MP3 帧与时长。`--content-only` 只用于配音制作期间，不替代完整验收。
- `.venv-tts/bin/python scripts/synthesize_narration.py --verify` 对全部 MP3 进行解码、格式、时长、音量与削波检查；详细报告写入 `artifacts/audio-verification.json`。
- 技术检查不能代替人工校听，也不证明每一句的发音、自然度、适龄性已经得到真人确认。技术结果和听感证据必须分别记录。


## 生物、地理、历史新增30课

本节资料核对日期：2026-10-04。

新增课程正文为原创儿童讲解，依据以下科学机构、博物馆和教育机构资料编写。历史场景区分工艺、材料与过程，不使用统一年代旋钮解释不同文明；地理场景保留坐标、四季与地层的正确关系。

| 类别 | 主题 | 知识来源 |
| --- | --- | --- |
| 生物 | 细胞小世界 | [NHGRI · Cell](https://www.genome.gov/genetics-glossary/Cell) |
| 生物 | 花粉的旅行 | [NPS · Pollinators](https://www.nps.gov/grsm/learn/nature/pollinators.htm) |
| 生物 | 蝴蝶的成长 | [NPS · Butterfly Ecology](https://home.nps.gov/romo/learn/nature/butterfly-ecology.htm) |
| 生物 | 青蛙的成长 | [NPS · Fun With Frogs](https://www.nps.gov/teachers/classrooms/fun-with-frogs.htm) |
| 生物 | 食物链小剧场 | [NPS · Food Chains](https://www.nps.gov/teachers/classrooms/food-chain.htm) |
| 生物 | 动物的家 | [NPS · Food, Water, Shelter, Space](https://www.nps.gov/teachers/classrooms/food-water-shelter-space.htm) |
| 生物 | 一呼一吸 | [NHLBI · How Your Body Controls Breathing](https://www.nhlbi.nih.gov/health/lungs/body-controls-breathing) |
| 生物 | 心脏小泵站 | [NHLBI · How Blood Flows through the Heart](https://www.nhlbi.nih.gov/health/heart/blood-flow) |
| 生物 | 种子去旅行 | [NPS · Plant Adaptations](https://www.nps.gov/teachers/classrooms/plant-adaptations.htm) |
| 生物 | 躲猫猫的动物 | [NPS · Animal Camouflage](https://home.nps.gov/romo/animal_camouflage.htm) |
| 地理探索 | 地球的里面 | [USGS · The Interior of the Earth](https://pubs.usgs.gov/gip/interior/) |
| 地理探索 | 山川小沙盘 | [USGS · Topographic maps: Tools for planning](https://pubs.usgs.gov/publication/70039402) |
| 地理探索 | 河流去旅行 | [USGS · Rivers, Streams, and Creeks](https://www.usgs.gov/water-science-school/science/rivers-streams-and-creeks) |
| 地理探索 | 火山的秘密 | [USGS · Volcanoes of the United States](https://pubs.usgs.gov/gip/volcus/ustext.html) |
| 地理探索 | 移动的大地 | [USGS · Understanding plate motions](https://pubs.usgs.gov/gip/dynamic/understanding.html) |
| 地理探索 | 天气观察站 | [NOAA · Weather systems and patterns](https://www.noaa.gov/education/resource-collections/weather-atmosphere/weather-systems-patterns) |
| 地理探索 | 四季的脚步 | [NASA Space Place · What Causes the Seasons?](https://spaceplace.nasa.gov/seasons/en/) |
| 地理探索 | 地球上的坐标 | [NOAA · What is latitude?](https://oceanservice.noaa.gov/facts/latitude.html) |
| 地理探索 | 等高线小地图 | [USGS · What is a topographic map?](https://www.usgs.gov/faqs/what-a-topographic-map?qt-news_science_products=0) |
| 地理探索 | 地图寻路 | [USGS · Finding your way with map and compass](https://pubs.usgs.gov/publication/fs07999) |
| 历史 | 考古地层 | [English Heritage · 考古学习资料](https://www.english-heritage.org.uk/contentassets/f583b72ab49f4cb18f82b9709cd9064a/archaeology-learning-pack-final.pdf) |
| 历史 | 陶器的故事 | [The Met · 绳纹时期陶器的工艺与修复](https://www.metmuseum.org/art/collection/search/53154) |
| 历史 | 早期农耕 | [British Museum · 史前英国的农耕工具](https://www.britishmuseum.org/sites/default/files/2019-09/visit-resource_prehistoric-britain-KS2.pdf) |
| 历史 | 书写材料的旅行 | [British Museum · 在泥板上书写楔形文字](https://www.britishmuseum.org/blog/how-write-cuneiform) |
| 历史 | 一张纸的诞生 | [UNESCO · 宣纸传统制作技艺](https://ich.unesco.org/en/RL/traditional-handicrafts-of-making-xuan-paper-00201) |
| 历史 | 雕版印刷 | [Smithsonian · 中国年画的雕版工序](https://asia.si.edu/education/educator-resources/teaching-china-with-the-smithsonian/videos/new-years-prints/) |
| 历史 | 活字小工坊 | [UNESCO · 中国木活字印刷技艺](https://ich.unesco.org/en/RL/wooden-movable-type-printing-of-china-00322) |
| 历史 | 丝路商旅 | [UNESCO · 丝绸之路的陆海交流网络](https://www.unesco.org/en/silk-roads/about-silk-roads) |
| 历史 | 古代航海 | [Royal Museums Greenwich · 航海天体观测工具](https://www.rmg.co.uk/stories/space-astronomy/what-mariners-astrolabe) |
| 历史 | 铁路的变迁 | [Science Museum Group · 机车与车辆藏品](https://collection.sciencemuseumgroup.org.uk/search/categories/locomotives-and-rolling-stock) |


## 月球表面

“月亮的脸”使用 [NASA’s Scientific Visualization Studio · CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) 的 [LROC 月面颜色图](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg)。本地文件 `public/textures/lroc_color_2k.jpg` 为 2048 × 1024 的原始 JPEG。相位由三维球面的光照方向算出，台座上的月球为放大展示。2025 版素材的 SHA-256 为 `f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170`。
