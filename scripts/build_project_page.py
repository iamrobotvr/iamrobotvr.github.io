#!/usr/bin/env python3
"""Build the game homepage in English (index.html) and Chinese (zh/index.html).

The homepage is for the game. Research (paper, results, data) lives on subpages
and gets one section plus a nav tab here.

Edit the copy in EN / ZH below, then run:  python3 scripts/build_project_page.py
Only real footage is used: captures from the Meta Store build (store copy from
Website-Copy.txt, 2026-12-19) and task clips re-rendered from player runs.
"""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://iamrobotvr.github.io/"
ARXIV = "https://arxiv.org/abs/2611.33731"
HF_ORG = "https://huggingface.co/RoboTrainerXR"
VER = "20261226f"
STORE = "https://www.meta.com/s/296noXm9v6"  # Meta Quest test channel (needs sign-in)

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

# (store clip, poster) in Meta Store long-description order
GAME = [
    ("control", "control-poster"),
    ("ducky", "ducky-poster"),
    ("ai", "ai-poster"),
    ("workshop", "workshop-poster"),
    ("certificate", "certificate-poster"),
]
SHOTS = ["shot-grocery-grab", "shot-drawer-precision", "shot-ducky-energy", "shot-ducky-workshop", "shot-forest-visitor"]
DUO_CLIP = "libero-90-kitchen-scene1-open-the-top-drawer-of-the-cabinet-and-put-the-bowl-in-it"

ICON = {
    "paper": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
    "quest": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="7" width="19" height="10" rx="4"/><circle cx="8.5" cy="12" r="1.6"/><circle cx="15.5" cy="12" r="1.6"/></svg>',
    "play": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    "chart": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/></svg>',
    "img": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/></svg>',
}

EN = dict(
    lang="en", locale="en_US", pre="", home="./", other="zh/", other_label="中文", q="",
    title="I Am Robot · The VR game where your hands drive the robot",
    desc="I Am Robot is a free Meta Quest game: reach out and a robot arm moves with your hand. Master 113 robot tasks, climb the leaderboard and beat AI scores. Robots trained on player runs alone match 91% of the results from standard teleoperation data.",
    og_alt="Gameplay: a tracked hand steers a robot gripper over a basket of groceries",
    skip="Skip to content", menu="Menu",
    nav=[("#play", "Gameplay"), ("#levels", "Levels"), ("research/robojackvr/", "Research"), ("data/", "Data"), ("press/", "Media kit")],
    nav_cta="Play on Quest",
    eyebrow="Free on Meta Quest · Hand tracking · No PC",
    sub="Become the robot. Your hands are its hands.",
    lede="Reach out, pinch, and a robot arm moves with you, live, with full physics. Take on kitchen, living-room and study challenges, collect medals, climb the global leaderboard and go head to head with AI. Coach Ducky has you playing in minutes.",
    b_play="Play free on Quest", b_trailer="Watch the trailer", b_press="Media kit",
    r_line="Every run makes robots smarter: robots trained on player runs alone match 91% of the results from standard teleoperation data.", r_line_link="See the research",
    teaser_btn="Watch gameplay", teaser_cap="Real gameplay from the Meta Quest build, captured in the headset.",
    stats=[("113", "robot tasks mastered by real players"), ("2,795", "player runs released as open robot data"), ("91%", "of standard-data results, from player runs alone"), ("Free", "on Meta Quest, no PC needed")],
    g_kick="Gameplay", g_title="What you do in the game",
    g_intro="Every clip and screenshot here is real footage from the headset.",
    game=[("Take control in VR", "Move your hand and the robot follows. Pinch to grip. Open your fingers to let go."),
          ("Meet Coach Ducky", "Give Ducky an energy orb, then follow your robot coach through your first lesson."),
          ("Can you beat AI?", "Earn medals and compare your scores with other players and AI benchmarks."),
          ("Build your own Ducky", "Spend your coins on parts, pick your colors and bring your companion to life."),
          ("Train for the future", "Earn an in-game certificate in simulated robot teleoperation.")],
    shots=["Grabbing groceries with the robot gripper", "Opening a drawer", "Handing Ducky an energy orb", "Ducky in the workshop", "A visitor in the forest"],
    l_kick="Levels", l_title="113 tasks straight from robotics labs",
    l_intro="The same kitchen, living-room and study tasks researchers use to benchmark robot learning (LIBERO), plus two-arm challenges from RoboEval. Every clip below is a real player run.",
    l_more="Browse all 113 tasks",
    x_kick="Research", x_title="Players teach robots. And it works.",
    x_intro="Every successful run in the research build is saved as a robot demonstration: camera images, robot states and actions, in sync at 20 Hz. We trained ACT policies on player runs alone and tested them on 66 LIBERO-90 tasks. Robots learned from players, not from lab teleoperators.",
    duo=[("You play", "A player steers the robot arm with tracked hands."), ("It becomes data", "Each run is saved as a training episode, shown here replayed in simulation.")],
    adv=[("Runs on the headset", "MuJoCo physics, robot control and scoring run on the Quest itself. No PC, no simulation server, no lab."),
         ("Two benchmark suites built in", "LIBERO and RoboEval tasks are already playable levels, with guidance, scoring and rewards added by the game."),
         ("Ready to train on", "Runs are recorded at 20 Hz and exported as LIBERO trajectories and LeRobot v3 datasets.")],
    keys=[("91%", "of standard-data success from player runs alone (69.6% vs 76.6%), with half the demonstrations per task. ACT, 66 LIBERO-90 tasks."),
          ("+11.4", "points over a quarter of the standard teleoperation data, without a single standard demonstration."),
          ("2,795", "player demonstrations across 113 tasks, open on Hugging Face.")],
    x_note="Training used 1,310 runs from 21 pre-release players. The public release now has 2,795 runs across 113 tasks.",
    x_paper="Read the paper", x_results="Results", x_data="Datasets", x_arxiv="arXiv",
    p_kick="Play", p_title="Play free today",
    p_steps=["Open the Meta Quest link and sign in with your Meta account.", "Install on your Quest and look for RoboTrainerXR in your library."],
    p_join="Get it on Meta Quest", p_help="Install help and USB download",
    f_cols=[("Game", [("download/", "Play on Quest"), ("#play", "Gameplay"), ("press/", "Media kit")]),
            ("Research", [("research/robojackvr/", "Paper"), ("results/", "Results"), ("tasks/", "Tasks"), ("data/", "Data")])],
    f_legal="Datasets released under CC BY-NC 4.0. Task definitions come from LIBERO and RoboEval. Meta Quest is a trademark of Meta Platforms, Inc.",
)

