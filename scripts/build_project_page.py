#!/usr/bin/env python3
"""Build the project homepage in English (index.html) and Chinese (zh/index.html).

Edit the copy in EN / ZH below, then run:  python3 scripts/build_project_page.py
Only real footage is used: game captures from the Meta Store build, task clips
re-rendered from player demonstrations, and the paper figure.
"""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://iamrobotvr.github.io/"
ARXIV = "https://arxiv.org/abs/2611.33731"
HF_LIBERO = "https://huggingface.co/datasets/RoboTrainerXR/iamrobot-libero-vr"
HF_ROBOEVAL = "https://huggingface.co/datasets/RoboTrainerXR/iamrobot-roboeval-vr"
HF_ORG = "https://huggingface.co/RoboTrainerXR"
VER = "20261226"

TASKS = {t["id"]: t for t in json.loads((ROOT / "assets/data/tasks.json").read_text())["tasks"]}
WALL = [
    "libero-10-kitchen-scene3-turn-on-the-stove-and-put-the-moka-pot-on-it",
    "liftpot",
    "libero-90-kitchen-scene4-put-the-wine-bottle-on-the-wine-rack",
    "libero-10-kitchen-scene6-put-the-yellow-and-white-mug-in-the-microwave-and-close-it",
    "libero-90-kitchen-scene1-open-the-top-drawer-of-the-cabinet-and-put-the-bowl-in-it",
    "picksinglebookfromtablepositionandorientation",
    "libero-10-living-room-scene2-put-both-the-alphabet-soup-and-the-tomato-sauce-in-the-basket",
    "libero-90-kitchen-scene2-stack-the-middle-black-bowl-on-the-back-black-bowl",
    "libero-10-study-scene1-pick-up-the-book-and-place-it-in-the-back-compartment-of-the-caddy",
    "packboxpositionandorientation",
    "libero-90-kitchen-scene3-turn-on-the-stove-and-put-the-frying-pan-on-it",
    "libero-10-living-room-scene5-put-the-white-mug-on-the-left-plate-and-put-the-yellow-and-white-mug-on-the-right-plate",
]
ZH_TASK = {
    "libero-10-kitchen-scene3-turn-on-the-stove-and-put-the-moka-pot-on-it": "打开灶台，把摩卡壶放上去",
    "liftpot": "双臂抬起锅",
    "libero-90-kitchen-scene4-put-the-wine-bottle-on-the-wine-rack": "把酒瓶放到酒架上",
    "libero-10-kitchen-scene6-put-the-yellow-and-white-mug-in-the-microwave-and-close-it": "把黄白杯子放进微波炉并关门",
    "libero-90-kitchen-scene1-open-the-top-drawer-of-the-cabinet-and-put-the-bowl-in-it": "拉开上层抽屉，把碗放进去",
    "picksinglebookfromtablepositionandorientation": "从桌上拿起一本书",
    "libero-10-living-room-scene2-put-both-the-alphabet-soup-and-the-tomato-sauce-in-the-basket": "把字母汤和番茄酱都放进篮子",
    "libero-90-kitchen-scene2-stack-the-middle-black-bowl-on-the-back-black-bowl": "把中间的黑碗叠到后面的黑碗上",
    "libero-10-study-scene1-pick-up-the-book-and-place-it-in-the-back-compartment-of-the-caddy": "拿起书，放进收纳架后格",
    "packboxpositionandorientation": "双臂合上纸箱",
    "libero-90-kitchen-scene3-turn-on-the-stove-and-put-the-frying-pan-on-it": "打开灶台，把平底锅放上去",
    "libero-10-living-room-scene5-put-the-white-mug-on-the-left-plate-and-put-the-yellow-and-white-mug-on-the-right-plate": "白杯放左盘，黄白杯放右盘",
}

