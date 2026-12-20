// Structured knowledge -> independent response -> changed conditions -> real observation.
// These are communication exercises, not exposure therapy or a diagnostic scale.
// Plain-language communication lessons. Stable IDs preserve per-tab progress.
const COMMUNICATION_LESSONS=[
 {
  "id": "observe",
  "title": "没收到回复：先分清事实和猜测",
  "why": "“还没回消息”是事实，“他看不起我”只是猜测。先看这件事急不急，再决定等一等还是联系。",
  "steps": [
   "看事实：我亲眼看到、亲耳听到了什么？",
   "认感受：我有点慌或委屈，可以先承认。",
   "留余地：原因还不知道，不急着猜对方的心思。",
   "选动作：不急就先忙自己的事；真有期限就说明时间。"
  ],
  "scene": "你给熟悉的同事发了一条普通消息，半天没收到回复。这件事不急，你也不知道对方看没看见。",
  "prompt": "你现在知道什么？你会怎么想、怎么说？",
  "example": "目前只知道他还没回。我有点不安，但原因还不清楚。这件事不急，我先忙手头的事。",
  "variants": [
   [
    "urgent",
    "情况变了：有一项你负责的工作今天必须确认，而且有工作电话可以联系。",
    "这件事需要今天三点前确认。方便时请回复；如果你不在，我会按工作安排联系值班同事。"
   ],
   [
    "clarified",
    "后来对方说手机没电了，并正常回复了你的消息。",
    "原来如此，谢谢回复。我们接着确认刚才那件事。"
   ]
  ],
  "transfer": "遇到一条不紧急的日常消息时，试着说清：哪些是事实，哪些只是我的猜测。"
 },
 {
  "id": "listen",
  "title": "自然接话：先接住对方正在说的事",
  "why": "接话不需要句句精彩。先回应对方刚说的一点，再看他想继续聊，还是想停一停。",
  "steps": [
   "先听：对方在分享、求助，还是只想有人听？",
   "接一点：回应他刚说的具体内容。",
   "轻问一句：问相关的小问题，不追问隐私。",
   "看意愿：对方要忙就收尾，安静一会儿也没关系。"
  ],
  "scene": "午休时，熟悉的同事说：“我周末去了一家小店，等了好久，不过味道挺不错。”这不是工作请求。",
  "prompt": "你会怎样自然接一句？",
  "example": "等那么久还觉得不错，看来有亮点。你最推荐哪一道？",
  "variants": [
   [
    "ending",
    "对方看了看时间，说要去忙工作，现在不想继续聊了。",
    "好，你先忙。有机会再聊。"
   ],
   [
    "support",
    "对方转而说最近很累，只想有人听听，不需要你帮他出主意。",
    "听起来这阵子挺累的。我可以听你说，不急着给建议。"
   ]
  ],
  "transfer": "下次愿意闲聊时，先回应一个具体信息，再决定问一句或自然结束。"
 },
 {
  "id": "appreciate",
  "title": "真诚感谢：夸具体，提请求要分开",
  "why": "说清“哪件事帮到了我”，比泛泛夸人更真诚。想请人额外帮忙时，另说请求，给对方选择。",
  "steps": [
   "夸具体：说对方做了什么。",
   "说帮助：这件事给你带来什么方便？",
   "真感谢：不编夸奖，不替别人抢功。",
   "请求另说：讲清想请他做什么，允许拒绝或商量。"
  ],
  "scene": "同事整理的表格让你很快找到了交接事项，你确实觉得有帮助。",
  "prompt": "你会怎样感谢这位同事？",
  "example": "你把待办和负责人分开列了，我一下就找到交接项了，谢谢。",
  "variants": [
   [
    "request",
    "你还想请对方周末额外帮忙，但这不是他的义务，他也还没答应。",
    "另外想问一下：周末能否帮我核对一页内容？不方便的话我另作安排。刚才的感谢是真心的。"
   ],
   [
    "credit",
    "你后来发现表格是团队一起整理的，这位同事只负责其中一部分。",
    "这份表格帮了我不少，谢谢你整理的交接部分，也谢谢其他同事的整理。"
   ]
  ],
  "transfer": "遇到一次真实帮助时，说清具体感谢；有额外请求就另说，不让感谢变成压力。"
 },
 {
  "id": "privacy",
  "title": "保护隐私：私事可保留，工作要交代",
  "why": "不是所有想法都要公开。但会影响别人做事的已确认安排，需要向相关的人说清楚。",
  "steps": [
   "分开看：这是我的私事，还是会影响合作的事？",
   "定范围：愿意说多少由自己决定，不必编理由。",
   "讲工作：相关的进度、交接和限制要如实说明。",
   "先问用途：没听明白就问，不把普通闲聊都当试探。"
  ],
  "scene": "普通闲聊中，同事问你下半年是否准备换工作。你还没决定，也不想聊自己的私人计划。",
  "prompt": "怎样回答，既留住空间又不说假话？",
  "example": "这方面我还没定，暂时想自己考虑。如果是工作交接的事，我们可以具体聊。",
  "variants": [
   [
    "duty",
    "现在你已经确认要离开这个项目，负责交接的人需要安排任务，但不需要知道你的私人去向。",
    "项目交接已经确认了。我会整理好未完成的事和时间，私人去向暂时不展开。"
   ],
   [
    "ordinary",
    "对方说明只是随口聊。你愿意分享一点最近的学习兴趣，也没有需要保密的内容。",
    "工作规划还没定，不过最近在学一些新东西，觉得挺有意思。"
   ]
  ],
  "transfer": "找一次低风险交流，决定愿意分享多少；如果确实影响合作，再补上必要的工作信息。"
 },
 {
  "id": "coordinate",
  "title": "互相挡路：先协调，别急着争输赢",
  "why": "两个人都可能没有坏心，却还是互相妨碍。先想怎样让事情顺利进行；有人站不稳时，安全要放前面。",
  "steps": [
   "看现场：谁要走、谁要坐，哪里挡住了？",
   "问需要：不确定就问一句，别当作自己已经知道。",
   "调动作：没有恶意，也可以挪一下位置。",
   "排先后：先看安全和实际需要，再商量谁先做什么。"
  ],
  "scene": "模拟：你准备下车，刚站起拿包；另一位乘客急着坐下，你们互相挡住了。没有碰撞、辱骂，也没发现特殊需要。",
  "prompt": "现在怎么协调，比争“谁动作快慢”更有用？",
  "example": "我拿一下包就让开，麻烦等一小会儿。先把动作顺序说清楚。",
  "variants": [
   [
    "priority",
    "对方拿着手杖，明确说自己站不稳，需要先坐。你可以先侧身，再从另一侧拿包。",
    "您先坐，我侧一下再拿包。"
   ],
   [
    "uncertain",
    "你发现对方不是要坐下，而是想从这里经过，刚才猜错了。",
    "你是要过去吗？我先让一下。"
   ]
  ],
  "transfer": "可以只做纸面模拟；或在熟悉、安全的场合商量一次先后顺序，不在拥挤车厢制造冲突。"
 },
 {
  "id": "repair",
  "title": "说错或听岔：改具体一件事就好",
  "why": "一次说话不顺，不代表你“不会社交”。把具体问题弄清，调整一个动作，就可以让对话继续。",
  "steps": [
   "说具体：是哪句话、哪个动作出了问题？",
   "认影响：确实影响了别人，就承认这一点。",
   "做调整：让对方说完、重说一句，或约个更合适的方式。",
   "留空间：不用保证对方立刻满意，也不用反复自责。"
  ],
  "scene": "讨论中，你抢先说了自己的方案。同事说：“我刚才还没讲完。”",
  "prompt": "你会怎么让对话继续？",
  "example": "刚才我抢着说了，你先讲完，我听完再补充。",
  "variants": [
   [
    "misheard",
    "对方后来说明，他是在说线上会议掉线，没听清后半句，并不是在责怪你打断。",
    "原来是连接问题。我把后半句再说一下，也确认你听到了。"
   ],
   [
    "boundary",
    "对方开始当众贬低你整个人，而不是讨论刚才打断这件事。",
    "刚才打断这点我会调整。具体问题可以继续谈，但请不要作人格评价。"
   ]
  ],
  "transfer": "下次遇到一个小误会，先弄清一件事，再做一个调整，不必反复证明自己没有恶意。"
 },
 {
  "id": "brief",
  "title": "汇报与调查：先说重点，先看证据",
  "why": "汇报要让别人很快知道当前情况；调查要先核对事实，再判断原因。原因没查清时，也可以先报已确认的进度和风险。",
  "steps": [
   "分任务：现在是在汇报情况，还是查明原因？",
   "汇报：先说已确认的结果或当前判断，再说依据和下一步。",
   "调查：可以先有猜想，再查能支持或推翻它的事实。",
   "留余地：原因未明就说明未明，有新证据就更新。"
  ],
  "scene": "你负责整理资料，已核实还差一页，预计今天17点补齐。主管问：“现在进度怎么样？”",
  "prompt": "怎样先让主管听到重点，再说明下一步？",
  "example": "资料还差一页，预计今天17点补齐。我正在核对这一页的内容；如果时间有变化，会及时说明。",
  "variants": [
   [
    "inquiry",
    "现在要查明为什么延误。只知道周一没有收到文件；谁在何时发送、是否送达，还没有核实。",
    "先核对发送和接收记录，也听相关人员说明。现在只知道没有收到，还不能认定是谁耽误。"
   ],
   [
    "risk",
    "负责人十分钟后要决定是否调整安排。已确认今天按原计划交付有风险，但原因仍未查清。",
    "今天按原计划交付有风险，原因还在核对。我先把已确认的情况和可行的调整方案报清，请你确认优先安排。"
   ]
  ],
  "transfer": "在一次低风险工作更新中，先说已确认的重点，再说依据、未知和下一步；没有工作场景时可做纸面模拟。"
 },
 {
  "id": "silence",
  "title": "可以停，也要回应：看有没有必要请求",
  "why": "没有新问题时，安静一会儿或自然结束都可以。别人需要你确认工作、安全或承诺时，要回应相关内容。自己愿意交流时，也可以先说一句。",
  "steps": [
   "看请求：对方是在闲聊，还是需要我确认一件事？",
   "看影响：不回应，会不会影响别人的必要安排？",
   "作选择：没新需求可以停；有责任就把必要内容说清。",
   "留意自己：想回应却怕说错时，可以先试一句简单的话。"
  ],
  "scene": "熟悉同事聊完午饭去向，两人安静了一会儿。没人提出新请求，也没有待确认的工作。",
  "prompt": "你需要继续找话题吗？现在怎样做也合理？",
  "example": "可以安静一会儿，或说“那我们先各忙吧”。没有新需求，不必为了填满空白继续找话。",
  "variants": [
   [
    "duty",
    "对方接着问你负责的交接材料能否在17点前交付。你已确认资料齐了，可以16点发出。",
    "资料已经齐了，我16点发给你。"
   ],
   [
    "fear",
    "对方只是普通问候，你也想回应，却因为怕说错一直躲开；没有越界行为。",
    "可以先回一句“早”。不用要求自己一下聊得很精彩，愿意时再接一句。"
   ]
  ],
  "transfer": "在熟悉、安全的交流里辨认一次：这是可以自然结束的闲聊，还是需要我说明的具体请求？只试一个小动作。"
 },
 {
  "id": "agency",
  "title": "积极面对：接受情况，先做可做的一步",
  "why": "可以承认难受、限制和不公平，再找现在能做的一步。一次失误可以改一个动作；超出能力或受到不当对待时，也可以协调资源、设界或求助。",
  "steps": [
   "看情况：发生了什么，哪些已经确认？",
   "认感受：紧张、失望或生气都可以如实承认。",
   "找一步：准备、澄清、协商、设界或求助，选一个能做的。",
   "分责任：看具体事实，不把所有结果都归到自己心态上。"
  ],
  "scene": "你准备了一次发言，临场漏了一个要点，没有严重后果，下次还有练习机会。",
  "prompt": "怎样看待这次失误，并选一个可做的调整？",
  "example": "这次漏了一个点，我有些失落。下次先写三条提纲，讲前看一眼，先改这一件事。",
  "variants": [
   [
    "limits",
    "任务量增加，靠你一个人无法按原期限完成，负责人可以协调范围和人手。",
    "按目前的人手和时间，原期限有困难。可以缩小范围或补人手，请确认哪项优先。"
   ],
   [
    "unfair",
    "对方多次当众贬低你，没有指出新的具体工作问题。",
    "具体工作问题可以谈，请停止人身评价。若还持续，我会记录具体事实，并按合适的团队渠道寻求支持。"
   ]
  ],
  "transfer": "在一次小挫折或纸面模拟中，写下一条已确认的事实，再选一个自己能做的调整；需要资源或支持时也可以提出。"
 },
 {
  "id": "focus",
  "title": "目标与反馈：抓主线，也听具体问题",
  "why": "先退一步，看清事实、感受和主要目标。没有根据的人格评价可以放下；指出真实遗漏、安全或实际影响的信息，要核对并处理。眼前进度也要结合质量、信誉和长期成本。",
  "steps": [
   "稳一下：承认委屈或生气，区分事实和自己的猜测；视角再多，也有未知。",
   "定目标：这次要解决什么？同时留意安全、质量、约定和长期影响。",
   "分信息：具体事实与影响要核对；无根据的标签、无关争辩可不接下去。",
   "选行动：解决一件关键问题，有新信息就调整；不用证明自己处处都对。"
  ],
  "scene": "你要把材料按约定交给接班同事。有人说“你就是不靠谱”，但没指出哪份材料有问题。你觉得委屈，目前还没核对交接是否有遗漏。",
  "prompt": "怎样先稳一下，再分清当前目标、需要核对的信息和可以放下的评价？",
  "example": "这句评价让我委屈，但它还没说明具体问题。我先核对材料与交接时间；如果有遗漏，请说清是哪一处。",
  "variants": [
   [
    "omission",
    "对方接着指出附件缺了一页。你核实确实漏发，接班同事因此无法继续工作。",
    "这一页确实漏发了，我先补上，再确认你能否继续处理。其他评价先放一边，具体遗漏要修复。"
   ],
   [
    "label",
    "材料已核对齐全，约定的交接也确认完成。对方仍重复“不靠谱”，没有提出新的具体问题。",
    "如果有具体材料问题，可以说清。现在交接已确认完成，我先回到下一项工作；请不要作人格评价。"
   ]
  ],
  "transfer": "在低风险交流或纸面模拟里，只分清一次：一句评价是否提供了可核实的事实？它会改变哪个必要行动？选一件要处理的事即可。"
 },
 {
  "id": "choice",
  "title": "边界与责任：能否做、值不值得做分开看",
  "why": "合理拒绝后对方失望，不足以证明你做错了；内疚也只是需要核对的信号。确实失约就具体补救。行动还要看同意、权限、约定和后果，不能只靠“没看到禁止”判断。",
  "steps": [
   "看责任：自己有没有明确答应？是否影响了别人必要的安排？",
   "分感受：可以内疚，但先查事实，不凭情绪给自己定错。",
   "做修复：有具体责任就说明和补救；合理边界可以保留。",
   "看选择：能否做、是否获准、值不值得做、后果由谁承担，分开核对。"
  ],
  "scene": "朋友邀请你参加一次自愿聚会。你已有自己的安排，没有承诺参加；你礼貌拒绝后，朋友表示失望，你有些内疚。",
  "prompt": "你需要因为朋友失望而撤回拒绝吗？你会怎样表达自己的选择？",
  "example": "谢谢你邀请，这次我已有安排，不能参加。知道你有点失望，我也珍惜我们的联系；但这次安排我想保留。",
  "variants": [
   [
    "promise",
    "换个条件：你此前明确答应给同事发资料，对方按此安排了工作。现在你核实自己漏发，确实影响了对方。",
    "我答应的资料漏发了，是这件事没有做好。我先补发并确认影响，再商量需要的补救。"
   ],
   [
    "permission",
    "你想把同事的私人聊天截图发到公开平台，没有征得同意，也没核对相关约定，只觉得“没看到法律明确禁止”。",
    "先暂停公开，核对当事人同意、隐私、授权和相关约定。如果只是需要说明工作事实，就向合适对象说明必要内容，不擅自公开原聊天。"
   ]
  ],
  "transfer": "在低风险交流或纸面模拟中，核对一次自己是否承诺过、是否有具体影响。合理拒绝可保留；确有责任时只选一项具体补救。"
 },
 {
  "id": "review",
  "title": "复盘有终点：改一件事，然后回到生活",
  "why": "复盘是为了找到可用的调整，不是反复证明自己没有问题。没有新事实时可以结束；确有遗漏仍要补救。",
  "steps": [
   "先看事实：发生了哪一件具体的事？",
   "留一点：这次有什么做法可以保留？",
   "改一点：有依据的问题只选一个可行调整。",
   "定终点：必要补救做好，没有新信息就先结束。"
  ],
  "scene": "一次普通发言漏了一个不影响安排的例子。你已记下下次用三条提纲，没有待补的工作，也没有新反馈，却还想把整段对话反复回放。",
  "prompt": "现在怎样结束这次复盘？下次什么新信息值得重新处理？",
  "example": "我已经找到一个调整：下次先看三条提纲。现在没有待办或新事实，这次先到这里，我去做接下来的事。",
  "variants": [
   [
    "new_fact",
    "后来你核实并非只是少讲例子，而是漏发一页交接材料，接班人需要这一页才能继续。",
    "这一页确实漏发了，我先补发并确认你能否继续。处理这件具体遗漏，不必重审整段对话。"
   ],
   [
    "unknown",
    "没有新的事实或待办，只是还不确定别人是不是觉得你表现不好。",
    "我现在不知道别人完整的想法，也没有新的必要事项。不需要反复回放来求确定，先回到生活。"
   ]
  ],
  "transfer": "可以只做纸面练习：留一个值得保留的点、一个需要的调整；必要补救完成后就结束，不要求每天检查自己。"
 },
 {
  "id": "support",
  "title": "独立也能合作：接受帮助，讲清范围",
  "why": "有选择地接受支持不等于失去独立。确认对方愿意、自己有权限、分工清楚；别人不能帮也可以调整安排。",
  "steps": [
   "看需要：哪里确实需要支持，不必为了证明自己全扛。",
   "核权限：哪些资料可以共享，谁能确认授权？",
   "谈分工：说清任务范围、时间和各自负责的部分。",
   "留选择：允许对方拒绝；有困难就协调其他资源。"
  ],
  "scene": "一份普通会议材料需要两人核对。你有权共享这份材料，同事主动表示愿意在今天下班前核对其中一页；你负责其余部分。",
  "prompt": "怎样接受帮助并讲清分工，而不是全推给对方或坚持独自完成？",
  "example": "谢谢，你方便核对这一页的数据吗？我来检查其余部分，今天四点前我们对一下结果；如果时间有变化请告诉我。",
  "variants": [
   [
    "permission",
    "核对内容换成了你无权外发的私人原始记录，对方愿意帮忙，但尚未获得访问授权。",
    "谢谢愿意帮忙，这份原始记录目前不能分享。我先找有权限的人确认支持方式，或使用获准共享的必要信息。"
   ],
   [
    "decline",
    "同事后来确认今天没有时间，负责人可以协调任务范围或其他支持。",
    "明白，你先处理原来的安排。我会说明目前缺少的支持，和负责人确认能否调整范围或安排其他人。"
   ]
  ],
  "transfer": "在熟悉、安全的协作中，或只做模拟：提一个范围清楚、允许拒绝的支持请求。无需为了练习制造求助。"
 },
 {
  "id": "environment",
  "title": "改善方法，也能选择更合适的环境",
  "why": "普通分歧可以协调；持续的不当对待或资源限制，也可以向外寻求支持、调整合作方式或评估其他选择。不是所有困难都靠改变心态解决。",
  "steps": [
   "分情况：是一次具体分歧、自己的遗漏，还是持续的环境问题？",
   "试协调：说明事实、需要和可行方案。",
   "找支持：适当记录必要事实，通过合适渠道求助。",
   "看代价：考虑健康、资源和过渡安排，不冲动押注单一选择。"
  ],
  "scene": "你和同事第一次为共用设备的时间发生分歧，双方都有可调整的任务，没有辱骂或威胁，也没有已确认的持续违规。",
  "prompt": "现在先怎样协调？什么变化会让你考虑寻求支持或调整合作方式？",
  "example": "我们各自需要用多久、最晚什么时候完成？可以先排一下顺序，再看是否需要负责人协调。",
  "variants": [
   [
    "persistent",
    "已多次明确说明具体问题并尝试协调，对方仍持续公开贬低人格；没有提供新的工作问题，负责人可接收情况反馈。",
    "我会保留与问题相关的必要事实，向合适渠道寻求支持，并评估能否调整合作方式。是否换岗位或离开，还要看资源和过渡安排。"
   ],
   [
    "omission",
    "这次对方指出你确实漏发了已答应的资料，你核实后确认影响了对方安排，没有新的证据表明受到持续不当对待。",
    "这份资料确实漏发了，我先补上并确认影响。这次先处理具体责任，不把所有批评都认定为环境问题。"
   ]
  ],
  "transfer": "可以做一次纸面判断：具体问题能否修复？需要什么外部支持？若考虑变化，先了解一个可行选项与代价，不必立即作重大决定。"
 },
 {
  "id": "clarify",
  "title": "协作反问：讲清依据，定好下一步",
  "why": "“有必要确认吗？”可以是在核对判断依据，不能直接推出对方拒绝或已有办法。简要解释具体顾虑，有助于共同决定；是否向上确认要看规则、权限和风险。",
  "steps": [
   "听疑问：对方在问什么依据，不急着推断动机。",
   "说一点：讲清一个会影响处理的顾虑，未知如实标明。",
   "看条件：有明确授权就据此处理；需要确认就说明依据。",
   "定下一步：商量谁确认、谁跟进；没有新信息就不再反复自证。"
  ],
  "scene": "一次普通团队协作中，同事问一项安排能否调整。你暂时没核实授权范围，建议先确认；同事问：“有必要确认吗？”当前没有已知紧急危险。",
  "prompt": "你会怎样回应这个疑问，既说明顾虑，又不猜测对方意图？",
  "example": "我拿不准这项调整是否在现有授权内，所以建议先确认这一点。你如果有明确依据，我们对一下；再商量谁来跟进确认。",
  "variants": [
   [
    "approval",
    "查到的现行规则明确要求这类调整先获得指定负责人的确认，目前尚未确认。",
    "按这条规则，这一步需要先确认。我们商量由谁联系、提供哪些必要信息，确认后同步下一步。"
   ],
   [
    "delegated",
    "查到的书面授权已覆盖这项调整，条件满足，属于你们可自行处理的普通事项，没有额外确认要求。",
    "这项调整在现有授权范围内，条件也满足，可以按约定处理。我们把各自负责的部分和后续同步说清楚。"
   ]
  ],
  "transfer": "可以只做纸面模拟；愿意时在一次低风险协作中，说明一个关键依据，再商量一个明确的下一步。无需制造反问或争论。"
 },
 {
  "id": "delivery",
  "title": "职场交接 · 守住底线，协商做法",
  "why": "准确性和必要核验要守住。交付的顺序和形式可以按实际用途协商。把未完成的部分和下一次更新时间讲清，让接手的人知道现在能用什么。",
  "steps": [
   "先确认哪些信息必须核实，接手方才能据此行动。",
   "弄清自己要核对什么，谁需要使用或确认。",
   "把当前能交付的内容、用途和下一步说清。",
   "完成约定和必要交接。出现影响后续工作的具体问题，再处理那一处。"
  ],
  "scene": "两个部门共用一份报告，由你核对关键数据并交接。接收方希望提前拿到数据做准备。数据已核对，对方同意先收核心内容，排版稿下午四点前补发。你确认来得及。",
  "prompt": "你会先发什么？请用一两句话和接收方确认接下来的安排。",
  "example": "关键数据已核对，我先发核心内容供你们准备。排版稿我四点前补发，到时请确认收到了。",
  "variants": [
   [
    "unverified",
    "换到交接前：两项关键数据仍待核对，对方希望你先发，并把整份报告标成“已确认”。其余已核对的数据可以单独用于准备。你能在下午三点前更新核对进度。",
    "两项还在核对。我先发能用于准备的已核对部分，把这两项标明待核，暂不用于汇总。我三点前更新核对进度。"
   ],
   [
    "correction",
    "换到交接后：约定的资料都发了，接收方已确认可用。有人说你“太较真”，没指出具体问题。后来接收方指出报告有一项数据与原表不一致，影响了汇总。两个时点分别怎么处理？",
    "只有评价时，我可以先结束解释。收到具体差异后，可以说“我来核对这一项。确认后我会发更正版，也会通知已经使用这项数据的同事。”"
   ]
  ],
  "transfer": "下次有合适的日常交接时，试着讲清一项：现在能用什么，谁在什么时候接着处理。也可以只做纸面模拟。"
 },
 {
  "id": "risk",
  "title": "风险隔离 · 核验后再承诺",
  "why": "请托、催促和口头转述在协作中很常见。涉及签署、付款或共享敏感信息时，先确定实际后果，再从已有的可信渠道核验。等待确认时，可以先做权限内的准备。",
  "steps": [
   "辨认这一动作会交出什么，例如权限、资料、资金或承诺。",
   "用日常可信的渠道核验身份、授权范围和真实时限。",
   "只推进权限内、可撤回的部分，明确由谁在何时更新。",
   "发现已误操作，及时通过正式渠道报告、更正并保留必要记录。"
  ],
  "scene": "同事请你今天代签一份交接单。你从日常审批系统查到有效授权，文件类型和期限都覆盖本次交接。流程允许你用自己的账号明确标注代签，同事也只要求处理这一份。",
  "prompt": "你会怎样回应，又会怎样说明自己负责的范围？",
  "example": "审批系统里这份交接单的授权已确认。我会用自己的账号按流程代签，完成后同步你。",
  "variants": [
   [
    "unverified",
    "改一个条件。审批系统里查不到授权。同事说领导口头同意了，让你现在就签，事后再补手续。签署立即生效，你仍可以先核齐材料。",
    "材料我可以先核齐。代签要先通过原审批渠道确认，我会在交接前同步核验进度。"
   ],
   [
    "disclosure",
    "换到交接后。你发现含内部信息的附件发给了错误的收件人，链接仍可访问。你有权关闭该链接，也有正式的报告渠道。现在先做什么？",
    "我先关闭链接，保留发送时间和范围，再通过正式渠道报告已知情况和处理进度。需要进一步联系收件人时，按负责人的安排处理。"
   ]
  ],
  "transfer": "选一件低风险的日常请托，或只做纸面练习。用一句话说清自己现在能做哪一步，需要确认什么才继续。"
 }
];
// Six-step review adapted from incident-analysis; everyday examples authored here.
const COMMUNICATION_GUIDES={
 "observe": {
  "memory": "**先看事情急不急，再决定等还是联系。**",
  "information": "先确认：**谁负责、几点前要答复、能找谁联系**。可以看工作约定，或问相关同事；不用追问对方去了哪里。",
  "boundary": "不急的事不用连续追问；真有工作期限，也别一直等下去。",
  "fallback": "如果快到截止时间还没回复，就按工作安排找合适的人；没有新情况时，可以继续手头的事。",
  "variants": {
   "urgent": [
    "对方现在能否回复，还不知道。",
    "现在有明确期限，继续等可能耽误工作。**把截止时间说清，再用工作渠道联系。**"
   ],
   "clarified": [
    "不需要知道对方所有想法。",
    "手机没电、后来正常回复，已经解释了这次没回消息。**有了新信息，就更新原先的猜测。**"
   ]
  }
 },
 "listen": {
  "memory": "**先回应一句，再看对方想继续还是想停。**",
  "information": "听他说了什么，看看他有没有时间。不确定时问：**“你想聊聊，还是希望我帮忙想办法？”** 这能帮你决定先听还是提建议。",
  "boundary": "对方可以结束话题；你也可以说自己能听多久，不必一直找话。",
  "fallback": "如果对方后来想要建议，再一起想办法；如果只是闲聊，接住一点内容就够。",
  "variants": {
   "ending": [
    "不必弄清对方结束聊天的所有原因。",
    "他已经说要工作了，说明现在想结束。**友好收尾就是回应，不必再追着找话。**"
   ],
   "support": [
    "他以后要不要实际帮助，还不知道。",
    "他已经说只想有人听。**先听感受，别急着替他解决问题。** 有新请求时再讨论。"
   ]
  }
 },
 "appreciate": {
  "memory": "**感谢说具体，请求另开口。**",
  "information": "从表格或参与者那里确认：**谁做了哪一部分**。要额外请人帮忙，再问是否方便，不能当作对方已答应。",
  "boundary": "感谢不等于对方欠你帮助；只夸已知的贡献，不替别人答应。",
  "fallback": "对方不方便就另作安排，感谢仍然成立；发现夸错对象，就把感谢说准确。",
  "variants": {
   "request": [
    "对方有没有空、愿不愿意，还不知道。",
    "帮过你不等于必须再帮。**把感谢和请求分开，让对方能自由答应或拒绝。**"
   ],
   "credit": [
    "其他成员各自做了多少，还没有全部弄清。",
    "现在知道是团队成果了。**感谢这位同事做的部分，也承认其他人的贡献。**"
   ]
  }
 },
 "privacy": {
  "memory": "**私事可以不说，影响工作的安排要说清。**",
  "information": "先问**“这和哪项工作安排有关？”**，确认对方需要什么。只向相关的人提供必要的交接信息，不必交代全部私事。",
  "boundary": "不想说私人去向可以直说；已确认的工作交接不要隐瞒或编造。",
  "fallback": "如果询问用途变了，就重新决定说多少；愿意闲聊时，自然分享一点也可以。",
  "variants": {
   "duty": [
    "私人去向不是这次交接需要的信息。",
    "你离开项目会影响别人安排任务。**说清交接，保留私人去向，两者可以同时做到。**"
   ],
   "ordinary": [
    "工作规划还没决定。",
    "这是普通闲聊，你也愿意分享兴趣。**愿意就自然聊，边界不是每次都要拒绝。**"
   ]
  }
 },
 "coordinate": {
  "memory": "**先看需要，再商量谁先做；安全放前面。**",
  "information": "问一句**“你是要坐下，还是要过去？”**，再看看哪边能让开。对方明确站不稳时，先协调安全位置，不用追问病史。",
  "boundary": "理解双方，不等于所有责任都各一半；不要为练习故意制造冲突。",
  "fallback": "挪位置仍不安全时，先别争抢，找可行空间或现场帮助；没弄明白时，问一句就好。",
  "variants": {
   "priority": [
    "具体健康情况不知道，也无需为让座追问。",
    "对方站不稳，而你能侧身拿包。**先让他坐稳，再拿包，更能照顾安全。**"
   ],
   "uncertain": [
    "对方经过的方向还可以再问一句。",
    "现在知道他是要经过。**问题是挡路，就先让路，不必继续争谁先坐。**"
   ]
  }
 },
 "repair": {
  "memory": "**弄清具体问题，改一个动作，不给自己贴标签。**",
  "information": "可以问**“你是没听清哪一句？”** 或确认哪个动作影响了对方。这能分清该重说、让对方讲完，还是提醒对方别做人身评价。",
  "boundary": "承认自己打断，不等于要接受别人贬低；修复也不要求对方马上满意。",
  "fallback": "发现听岔就更正；如果一直被贬低，可以暂停，约定用合适的方式继续谈具体问题。",
  "variants": {
   "misheard": [
    "重说后对方是否听清，还需要确认。",
    "新信息说明问题是没听清。**把漏掉的内容重说一次，再确认对方听到了。** 不必继续为误会解释。"
   ],
   "boundary": [
    "对方愿不愿意回到具体问题，还不知道。",
    "打断需要改，但贬低你整个人是另一件事。**可以承认具体失误，同时要求停止人身评价。**"
   ]
  }
 },
 "brief": {
  "memory": "**汇报先重点，调查先证据；未知就说明，有新信息就更新。**",
  "information": "先确认**别人现在需要作什么决定、哪些事实已核实**。查原因时可看发送记录、接收记录并询问相关人员，找能支持或推翻猜想的信息。",
  "boundary": "“先说重点”要基于已知事实；原因没查清时，不把猜想说成定论，也不等全部查完才报告重要风险。",
  "fallback": "如果新证据改变了判断，就及时更正；如果负责人要马上安排工作，先报告已确认的风险、未知与可行选择。",
  "variants": {
   "inquiry": [
    "文件是否发送、是否送达和延误原因都还需要核实。",
    "没有收到文件，不能直接推出是谁失职。**先查记录、听说明，再判断原因和责任。** 初步猜想也要接受反证。"
   ],
   "risk": [
    "具体原因和能否按调整后的安排完成，尚未确认。",
    "负责人现在需要安排工作。**先报已确认的交付风险，再说明未知和备选，不必等原因查完才开口。**"
   ]
  }
 },
 "silence": {
  "memory": "**没新需求可以停；该交代时说清；想交流时先说一句。**",
  "information": "先听清对方是否有**具体请求、截止时间或已约定的责任**。不确定时可以问“你需要我确认哪一件事？”这会决定自然收尾还是补足说明。",
  "boundary": "沉默可以是选择，也要看是否影响安全、交接或承诺。若自己想交流，只因怕说错而躲开，可以从一句简单回应开始。",
  "fallback": "闲聊转成必要工作请求时，切回事情本身；对方重复追问无关私事时，可以说明不展开，再结束话题。",
  "variants": {
   "duty": [
    "发出后对方是否收到，仍可在需要时核对。",
    "现在出现了有期限的交接请求，而且你知道能何时发。**把资料状态和发送时间说清，方便对方安排。**"
   ],
   "fear": [
    "对话会怎样继续还不知道，不需要事先保证聊得顺利。",
    "你愿意回应，对方也没有越界。**先说一句简单问候，让行动符合自己的意愿。** 可以慢慢来，不用追求完美。"
   ]
  }
 },
 "agency": {
  "memory": "**接受眼前情况，找可做的一步；需要时协调、设界或求助。**",
  "information": "先确认**任务量、可用时间、人手与具体行为**。可和相关人员核对分工、优先事项与支持渠道；不凭一时感受给自己或他人下整个人的结论。",
  "boundary": "积极面对也包括承认限制和不公平。工作困难可协商资源，被不当对待可设界；不要求压住感受或把责任全揽下来。",
  "fallback": "如果一个调整不够，就重新核对条件，协商范围或寻求支持；出现新的具体失误时，再针对那一件事负责地改。",
  "variants": {
   "limits": [
    "负责人最终会怎样调整资源，还需要协商确认。",
    "现有人手和时间不够，单靠鼓励自己不会增加资源。**把限制说清，提出范围或人手的选择，才能继续推进。**"
   ],
   "unfair": [
    "对方会不会停止、支持渠道如何处理，暂时还不知道。",
    "反复贬低是需要处理的具体行为。**说明边界、记录事实并寻求适当支持，也是积极行动。** 不必把它解释为自己心态差。"
   ]
  }
 },
 "focus": {
  "memory": "**先稳住、看事实；抓住目标，分清反馈和杂音。**",
  "information": "先问**具体哪份材料、哪一页、影响了什么工作**，再核对文件和交接确认。也看看安全、质量和约定；不把所有反馈都当干扰，也不凭一句标签猜动机。",
  "boundary": "观察者视角仍然有未知。目标导向也要顾及规则、实际影响和长期信誉，不能为了赶进度屏蔽必要反馈。",
  "fallback": "没有具体新问题时，可以结束无关争辩；如果后来出现可核实的遗漏或风险，就回来处理，不必固守最初判断。",
  "variants": {
   "omission": [
    "补发后对方能否继续工作，还需确认。",
    "附件缺页已经核实，而且影响了交接。**这条反馈能帮助完成主要目标，先补齐并确认效果。** 可以不接受人格标签，同时处理真实问题。"
   ],
   "label": [
    "无法知道对方所有想法，也不必为每句标签自证。",
    "材料与交接已核对，对方没有新增事实。**可以说明边界，结束重复评价，回到当前任务。** 后续若有具体问题，再核对处理。"
   ]
  }
 },
 "choice": {
  "memory": "**合理设界，有责修复；权限、约定和后果要核对。**",
  "information": "核对**先前承诺、对方实际依赖、当事人同意和适用约定**。可看双方的确认记录并向相关人澄清；具体法律问题随事实与地区而异，拿不准时寻求适当专业意见。",
  "boundary": "内疚或别人失望都不能单独证明做错。明确失约或影响需要具体处理；未见禁止也不能代替授权、同意或对隐私与后果的核对。",
  "fallback": "如果发现确有承诺，就商量补救；如果没有义务或实际不当影响，可以保留合理拒绝。涉及公开信息时先确认分享范围，风险未明可暂缓。",
  "variants": {
   "promise": [
    "对方受影响的范围与需要什么补救，还要核对。",
    "明确承诺且已核实漏发，与合理拒绝聚会不同。**承认具体失约、补发并确认影响，是负责地修复。** 不用把这件事扩成对整个人的否定。"
   ],
   "permission": [
    "是否获准公开、适用规则和可能影响，都尚未核清。",
    "私人聊天涉及他人的信息与权益。**先核对同意、权限、约定和后果，再决定是否及如何分享。** 不能只凭“没看到禁止”断言可以公开。"
   ]
  }
 },
 "review": {
  "memory": "**复盘找一个调整；该补救就补救，没有新信息就结束。**",
  "information": "核对有没有明确遗漏、实际影响或新的必要请求。能改变行动的信息值得查；无法验证的印象不必反复追问。",
  "boundary": "结束复盘不等于回避实际责任，也不要求自己立刻不难受。休息和普通生活不需要靠表现换取。",
  "fallback": "出现新的、会影响决定的事实再处理具体一件事；只是同一担忧重复出现时，可以允许未知并转回当前活动。",
  "variants": {
   "new_fact": [
    "接班人还受到什么实际影响，需要核对，不自行假定全部修好了。",
    "现在有已核实的遗漏，需要补发并确认；调整依据是新事实，不是反复自责。"
   ],
   "unknown": [
    "别人的完整评价仍不知道；题目未给出新的必要事项。",
    "缺少行动所需的新信息，继续回放未必解决未知。允许不确定，结束这次复盘也合理。"
   ]
  }
 },
 "support": {
  "memory": "**接受支持不失去独立；权限与分工要讲清。**",
  "information": "确认任务需要、共享权限、对方意愿、范围和时间。只获取与合作有关的必要信息，不要求对方解释全部私人原因。",
  "boundary": "合作不能替代授权，感谢不产生额外义务；不要把整项责任未经协商转给帮助者。",
  "fallback": "对方不能帮时，可以调整范围或寻找其他支持；若权限不清，先核实合规的协作路径，不擅自提供原始记录。",
  "variants": {
   "permission": [
    "是否有合适的授权方式、或可共享的必要摘要，需要向有权限的人确认。",
    "对方愿意帮不等于有权接收资料。先守住信息权限，再找可行支持，不必全扛也不越权。"
   ],
   "decline": [
    "能调整多少范围、还有哪些资源，负责人尚需确认。",
    "对方无法帮忙不是背叛。接受拒绝，再协商其他支持；不凭空承诺原期限一定完成。"
   ]
  }
 },
 "environment": {
  "memory": "**具体遗漏就修复；持续不当对待可求助，也可评估改变。**",
  "information": "区分已核实的具体事项、持续行为和可用资源；只记录相关必要事实，并保护隐私。询问合适支持渠道与过渡安排。",
  "boundary": "不把所有批评都视为敌意，不把一切责任归到自己。寻求支持、调整合作或离开都是需要条件与成本评估的选择，不是保证成功的处方。",
  "fallback": "支持暂时无效时，可继续评估替代安排；信息不足先保留判断。出现明显安全威胁时优先寻求及时安全支持，不等待反复练习。",
  "variants": {
   "persistent": [
    "反馈渠道能提供什么支持、调整合作的条件和成本还需了解。",
    "多次沟通后仍持续受贬低，可以向外寻求支持或评估改变环境，而非无限要求自己更会忍耐。"
   ],
   "omission": [
    "补发后是否解除影响，还需要和对方确认。",
    "本题证据指向自己漏发资料，先具体补救；不能用环境问题作为逃避已确认责任的理由。"
   ]
  }
 },
 "clarify": {
  "memory": "**反问先听清，依据讲够用；权限看条件，下一步说清。**",
  "information": "核对适用规则、授权范围、必要信息与实际风险；已有明确依据时可以对照。不需要追问对方私人想法，也不靠语气推断其动机。",
  "boundary": "说明依据有协作价值，不按解释字数判断是否过度。请示不是固定正确答案；已经提过建议也不自动解除共同任务中的职责。分工要协商，不能把任务单方面推给别人。",
  "fallback": "信息够用、责任与下一步说清后，可以停止重复解释。若仍有新事实或必要疑问，就回应相关内容；紧急风险按已有授权和适用要求及时响应，不以等回复延误必要行动。",
  "variants": {
   "approval": [
    "谁来联系、何时能得到回复和等待期间的可行安排，还需商量，不能假定他人会自动负责。",
    "本题已有明确确认要求，所以说明规则并分工确认；无需靠揣测同事态度来证明建议正确。"
   ],
   "delegated": [
    "执行后的结果尚未发生；是否出现新风险仍需留意。",
    "现有授权已覆盖且条件满足，可以据此处理。稳妥意味着依据条件判断，不是所有事项都再向上确认。"
   ]
  }
 },
 "delivery": {
  "memory": "**核验要求守住，交付安排可以商量。**",
  "information": "先确认接手方当前要用什么、哪些数据已经核对，以及剩余工作由谁跟进、何时更新。涉及实际决定时，把待核信息的使用限制讲清。",
  "boundary": "回看自己的表达时，可以对照三个问题。**核验状态讲清了吗？替代安排能供对方使用吗？必要的更新或交接有着落吗？** 有些承诺要等核对才做得出，可以先约定更新时间。",
  "fallback": "约定事项已完成，接手方能继续，又没有新的具体问题时，即使还有点不舒服，也可以结束解释。发现会影响接手的差错时，核对后及时更正，并同步受影响的人。",
  "variants": {
   "unverified": [
    "两项待核数据的结果，以及正式汇总是否需要调整时间，还要确认。",
    "标注“已确认”会影响下游判断。**如实说明状态，先交付可独立使用的部分，再约定进度更新时间。** 如果对方必须等完整数据才能汇总，就一起协调汇总安排。"
   ],
   "correction": [
    "差异的原因、正确数值和受影响范围还要核实。",
    "普通评价本身没有提出新的待办。**接手方给出的具体差异会影响汇总，值得重新打开这一项。** 核实后同步必要的人，把更正交接清楚。"
   ]
  }
 },
 "risk": {
  "memory": "**先核验会产生后果的一步，再推进权限内的部分。**",
  "information": "确认动作会影响谁、是否可撤回。核验签署或共享权限时，使用日常审批系统、已知的正式联系方式或内部负责人。真实期限可以一并确认。",
  "boundary": "复盘时只看三个问题。**识别了什么风险？核验渠道是否独立可靠？下一步是否在权限内？** 已确认低风险、职责明确的普通协作，可以直接推进。",
  "fallback": "权限未确认时先核材料或同步进度。若已误发，及时限制访问、报告已知事实并保留必要记录，交由相关负责人处理后续。",
  "variants": {
   "unverified": [
    "有权人是否批准、是否覆盖本次签署仍未知。",
    "此次签署立即生效，口头转述还不足以确认权限。**先用原审批渠道核验，材料准备可以继续。**"
   ],
   "disclosure": [
    "是否有人访问过链接，以及影响范围，仍需相关负责人核查。",
    "链接仍可访问，且你有权关闭。**先限制进一步访问，及时报告事实，保留必要记录。** 之后用授权渠道跟进。"
   ]
  }
 }
};
const COMMUNICATION_PRINCIPLES=[
 {
  "topic": "brief",
  "label": "汇报先重点，调查先证据",
  "when": "汇报当前情况时先说已确认的重点；查原因时先核实。未知就说明，有新证据就改。"
 },
 {
  "topic": "silence",
  "label": "该说就说清，可停就停住",
  "when": "闲聊没新需求可以结束；涉及交接、安全或承诺时回应必要内容。愿意交流也可先说一句。"
 },
 {
  "topic": "agency",
  "label": "接受情况，做可做的一步",
  "when": "允许失落，再找准备、协商、设界或求助的一步；承认资源限制和不公平。"
 },
 {
  "topic": "coordinate",
  "label": "多看一个角度，按条件调整",
  "when": "同时看双方需要、规则和实际影响；安全需要可能改变先后，责任仍按事实判断。"
 },
 {
  "topic": "focus",
  "label": "抓住目标，分清反馈与杂音",
  "when": "先稳住、核对事实；具体遗漏与安全影响要处理，无根据的标签和无关争辩可以放下。"
 },
 {
  "topic": "choice",
  "label": "合理设界，有责修复",
  "when": "感到内疚先核对承诺和影响；行动也要看同意、权限、约定与后果，不能只凭未见禁止。"
 }
];
function communicationGuide(lesson,variant){
 const g=COMMUNICATION_GUIDES[lesson.id],v=g.variants[variant[0]];
 const sections=[
  ['1 · 现在知道什么？',variant[1]+' 还不确定：'+v[0]],
  ['2 · 先问清哪件事？',g.information],
  ['3 · 为什么这样选？',v[1]],
  ['4 · 可以怎么说？',variant[2]],
  ['5 · 要留意什么？',g.boundary+' '+g.fallback],
  ['6 · 下次怎么用？','收起参考，用自己的话说：我先确认什么？为什么这么做？什么情况会让我换个做法？不必逐项填写。']
 ];
 return `<div class="learning-keynote"><span class="learning-label">记住一句</span><p>${mdBold(g.memory)}</p></div><details id="communicationGuide"><summary>完整判断思路 · 为什么这样调整</summary>${sections.map(([title,text])=>`<h3>${safe(title)}</h3><p class="learning-copy">${mdBold(text)}</p>`).join('')}<p class="learning-caution"><b>提醒：</b>这是本题参考，不是对你的原话打分。表达可以不同；读懂后，还可以换条件试一次。</p></details>`;
}
const COMMUNICATION_KEY='response-autonomy-communication-v1';
let communicationPracticing=false;
let communicationStorageOK=true;
let communicationProgress=communicationRead(),communicationLesson=communicationLastLesson();
function communicationLastLesson(){try{const selected=JSON.parse(sessionStorage.getItem(COMMUNICATION_KEY)||'{}').selected;if(COMMUNICATION_LESSONS.some(x=>x.id===selected))return selected}catch(e){}return 'observe'}
function communicationRead(){
 try{const value=JSON.parse(sessionStorage.getItem(COMMUNICATION_KEY)||'{}'),out={};for(const lesson of COMMUNICATION_LESSONS){const s=value?.[lesson.id];if(s&&[0,1,2].includes(s.stage)&&Array.isArray(s.answers)&&s.answers.length===2&&s.answers.every(x=>typeof x==='string'&&x.length<=1200)&&lesson.variants.some(v=>v[0]===s.variant))out[lesson.id]={stage:s.stage,answers:s.answers,variant:s.variant}}return out}catch(e){return {}}
}
function communicationClear(){communicationProgress={};try{sessionStorage.removeItem(COMMUNICATION_KEY)}catch(e){}}
function communicationSave(){try{sessionStorage.setItem(COMMUNICATION_KEY,JSON.stringify({...communicationProgress,selected:communicationLesson}));communicationStorageOK=true;return true}catch(e){communicationStorageOK=false;return false}}
function renderCommunication(){
 const lesson=COMMUNICATION_LESSONS.find(x=>x.id===communicationLesson)||COMMUNICATION_LESSONS[0];
 const s=communicationProgress[lesson.id]||={stage:0,answers:['',''],variant:lesson.variants[0][0]},variant=lesson.variants.find(v=>v[0]===s.variant);
 root.innerHTML=`<section class="panel"><h2>沟通方法 · 先理解，再练习</h2><p>每次只练一个小动作。允许紧张、重复、跳过或休息；不按焦虑下降升级，也不要求每句话都完美。</p>${renderPaceGuide(lesson.id)}<details id="communicationPrinciples"><summary>常用判断提醒 · 什么时候用？</summary><p class="learning-memory">先稳住，再看事实；抓住目标，分清轻重；合理设界，有责修复；条件变了，就调整。</p>${COMMUNICATION_PRINCIPLES.map(p=>`<p><b>${safe(p.label)}</b><br>${safe(p.when)}</p><button class="ghost" data-principle="${p.topic}">练一练：${safe(p.label)}</button>`).join('')}</details><label for="communicationLesson">选择能力</label><select id="communicationLesson">${COMMUNICATION_LESSONS.map(x=>`<option value="${x.id}" ${x.id===lesson.id?'selected':''}>${safe(x.title)}</option>`).join('')}</select>${renderLessonPair(lesson.id)}<details ${s.stage===0?'open':''}><summary>先记一句，再看怎么做</summary><h3>${safe(lesson.title)}</h3><p>${safe(lesson.why)}</p><p class="learning-memory">${mdBold(COMMUNICATION_GUIDES[lesson.id].memory)}</p><ol>${lesson.steps.map(x=>`<li>${safe(x)}</li>`).join('')}</ol></details><details><summary>怎么练更轻松？</summary><p>先在这里模拟；愿意时，在熟悉、安全的交流里试一个小动作。可以重复、休息或只做模拟，不用等到完全不紧张才开始。这个工具不代替心理治疗。</p><p>有情绪很正常，不用压住它。试着理解对方，也可以保留自己的需要。私事可以不展开，该如实说明的工作安排要讲清。</p></details>${s.stage<2?`<button class="primary" id="communicationStart">${s.answers[s.stage].trim()||s.stage>0?'继续表达练习':'开始表达练习'}</button>`:''}</section><section class="panel" ${!communicationPracticing&&s.stage<2?'hidden':''}><span class="pill">${s.stage===0?'独立回应':s.stage===1?'改变条件后重答':'本次模拟完成'}</span><h2 ${s.stage===2?'id="communicationOutcome" tabindex="-1"':communicationPracticing?'data-practice-focus':''}>${s.stage===0?'先写自己的判断和原话':s.stage===1?'条件变了，还用原来的说法吗？':'练习完成，带走一步'}</h2>${s.stage===2?'':`<p class="scene">${safe(lesson.scene)}</p>${s.stage>0?`<details><summary>回看第一轮原话与一种示范</summary><p class="quote-reply">${safe(s.answers[0])}</p><p>${safe(lesson.example)}</p><p class="small muted">示范不是标准答案，也不证明对方一定会这样回应。</p></details>`:''}`}${s.stage===1?`<label for="communicationVariant">改变一个条件</label><select id="communicationVariant">${lesson.variants.map(v=>`<option value="${v[0]}" ${v[0]===s.variant?'selected':''}>${safe(v[1])}</option>`).join('')}</select><p class="notice">${safe(variant[1])}</p>`:''}${s.stage<2?`<label for="communicationOwn">${s.stage===0?safe(lesson.prompt):'情况变了：你会改哪一步？现在怎么说？'}</label><textarea id="communicationOwn" ${unsavedAttrs('communication',lesson.id,String(s.stage)+':'+s.variant,'own')} maxlength="1200" placeholder="写自己的判断和一两句回应；可以保留不确定。">${safe(s.answers[s.stage])}</textarea><div class="actions"><button class="primary" id="communicationCommit" ${s.answers[s.stage].trim()?'':'disabled'}>${s.stage===0?'确认原话 · 看条件变化':'确认调整 · 查看复盘'}</button></div>`:`<div class="learning-keynote"><span class="learning-label">下次可以试一步</span><p>${safe(lesson.transfer)}</p></div><div class="actions"><button class="primary" id="communicationDone">完成，回首页</button><button class="secondary" id="communicationAgain">换个条件再练</button></div>${communicationGuide(lesson,variant)}<details><summary>回看两轮原话和条件</summary><p>${safe(lesson.scene)}</p><p class="quote-reply">${safe(s.answers[0])}</p><p>${safe(variant[1])}</p><p class="quote-reply">${safe(s.answers[1])}</p></details><button class="ghost" id="communicationTransfer">填写真实交流计划</button>`}<p class="small muted" id="communicationStatus" role="status">${communicationStorageOK?'当前课程只在本标签页暂存，不写入学习记录、不进入备份或云同步。真实计划需另行明确保存。':'暂存不可用，请自行保留需要的文字；关闭或刷新页面可能丢失。'}</p>${s.stage<2?'<button class="ghost" id="communicationRest">暂存并休息</button>':''}</section>`;
 root.insertAdjacentHTML('beforeend',renderDailyPrinciple());
 bindDailyPrinciple();
 const start=document.getElementById('communicationStart');if(start){start.hidden=communicationPracticing;firstTap(start,()=>{communicationPracticing=true;renderCommunication()})}
 document.getElementById('communicationLesson').onchange=e=>{communicationLesson=e.target.value;communicationSave();renderCommunication()};
 root.querySelectorAll('[data-principle]').forEach(button=>button.onclick=()=>{communicationLesson=button.dataset.principle;communicationSave();renderCommunication()});
 const rest=document.getElementById('communicationRest');if(rest)rest.onclick=finishPractice;
 if(s.stage<2){
  const input=document.getElementById('communicationOwn'),button=document.getElementById('communicationCommit');
  input.oninput=()=>{communicationProgress[lesson.id]=s;s.answers[s.stage]=input.value;button.disabled=!input.value.trim();if(!communicationSave())document.getElementById('communicationStatus').textContent='本标签页暂存不可用，请先自行保留需要的文字。'};
  firstTap(button,()=>{if(!input.value.trim())return;communicationProgress[lesson.id]=s;s.answers[s.stage]=input.value;s.stage++;if(s.stage===2)communicationPracticing=false;communicationSave();unsavedClear('communication',lesson.id);renderCommunication();if(s.stage===2)focusPracticeResult('communicationOutcome')});
  const select=document.getElementById('communicationVariant');if(select)select.onchange=e=>{s.variant=e.target.value;s.answers[1]='';communicationSave();renderCommunication()};
 }else{
  document.getElementById('communicationDone').onclick=finishPractice;
  mountTurnFeedback(document.getElementById('communicationTransfer'),[
   {question:lesson.scene+' '+lesson.prompt,answer:s.answers[0]},
   {question:lesson.scene+' '+variant[1],answer:s.answers[1]}
  ]);
  document.getElementById('communicationAgain').onclick=()=>{s.variant=lesson.variants.find(v=>v[0]!==s.variant)[0];s.stage=1;communicationPracticing=true;s.answers[1]='';communicationSave();renderCommunication()};
  document.getElementById('communicationTransfer').onclick=()=>planFromLesson(lesson.id,'communicationStatus');
 }
}

// Shared handoff: keep existing drafts and require the user to save a real plan.
function openRealPractice(context='',statusId='',action='',prediction=''){
 if(data.coach.draft){const status=document.getElementById(statusId);if(status)status.textContent='已有未完成模拟，请先结束该模拟，再填写新的真实交流计划。';return}
 coachPane='real';setPage('coach');unsavedRestore();
 const field=document.getElementById('realContext');
 if(!field)return;
 const values={realContext:context,realAction:action,realPrediction:prediction};
 const existing=unsavedHas('coachReal')||Object.keys(values).some(id=>document.getElementById(id).value.trim());
 if(existing){
  document.getElementById('realPlanStatus').textContent='已保留这张计划草稿。可继续编辑，或保存后再建新计划。';
 }else{
  for(const [id,value] of Object.entries(values)){
   if(!value)continue;
   const input=document.getElementById(id);
   input.value=value;
   input.dispatchEvent(new Event('input',{bubbles:true}));
  }
 }
 field.scrollIntoView({block:'center'});
}