ZH = dict(
    lang="zh-CN", locale="zh_CN", pre="../", home="./", other="../", other_label="EN", q="?lang=zh",
    title="I Am Robot · 用双手驾驶机器人的 VR 游戏",
    desc="I Am Robot 是一款免费的 Meta Quest 游戏：伸出手，机械臂就跟着你动。挑战 113 个机器人任务，冲排行榜，和 AI 一较高下。只用玩家数据训练的机器人，成功率达到用标准遥操作数据训练的 91%。",
    og_alt="游戏画面：玩家用手带着机械爪，伸向一篮子食品",
    skip="跳到正文", menu="菜单",
    nav=[("#play", "玩法"), ("#levels", "关卡"), ("../research/robojackvr/?lang=zh", "研究"), ("../data/?lang=zh", "数据"), ("../press/?lang=zh", "媒体素材")],
    nav_cta="在 Quest 上玩",
    eyebrow="Meta Quest 免费玩 · 手势追踪 · 不用电脑",
    sub="化身机器人，你的手就是它的手。",
    lede="伸手、一捏，机械臂就跟着你实时动起来，全程真实物理仿真。闯厨房、客厅、书房的各种挑战，拿奖牌、冲全球排行榜，和 AI 正面比拼。有 Ducky 教练带着，几分钟就能上手。",
    b_play="免费在 Quest 上玩", b_trailer="看预告片", b_press="媒体素材",
    r_line="你每玩一局，机器人就聪明一点：只用玩家数据训练的机器人，成功率达到用标准遥操作数据训练的 91%。", r_line_link="看研究成果",
    teaser_btn="看实机画面", teaser_cap="Meta Quest 版实机画面，在头显里录制。",
    stats=[("113", "个机器人任务，都有真人玩家通关"), ("2,795", "条玩家操作已作为机器人数据公开"), ("91%", "只用玩家数据训练，成功率达到标准数据的 91%"), ("免费", "Meta Quest 上直接玩，不用电脑")],
    g_kick="玩法", g_title="游戏里玩什么",
    g_intro="下面每段短片、每张截图都是头显里录的真实画面。",
    game=[("在 VR 里上手操控", "手怎么动，机器人就怎么动。捏住是抓，张开手指就松开。"),
          ("认识 Ducky 教练", "先给 Ducky 一颗能量球，再跟着这位机器人教练上第一课。"),
          ("赢得过 AI 吗？", "拿奖牌，把你的分数和其他玩家、AI 的成绩比一比。"),
          ("打造你的 Ducky", "花金币买零件、挑颜色，把你的小伙伴装起来。"),
          ("考个机器人操作证", "通关拿一张游戏里的仿真机器人遥操作证书。")],
    shots=["用机械爪从篮子里拿食品", "拉开抽屉", "把能量球交给 Ducky", "工坊里的 Ducky", "森林里的访客"],
    l_kick="关卡", l_title="113 个任务，直接来自机器人实验室",
    l_intro="研究人员用来评测机器人学习的厨房、客厅、书房任务（LIBERO），再加上 RoboEval 的双臂挑战，都能在游戏里玩到。下面每段都是真人玩家的操作。",
    l_more="浏览全部 113 个任务",
    x_kick="研究", x_title="玩家教会机器人，而且真的管用",
    x_intro="在研究版里，每一次成功的操作都会存成一条机器人示范：相机画面、机器人状态和动作，以 20 Hz 同步记录。我们只用玩家示范训练 ACT 策略，在 66 个 LIBERO-90 任务上测试。机器人是跟玩家学会的，不是跟实验室的遥操作员。",
    duo=[("你来玩", "玩家用手势追踪操控机械臂。"), ("变成数据", "每一局都存成一条训练数据，这里是在仿真里回放。")],
    adv=[("头显独立运行", "MuJoCo 物理、机器人控制和计分都在 Quest 里完成。不用电脑，不用仿真服务器，也不用实验室。"),
         ("已接入两大任务库", "LIBERO 和 RoboEval 的任务已经做成关卡，引导、计分和奖励由游戏补上。"),
         ("拿来就能训练", "以 20 Hz 录制，直接导出 LIBERO 轨迹和 LeRobot v3 数据集。")],
    keys=[("91%", "只用玩家示范，成功率就达到标准数据的 91%（69.6% 对 76.6%），每个任务的示范只用一半。ACT，66 个 LIBERO-90 任务。"),
          ("+11.4", "一条标准示范都不用，就比四分之一标准遥操作数据高出 11.4 个百分点。"),
          ("2,795", "条玩家示范，覆盖 113 个任务，已在 Hugging Face 公开。")],
    x_note="训练用的是 21 名上线前玩家的 1,310 条示范。公开数据集现在已有 113 个任务、2,795 条。",
    x_paper="看论文", x_results="实验结果", x_data="数据集", x_arxiv="arXiv",
    p_kick="开始玩", p_title="现在就免费玩",
    p_steps=["打开 Meta Quest 链接，用 Meta 账号登录。", "装到你的 Quest 上，在应用库里找 RoboTrainerXR。"],
    p_join="在 Meta Quest 上获取", p_help="安装说明和 USB 下载",
    f_cols=[("游戏", [("../download/?lang=zh", "在 Quest 上玩"), ("#play", "玩法"), ("../press/?lang=zh", "媒体素材")]),
            ("研究", [("../research/robojackvr/?lang=zh", "论文"), ("../results/?lang=zh", "实验结果"), ("../tasks/?lang=zh", "任务"), ("../data/?lang=zh", "数据")])],
    f_legal="数据集采用 CC BY-NC 4.0 许可。任务定义来自 LIBERO 和 RoboEval。Meta Quest 是 Meta Platforms, Inc. 的商标。",
)