# label, sub-label, held-out, official, kind
BARS = {
    "en": [
        ("Standard 100%", "40 demos/task · 335k updates", 76.6, 73.5, "std"),
        ("VR only", "~20 demos/task · 127k updates", 69.6, 68.2, "vr"),
        ("VR + Standard 25%", "~20 + 10 demos/task · 210k", 66.6, 69.2, "vr"),
        ("Standard 25%", "10 demos/task · 83k updates", 58.2, 54.8, "std"),
        ("VR only, matched", "~20 demos/task · 210k updates", 65.3, 68.7, "vr matched"),
        ("Standard 25%, matched", "10 demos/task · 210k updates", 54.8, 55.8, "std matched"),
    ],
    "zh": [
        ("标准数据 100%", "每任务 40 条 · 33.5 万步", 76.6, 73.5, "std"),
        ("只用 VR", "每任务约 20 条 · 12.7 万步", 69.6, 68.2, "vr"),
        ("VR + 标准 25%", "每任务约 20 + 10 条 · 21 万步", 66.6, 69.2, "vr"),
        ("标准数据 25%", "每任务 10 条 · 8.3 万步", 58.2, 54.8, "std"),
        ("只用 VR（同步数）", "每任务约 20 条 · 21 万步", 65.3, 68.7, "vr matched"),
        ("标准 25%（同步数）", "每任务 10 条 · 21 万步", 54.8, 55.8, "std matched"),
    ],
}

GAME = [
    ("control", "control-poster"),
    ("ai", "ai-poster"),
    ("ducky", "ducky-poster"),
    ("workshop", "workshop-poster"),
    ("certificate", "certificate-poster"),
]

ICON = {
    "paper": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
    "quest": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="7" width="19" height="10" rx="4"/><circle cx="8.5" cy="12" r="1.6"/><circle cx="15.5" cy="12" r="1.6"/></svg>',
    "quote": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 7 4 12l4 5M16 7l4 5-4 5"/></svg>',
    "play": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
}