LD = {
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "Organization", "@id": SITE + "#organization", "name": "I Am Robot", "alternateName": "RoboTrainerXR", "url": SITE,
         "logo": {"@type": "ImageObject", "url": SITE + "assets/brand/icon-512.png", "width": 512, "height": 512},
         "email": "hi@cosmicflow.world", "sameAs": ["https://github.com/iamrobotvr", HF_ORG],
         "parentOrganization": {"@type": "Organization", "name": "CosmicFlow, LLC"}},
        {"@type": "WebSite", "@id": SITE + "#website", "name": "I Am Robot", "url": SITE, "inLanguage": ["en", "zh-CN"],
         "publisher": {"@id": SITE + "#organization"}},
        {"@type": "VideoGame", "@id": SITE + "#game", "name": "I Am Robot", "url": SITE,
         "description": EN["desc"], "image": SITE + "assets/project/og.jpg",
         "gamePlatform": "Meta Quest", "applicationCategory": "Game", "genre": "Simulation",
         "publisher": {"@id": SITE + "#organization"},
         "subjectOf": {"@type": "ScholarlyArticle", "headline": "RoboJackVR: Turning Robot Tasks into VR Games for Scalable Demonstration Collection",
                       "author": [{"@type": "Person", "name": "Ben Ma"}, {"@type": "Person", "name": "Jixuan Cai"}], "datePublished": "2026", "url": ARXIV}},
    ],
}


def e(s):
    return escape(s, quote=True)


def page(L):
    p, q = L["pre"], L["q"]
    url = SITE + ("zh/" if L["lang"] != "en" else "")
    href = lambda h: h if h.startswith(("#", "..", "http")) else p + h
    icons = "\n".join([
        f'<link rel="icon" href="{p}favicon.ico" sizes="any">',
        *[f'<link rel="icon" type="image/png" sizes="{s}x{s}" href="{p}assets/brand/favicon-{s}.png?v=20261224">' for s in (32, 48, 96, 192)],
        f'<link rel="apple-touch-icon" href="{p}assets/brand/apple-touch-icon.png?v=20261224">',
    ])
    nav = "".join(f'<a href="{href(h)}">{e(t)}</a>' for h, t in L["nav"])
    stats = "".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in L["stats"])
    game = "".join(
        f'<figure class="gcard"><div class="v"><video data-src="{p}assets/game/store/{v}.mp4" poster="{p}assets/game/store/{po}.webp" muted loop playsinline preload="none" aria-hidden="true"></video></div><h3>{e(a)}</h3><p>{e(b)}</p></figure>'
        for (v, po), (a, b) in zip(GAME, L["game"]))
    shots = "".join(f'<img src="{p}assets/game/store/{s}.webp" alt="{e(a)}" width="1600" height="900" loading="lazy" decoding="async">' for s, a in zip(SHOTS, L["shots"]))
    wall = []
    for tid in WALL:
        t = TASKS[tid]
        cap = t["instruction"] if L["lang"] == "en" else ZH_TASK[tid]
        wall.append(f'<figure class="tile"><div class="v"><video data-src="{p}assets/clips/{tid}.mp4" poster="{p}assets/posters/{tid}.jpg" muted loop playsinline preload="none" aria-hidden="true"></video><span class="tag">{e(t["suite_label"])}</span></div><figcaption>{e(cap)}</figcaption></figure>')
    adv = "".join(f"<div><h3>{e(a)}</h3><p>{e(b)}</p></div>" for a, b in L["adv"])
    keys = "".join(f"<div><b>{e(a)}</b><p>{e(b)}</p></div>" for a, b in L["keys"])
    steps = "".join(f"<li>{e(s)}</li>" for s in L["p_steps"])
    fcols = "".join(f'<div><h4>{e(h)}</h4>' + "".join(f'<a href="{href(u)}">{e(t)}</a>' for u, t in links) + "</div>" for h, links in L["f_cols"])
    paper = href("research/robojackvr/" if L["lang"] == "en" else "../research/robojackvr/?lang=zh")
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
    <a class="brand" href="{L['home']}" aria-label="I Am Robot"><img src="{p}assets/brand/icon-64.png" alt="" width="34" height="34"><img src="{p}assets/brand/wordmark-ink.png" alt="I Am Robot" width="143" height="13"></a>
    <button class="menu" type="button" aria-label="{e(L['menu'])}" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>
    <nav id="site-nav" aria-label="Site">{nav}<a class="cta" href="{p}download/{q}">{e(L['nav_cta'])}</a><a class="lang" href="{L['other']}" hreflang="{'zh-CN' if L['lang']=='en' else 'en'}">{L['other_label']}</a></nav>
  </div>