EN = dict(
    lang="en", locale="en_US", pre="", home="./", other="zh/", other_label="中文", q="",
    title="I Am Robot · Turning robot tasks into a VR game",
    desc="I Am Robot is a standalone Meta Quest game where players control simulated robot arms with their hands. Every attempt is recorded as a robot demonstration. 113 tasks and 2,795 demonstrations are public.",
    og_alt="Gameplay: a tracked hand steers a robot gripper over a basket of groceries",
    skip="Skip to content",
    nav=[("#results", "Results"), ("tasks/", "Tasks"), ("data/", "Data"), ("research/robojackvr/", "Paper")],
    sub="Turning robot tasks into a VR game for scalable demonstration collection",
    affil="CosmicFlow Technology",
    lede="I Am Robot is a standalone Meta Quest game. Players steer simulated robot arms with their own hands, and every attempt is recorded as a robot demonstration. MuJoCo physics runs on the headset, so collection needs no PC or simulation server. Policies trained only on these play-collected demonstrations reach about 91% of the success of policies trained on LIBERO's full teleoperation data.",
    b_paper="Paper", b_hf="Datasets", b_quest="Play on Quest", b_bib="BibTeX",
    teaser_btn="Watch gameplay", teaser_cap="Gameplay from the Meta Quest build (0:47), captured in the headset.",
    stats=[("113", "public tasks: 106 LIBERO, 7 RoboEval dual-arm"), ("2,795", "public player demonstrations in LeRobot v3 format"), ("21", "participants in the pre-release collection"), ("≈91%", "of full-standard success with VR-only data")],
    m_kick="Method", m_title="How it works",
    m_intro="A robot task from a benchmark becomes a playable level. The player sees a game; the dataset sees a teleoperation episode.",
    steps=[
        ("Runs on the headset", "Robot control, MuJoCo dynamics and success checks run natively on a consumer Quest. No external PC or simulation server is needed during collection."),
        ("Tasks become levels", "Each task declares its assets, controls, resets, success test and recording format. The game layer adds guidance, scoring and rewards, so new tasks reuse the same game flow."),
        ("Every attempt is data", "Attempts are recorded at 20 Hz and converted to LIBERO-format trajectories and LeRobot v3 datasets, ready for imitation learning."),
    ],
    duo=[("In the headset", "A player steers the robot arm with tracked hands."), ("In the dataset", "A recorded player demonstration, replayed in simulation. Different task.")],
    flow=[("Benchmark task", "LIBERO · RoboEval · SO101"), ("Quest level", "MuJoCo runs on the headset"), ("Player attempt", "Hands or controllers"), ("Demonstration", "20 Hz images, states, actions"), ("Policy training", "LeRobot v3 · ACT")],
    r_kick="Results · LIBERO-90 · ACT · 4 seeds", r_title="Can play-collected demonstrations train robots?",
    r_intro="We train the same ACT policy from scratch on different mixes of play-collected VR demonstrations and LIBERO's standard teleoperation data, then test it on the <b>66 LIBERO-90 tasks</b> covered by the VR data. Bars show mean success over four training seeds.",
    t_held="Held-out states", t_off="Official states",
    lg_std="Standard data only", lg_vr="Uses VR data", lg_m="Update-matched control (210k updates)", lg_ref="Dashed line: Standard 100%",
    take={
        "held": [("91%", "of the full-standard score with VR data only, using no standard demonstrations and about half as many episodes per task."), ("+11.4", "points over the 25% standard arm when training on VR data alone."), ("58.2 → 66.6", "success when VR is added to 25% of the standard data, with 75% fewer standard demonstrations.")],
        "off": [("93%", "of the full-standard score with VR data only, using no standard demonstrations and about half as many episodes per task."), ("+13.4", "points over the 25% standard arm when training on VR data alone."), ("54.8 → 69.2", "success when VR is added to 25% of the standard data, with 75% fewer standard demonstrations.")],
    },
    r_note="Held-out: initial states of 10 held-out standard demonstrations per task (660 cases). Official: 5 LIBERO initial states per task (330 cases). Training used 1,310 VR demonstrations from 21 pre-release players; the public release is a separate, overlapping set. On the 24 LIBERO-90 tasks with no VR data, VR-only success is near 0%.",
    r_more="Every task, every recipe",
    w_kick="Tasks", w_title="113 tasks, one player run each",
    w_intro="Each clip is one successful player demonstration, replayed in simulation. LIBERO tasks use one arm; RoboEval tasks use two.",
    w_more="Browse all 113 tasks", w_samples="Inspect 7 runs frame by frame",
    g_kick="The game", g_title="Free on Meta Quest",
    g_intro="Players steer the robot with tracked hands, chase scores against AI baselines and earn parts for their robot companion, Ducky. Footage below is captured in the headset.",
    game=[("Take control in VR", "Move your hand and the robot follows. Pinch to grip, open to let go."), ("Can you beat AI?", "Each round ends with your score next to AI baselines."), ("Coach Ducky", "Your robot companion walks you through the first lessons."), ("Build your Ducky", "Spend coins on parts and colors in the workshop."), ("Earn a certificate", "Levels add up to an in-game teleoperation certificate.")],
    g_play="Play free on Quest", g_press="Media kit",
    d_kick="Open data", d_title="Datasets",
    d_intro="Selected successful demonstrations, released on Hugging Face in LeRobot v3 format under CC BY-NC 4.0 (noncommercial, with attribution).",
    d_cards=[("iamrobot-libero-vr", HF_LIBERO, "Single-arm VR demonstrations on LIBERO tasks.", "106 tasks", "1,852 episodes"), ("iamrobot-roboeval-vr", HF_ROBOEVAL, "Dual-arm VR demonstrations on RoboEval tasks.", "7 tasks", "943 episodes")],
    d_go="Open on Hugging Face →",
    d_links=[("data/", "Format and quickstart"), ("samples/", "7 sample runs"), ("research/", "Research overview")],
    bib_title="Citation", bib_copy="Copy", bib_done="Copied",
    f_links=[("research/robojackvr/", "Paper page"), ("results/", "Results"), ("tasks/", "Tasks"), ("data/", "Data"), ("download/", "Quest demo"), ("press/", "Media kit")],
    f_legal="Datasets released under CC BY-NC 4.0. Task definitions come from LIBERO and RoboEval. Meta Quest is a trademark of Meta Platforms, Inc.",
)

ZH = dict(
    lang="zh-CN", locale="zh_CN", pre="../", home="./", other="../", other_label="EN", q="?lang=zh",
    title="I Am Robot · 把机器人任务做成 VR 游戏",
    desc="I Am Robot 是一款 Meta Quest 一体机游戏，玩家用双手操控仿真机械臂，每次尝试都会记录成一条机器人示范。已公开 113 个任务、2,795 条示范。",
    og_alt="游戏画面：玩家用手带着机械爪，伸向一篮子食品",
    skip="跳到正文",
    nav=[("#results", "实验结果"), ("../tasks/?lang=zh", "任务"), ("../data/?lang=zh", "数据"), ("../research/robojackvr/?lang=zh", "论文")],
    sub="把机器人任务做成 VR 游戏，让示范数据跟着玩家一起变多",
    affil="CosmicFlow Technology",
    lede="I Am Robot 是一款 Meta Quest 一体机游戏。玩家直接用双手操控仿真机械臂，每一次尝试都会记录成一条机器人示范。MuJoCo 物理仿真就在头显里跑，采集时不需要电脑，也不需要仿真服务器。只用这些玩家示范训练出的策略，成功率能达到用 LIBERO 全量遥操作数据训练的九成左右。",
    b_paper="论文", b_hf="数据集", b_quest="在 Quest 上玩", b_bib="引用",
    teaser_btn="看实机画面", teaser_cap="Meta Quest 版实机画面（0:47），都是在头显里录的。",
    stats=[("113", "个公开任务：LIBERO 106 个，RoboEval 双臂 7 个"), ("2,795", "条公开的玩家示范，LeRobot v3 格式"), ("21", "名玩家参与了上线前的采集"), ("≈91%", "只用 VR 数据，达到全量标准数据的成功率比例")],
    m_kick="方法", m_title="怎么做到的",
    m_intro="把基准里的机器人任务做成一关游戏。玩家看到的是关卡，数据集里存下的是一条遥操作轨迹。",
    steps=[
        ("全部跑在头显上", "机器人控制、MuJoCo 动力学和成功判定都在普通 Quest 上原生运行。采集时不用接电脑，也不用仿真服务器。"),
        ("任务直接变关卡", "每个任务写清楚场景资源、控制方式、复位、成功条件和录制格式；游戏层再加上引导、计分和奖励。新任务可以直接套用同一套游戏流程。"),
        ("每次尝试都是数据", "以 20 Hz 录制，转成 LIBERO 格式轨迹和 LeRobot v3 数据集，拿来就能做模仿学习。"),
    ],
    duo=[("头显里", "玩家用手势追踪操控机械臂。"), ("数据集里", "录下的玩家示范，在仿真里重新渲染（不是同一个任务）。")],
    flow=[("基准任务", "LIBERO · RoboEval · SO101"), ("Quest 关卡", "MuJoCo 在头显上运行"), ("玩家尝试", "空手或手柄"), ("示范记录", "20 Hz 图像、状态、动作"), ("训练策略", "LeRobot v3 · ACT")],
    r_kick="实验结果 · LIBERO-90 · ACT · 4 个种子", r_title="玩家玩出来的示范，能训练机器人吗？",
    r_intro="同一个 ACT 策略从零开始训练，只换训练数据：玩家的 VR 示范、LIBERO 的标准遥操作数据，或两者混合。测试覆盖 VR 数据涉及的 <b>66 个 LIBERO-90 任务</b>，柱子是四个训练种子的平均成功率。",
    t_held="预留初始状态", t_off="官方初始状态",
    lg_std="只用标准数据", lg_vr="用了 VR 数据", lg_m="同步数对照（都训练 21 万步）", lg_ref="虚线：标准数据 100%",
    take={
        "held": [("91%", "只用 VR 数据，一条标准示范都不用、每个任务的条数也只有一半左右，就达到全量标准数据的 91%。"), ("+11.4", "只用 VR 数据，比用 25% 标准数据高 11.4 个百分点。"), ("58.2 → 66.6", "在 25% 标准数据里加入 VR 数据后的成功率变化，标准示范少用了 75%。")],
        "off": [("93%", "只用 VR 数据，一条标准示范都不用、每个任务的条数也只有一半左右，就达到全量标准数据的 93%。"), ("+13.4", "只用 VR 数据，比用 25% 标准数据高 13.4 个百分点。"), ("54.8 → 69.2", "在 25% 标准数据里加入 VR 数据后的成功率变化，标准示范少用了 75%。")],
    },
    r_note="预留初始状态：每个任务取 10 条未参与训练的标准示范的起始状态，共 660 次测试。官方初始状态：每个任务 5 个 LIBERO 官方起始状态，共 330 次。训练用的是 21 名上线前玩家采集的 1,310 条 VR 示范，公开数据集是另一份有重叠的数据。在没有 VR 数据的 24 个 LIBERO-90 任务上，只用 VR 训练的成功率接近 0%。",
    r_more="看每个任务、每种配方的成绩",
    w_kick="任务", w_title="113 个任务，各放一段玩家录像",
    w_intro="每段都是一次成功的玩家示范，在仿真里重新渲染。LIBERO 任务用单臂，RoboEval 任务用双臂。",
    w_more="浏览全部 113 个任务", w_samples="逐帧查看 7 条样例",
    g_kick="游戏", g_title="Meta Quest 上免费玩",
    g_intro="玩家用手势追踪操控机器人，和 AI 比分，攒零件给自己的机器人伙伴 Ducky 换装。下面的画面都是在头显里录的。",
    game=[("在 VR 里上手操控", "手怎么动，机器人就怎么动。捏住是抓，张开是放。"), ("赢得过 AI 吗？", "每一局结束，你的分数都会和 AI 的成绩摆在一起。"), ("Ducky 教练", "机器人伙伴 Ducky 会带你过前几课。"), ("打造你的 Ducky", "在工坊里花金币换零件、换颜色。"), ("考一张证书", "通关累积起来，能拿到游戏里的遥操作证书。")],
    g_play="在 Quest 上免费玩", g_press="媒体素材",
    d_kick="公开数据", d_title="数据集",
    d_intro="精选的成功示范已发布在 Hugging Face，LeRobot v3 格式，CC BY-NC 4.0 许可（非商用，需署名）。",
    d_cards=[("iamrobot-libero-vr", HF_LIBERO, "LIBERO 任务上的单臂 VR 示范。", "106 个任务", "1,852 条示范"), ("iamrobot-roboeval-vr", HF_ROBOEVAL, "RoboEval 任务上的双臂 VR 示范。", "7 个任务", "943 条示范")],
    d_go="在 Hugging Face 打开 →",
    d_links=[("../data/?lang=zh", "数据格式和快速上手"), ("../samples/?lang=zh", "7 条样例"), ("../research/?lang=zh", "研究概览")],
    bib_title="引用", bib_copy="复制", bib_done="已复制",
    f_links=[("../research/robojackvr/?lang=zh", "论文页"), ("../results/?lang=zh", "实验结果"), ("../tasks/?lang=zh", "任务"), ("../data/?lang=zh", "数据"), ("../download/?lang=zh", "Quest 试玩"), ("../press/?lang=zh", "媒体素材")],
    f_legal="数据集采用 CC BY-NC 4.0 许可。任务定义来自 LIBERO 和 RoboEval。Meta Quest 是 Meta Platforms, Inc. 的商标。",
)