</header>
<main id="main">
<section class="hero" aria-labelledby="title">
  <canvas class="dots" data-video="hero-src" aria-hidden="true"></canvas>
  <video id="hero-src" data-src="{p}assets/game/store/control.mp4" muted loop playsinline preload="none" class="src" aria-hidden="true"></video>
  <div class="wrap">
    <p class="eyebrow">{e(L['eyebrow'])}</p>
    <h1 id="title">I Am Robot</h1>
    <p class="sub">{e(L['sub'])}</p>
    <p class="lede">{e(L['lede'])}</p>
    <div class="btns">
      <a class="btn dark" href="{p}download/{q}">{ICON['quest']}{e(L['b_play'])}</a>
      <a class="btn" href="#trailer" data-play="trailer">{ICON['play']}{e(L['b_trailer'])}</a>
      <a class="btn" href="{p}press/{q}">{ICON['img']}{e(L['b_press'])}</a>
    </div>
    <img class="m-shot" src="{p}assets/game/store/shot-grocery-grab.webp" alt="{e(L['og_alt'])}" width="1600" height="900" decoding="async">
    <p class="rline">{e(L['r_line'])} <a href="{paper}">{e(L['r_line_link'])} →</a></p>
  </div>
</section>

<section class="sec teaser" id="trailer" aria-label="Trailer">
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

<section class="sec alt" id="play" aria-labelledby="g-title">
  <div class="wrap">
    <p class="kicker">{e(L['g_kick'])}</p>
    <h2 id="g-title">{e(L['g_title'])}</h2>
    <p class="intro">{e(L['g_intro'])}</p>
    <div class="game">{game}</div>
    <div class="shots">{shots}</div>
  </div>
</section>

<section class="sec" id="levels" aria-labelledby="l-title">
  <div class="wrap">
    <p class="kicker">{e(L['l_kick'])}</p>
    <div class="row-head"><h2 id="l-title">{e(L['l_title'])}</h2><a class="more" href="{p}tasks/{q}">{e(L['l_more'])} →</a></div>
    <p class="intro">{e(L['l_intro'])}</p>
    <div class="wall">{''.join(wall)}</div>
  </div>
</section>

<section class="sec alt" id="research" aria-labelledby="x-title">
  <div class="wrap">
    <p class="kicker">{e(L['x_kick'])}</p>
    <h2 id="x-title">{e(L['x_title'])}</h2>
    <p class="intro">{e(L['x_intro'])}</p>
    <div class="duo">
      <figure><div class="v"><video data-src="{p}assets/game/store/control.mp4" poster="{p}assets/game/store/control-poster.webp" muted loop playsinline preload="none" aria-hidden="true"></video></div><figcaption><b>{e(L['duo'][0][0])}</b>{e(L['duo'][0][1])}</figcaption></figure>
      <span class="arrow" aria-hidden="true">→</span>
      <figure><div class="v"><video data-src="{p}assets/clips/{DUO_CLIP}.mp4" poster="{p}assets/posters/{DUO_CLIP}.jpg" muted loop playsinline preload="none" aria-hidden="true"></video></div><figcaption><b>{e(L['duo'][1][0])}</b>{e(L['duo'][1][1])}</figcaption></figure>
    </div>
    <div class="three">{adv}</div>
    <div class="takeaways">{keys}</div>
    <p class="note">{e(L['x_note'])}</p>
    <div class="btns">
      <a class="btn dark" href="{paper}">{ICON['paper']}{e(L['x_paper'])}</a>
      <a class="btn" href="{p}results/{q}">{ICON['chart']}{e(L['x_results'])}</a>
      <a class="btn" href="{HF_ORG}"><span class="hf" aria-hidden="true">🤗</span>{e(L['x_data'])}</a>
      <a class="btn" href="{ARXIV}">{e(L['x_arxiv'])}</a>
    </div>
  </div>
</section>

<section class="sec get" id="get" aria-labelledby="p-title">
  <div class="wrap">
    <div>
      <p class="kicker">{e(L['p_kick'])}</p>
      <h2 id="p-title">{e(L['p_title'])}</h2>
      <ol class="steps">{steps}</ol>
    </div>
    <div class="btns">
      <a class="btn dark" href="{STORE}" target="_blank" rel="noopener">{ICON['quest']}{e(L['p_join'])}</a>
      <a class="btn" href="{p}download/{q}">{e(L['p_help'])}</a>
    </div>
  </div>
</section>
</main>
<footer class="foot">
  <div class="wrap">
    <div>© 2026 CosmicFlow Technology · <a href="mailto:hi@cosmicflow.world">hi@cosmicflow.world</a><small>{e(L['f_legal'])}</small></div>
    <nav class="fcols" aria-label="Footer">{fcols}</nav>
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