BIB = """@misc{ma2026robojackvr,
  title         = {RoboJackVR: Turning Robot Tasks into VR Games
                   for Scalable Demonstration Collection},
  author        = {Ma, Ben and Cai, Jixuan},
  year          = {2026},
  eprint        = {2611.33731},
  archivePrefix = {arXiv},
  primaryClass  = {cs.RO},
  url           = {https://arxiv.org/abs/2611.33731}
}"""

CODE = """<span class="k">from</span> lerobot.datasets.lerobot_dataset <span class="k">import</span> LeRobotDataset

ds = LeRobotDataset(<span class="s">"RoboTrainerXR/iamrobot-libero-vr"</span>)
x = ds[<span class="s">0</span>]
print(x[<span class="s">"task_id"</span>], x[<span class="s">"action"</span>].shape)   <span class="c"># 20 Hz OSC actions</span>"""

LD = {
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "Organization", "@id": SITE + "#organization", "name": "I Am Robot", "alternateName": "RoboTrainerXR", "url": SITE,
         "logo": {"@type": "ImageObject", "url": SITE + "assets/brand/icon-512.png", "width": 512, "height": 512},
         "email": "hi@cosmicflow.world", "sameAs": ["https://github.com/iamrobotvr", HF_ORG],
         "parentOrganization": {"@type": "Organization", "name": "CosmicFlow, LLC"}},
        {"@type": "WebSite", "@id": SITE + "#website", "name": "I Am Robot", "url": SITE, "inLanguage": ["en", "zh-CN"],
         "publisher": {"@id": SITE + "#organization"}},
        {"@type": "ScholarlyArticle", "headline": "RoboJackVR: Turning Robot Tasks into VR Games for Scalable Demonstration Collection",
         "author": [{"@type": "Person", "name": "Ben Ma"}, {"@type": "Person", "name": "Jixuan Cai"}], "datePublished": "2026", "url": ARXIV,
         "publisher": {"@id": SITE + "#organization"}},
    ],
}


def e(s):
    return escape(s, quote=True)


def page(L):
    p = L["pre"]
    url = SITE + ("zh/" if L["lang"] != "en" else "")
    icons = "\n".join([
        f'<link rel="icon" href="{p}favicon.ico" sizes="any">',
        *[f'<link rel="icon" type="image/png" sizes="{s}x{s}" href="{p}assets/brand/favicon-{s}.png?v=20261224">' for s in (32, 48, 96, 192)],
        f'<link rel="apple-touch-icon" href="{p}assets/brand/apple-touch-icon.png?v=20261224">',
    ])
    nav = "".join(f'<a href="{h if h.startswith("#") or h.startswith("..") else p + h}">{e(t)}</a>' for h, t in L["nav"])
    stats = "".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in L["stats"])
    flow = "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in L["flow"])
    steps = "".join(f'<div><span class="n">0{i}</span><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(L["steps"], 1))
    bars, axis = [], []
    for i, (lab, sub, held, off, kind) in enumerate(BARS["en" if L["lang"] == "en" else "zh"]):
        ref = '<span class="ref"></span>' if i else ""
        bars.append(f'<div class="bar {kind}" data-held="{held}" data-off="{off}" role="img" aria-label="{e(lab)}: {held}% / {off}%"><i style="--h:{held}%"><b>{held}</b></i>{ref}</div>')
        axis.append(f"<div><strong>{e(lab)}</strong><span>{e(sub)}</span></div>")
    take = ""
    for key in ("held", "off"):
        hidden = "" if key == "held" else " hidden"
        take += f'<div class="takeaways" data-for="{key}"{hidden}>' + "".join(f"<div><b>{e(a)}</b><p>{e(b)}</p></div>" for a, b in L["take"][key]) + "</div>"
    wall = []
    for tid in WALL:
        t = TASKS[tid]
        cap = t["instruction"] if L["lang"] == "en" else ZH_TASK[tid]
        tag = t["suite_label"]
        wall.append(f'<figure class="tile"><div class="v"><video data-src="{p}assets/clips/{tid}.mp4" poster="{p}assets/posters/{tid}.jpg" muted loop playsinline preload="none" aria-hidden="true"></video><span class="tag">{e(tag)}</span></div><figcaption>{e(cap)}</figcaption></figure>')
    game = "".join(
        f'<figure class="gcard"><div class="v"><video data-src="{p}assets/game/store/{v}.mp4" poster="{p}assets/game/store/{po}.webp" muted loop playsinline preload="none" aria-hidden="true"></video></div><h3>{e(a)}</h3><p>{e(b)}</p></figure>'
        for (v, po), (a, b) in zip(GAME, L["game"]))
    dcards = "".join(
        f'<a class="dcard" href="{h}"><code>RoboTrainerXR/{e(n)}</code><p>{e(d)}</p><div class="meta"><span>{e(a)}</span><span>{e(b)}</span><span>LeRobot v3</span><span>CC BY-NC 4.0</span></div><span class="go">{e(L["d_go"])}</span></a>'
        for n, h, d, a, b in L["d_cards"])
    dlinks = "".join(f'<a class="more" href="{h if h.startswith("..") else p + h}">{e(t)} →</a>' for h, t in L["d_links"])
    flinks = "".join(f'<a href="{h if h.startswith("..") else p + h}">{e(t)}</a>' for h, t in L["f_links"])
    q = L["q"]
    return f"""<!doctype html>
<html lang="{L['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f7f5ef">
<title>{e(L['title'])}</title>
<meta name="description" content="{e(L['desc'])}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="zh-CN" href="{SITE}zh/">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<meta property="og:title" content="{e(L['title'])}">
<meta property="og:description" content="{e(L['desc'])}">
<meta property="og:type" content="website">
<meta property="og:locale" content="{L['locale']}">
<meta property="og:site_name" content="I Am Robot">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/project/og.jpg">
<meta property="og:image:alt" content="{e(L['og_alt'])}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{icons}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500&display=swap">
<link rel="stylesheet" href="{p}assets/project/project.css?v={VER}">
<script type="application/ld+json">
{json.dumps(LD, ensure_ascii=False, indent=1)}
</script>
</head>
<body>
<a class="skip" href="#main">{e(L['skip'])}</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="{L['home']}" aria-label="I Am Robot"><img src="{p}assets/brand/icon-64.png" alt="" width="34" height="34"><img src="{p}assets/brand/wordmark-ink.png" alt="I Am Robot" width="143" height="13"><span class="sep"></span><span class="org">CosmicFlow</span></a>
    <nav aria-label="Site">{nav}<a class="lang" href="{L['other']}" hreflang="{'zh-CN' if L['lang']=='en' else 'en'}">{L['other_label']}</a></nav>
  </div>
</header>
<main id="main">
<section class="hero" aria-labelledby="title">
  <canvas class="dots" data-video="hero-src" aria-hidden="true"></canvas>
  <video id="hero-src" data-src="{p}assets/game/store/control.mp4" muted loop playsinline preload="none" class="src" aria-hidden="true"></video>
  <div class="wrap">
    <h1 id="title">I Am Robot</h1>
    <p class="sub">{e(L['sub'])}</p>
    <ul class="authors"><li>Ben Ma</li><li>Jixuan Cai</li></ul>
    <p class="affil">{e(L['affil'])}</p>
    <p class="lede">{e(L['lede'])}</p>
    <div class="btns">
      <a class="btn dark" href="{ARXIV}">{ICON['paper']}{e(L['b_paper'])} · arXiv</a>
      <a class="btn" href="{HF_ORG}"><span class="hf" aria-hidden="true">🤗</span>{e(L['b_hf'])}</a>
      <a class="btn" href="{p}download/{q}">{ICON['quest']}{e(L['b_quest'])}</a>
      <a class="btn" href="#cite">{ICON['quote']}{e(L['b_bib'])}</a>
    </div>
  </div>
</section>

<section class="sec teaser" aria-label="Trailer">
  <div class="wrap">
    <figure>
      <div class="player">
        <video data-full="{p}assets/video/trailer-gameplay.mp4" poster="{p}assets/video/trailer-gameplay-poster.jpg" playsinline preload="none"></video>
        <button class="play" type="button"><span>{ICON['play']}{e(L['teaser_btn'])} · 0:47</span></button>
      </div>
      <figcaption>{e(L['teaser_cap'])}</figcaption>
    </figure>
    <div class="stats">{stats}</div>
  </div>
</section>

<section class="sec alt" id="method" aria-labelledby="m-title">
  <div class="wrap">
    <p class="kicker">{e(L['m_kick'])}</p>
    <h2 id="m-title">{e(L['m_title'])}</h2>
    <p class="intro">{e(L['m_intro'])}</p>
    <div class="duo">
      <figure><div class="v"><video data-src="{p}assets/game/store/control.mp4" poster="{p}assets/game/store/control-poster.webp" muted loop playsinline preload="none" aria-hidden="true"></video></div><figcaption><b>{e(L['duo'][0][0])}</b>{e(L['duo'][0][1])}</figcaption></figure>
      <span class="arrow" aria-hidden="true">→</span>
      <figure><div class="v"><video data-src="{p}assets/clips/libero-90-kitchen-scene1-open-the-top-drawer-of-the-cabinet-and-put-the-bowl-in-it.mp4" poster="{p}assets/posters/libero-90-kitchen-scene1-open-the-top-drawer-of-the-cabinet-and-put-the-bowl-in-it.jpg" muted loop playsinline preload="none" aria-hidden="true"></video></div><figcaption><b>{e(L['duo'][1][0])}</b>{e(L['duo'][1][1])}</figcaption></figure>
    </div>
    <ol class="flow">{flow}</ol>
    <div class="three">{steps}</div>
  </div>
</section>

<section class="sec" id="results" aria-labelledby="r-title">
  <div class="wrap" data-chart>
    <p class="kicker">{e(L['r_kick'])}</p>
    <div class="row-head">
      <h2 id="r-title">{e(L['r_title'])}</h2>
      <div class="toggle" role="group" aria-label="Test set"><button type="button" data-key="held" aria-pressed="true">{e(L['t_held'])}</button><button type="button" data-key="off" aria-pressed="false">{e(L['t_off'])}</button></div>
    </div>
    <p class="intro">{L['r_intro']}</p>
    <div class="chart">
      <div class="bars">{''.join(bars)}</div>
      <div class="axis">{''.join(axis)}</div>
      <div class="legend"><span><i></i>{e(L['lg_std'])}</span><span><i class="vr"></i>{e(L['lg_vr'])}</span><span><i class="m"></i>{e(L['lg_m'])}</span><span>{e(L['lg_ref'])}</span></div>
    </div>
    {take}
    <p class="note">{e(L['r_note'])}</p>
    <a class="more" href="{p}results/{q}">{e(L['r_more'])} →</a>
  </div>
</section>

<section class="sec alt" id="tasks" aria-labelledby="w-title">
  <div class="wrap">
    <p class="kicker">{e(L['w_kick'])}</p>
    <div class="row-head"><h2 id="w-title">{e(L['w_title'])}</h2><a class="more" href="{p}tasks/{q}">{e(L['w_more'])} →</a></div>
    <p class="intro">{e(L['w_intro'])}</p>
    <div class="wall">{''.join(wall)}</div>
    <div class="links"><a class="more" href="{p}samples/{q}">{e(L['w_samples'])} →</a></div>
  </div>
</section>

<section class="sec" id="game" aria-labelledby="g-title">
  <div class="wrap">
    <p class="kicker">{e(L['g_kick'])}</p>
    <h2 id="g-title">{e(L['g_title'])}</h2>
    <p class="intro">{e(L['g_intro'])}</p>
    <div class="game">{game}</div>
    <div class="btns"><a class="btn dark" href="{p}download/{q}">{ICON['quest']}{e(L['g_play'])}</a><a class="btn" href="{p}press/{q}">{e(L['g_press'])}</a></div>
  </div>
</section>

<section class="sec alt" id="data" aria-labelledby="d-title">
  <div class="wrap">
    <p class="kicker">{e(L['d_kick'])}</p>
    <h2 id="d-title">{e(L['d_title'])}</h2>
    <p class="intro">{e(L['d_intro'])}</p>
    <div class="data">{dcards}</div>
    <pre class="code">{CODE}</pre>
    <div class="links">{dlinks}</div>
  </div>
</section>

<section class="sec" id="cite" aria-labelledby="c-title">
  <div class="wrap">
    <h2 id="c-title">{e(L['bib_title'])}</h2>
    <div class="bib"><pre>{e(BIB)}</pre><button type="button" data-done="{e(L['bib_done'])}">{e(L['bib_copy'])}</button></div>
  </div>
</section>
</main>
<footer class="foot">
  <div class="wrap">
    <div>© 2026 CosmicFlow Technology · <a href="mailto:hi@cosmicflow.world">hi@cosmicflow.world</a><small>{e(L['f_legal'])}</small></div>
    <nav aria-label="Footer">{flinks}</nav>
  </div>
</footer>
<script src="{p}assets/project/project.js?v={VER}" defer></script>
</body>
</html>
"""


if __name__ == "__main__":
    (ROOT / "index.html").write_text(page(EN))
    (ROOT / "zh").mkdir(exist_ok=True)
    (ROOT / "zh/index.html").write_text(page(ZH))
    print("wrote index.html, zh/index.html")
