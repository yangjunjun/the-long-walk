const landscapes = [
  ["古殿", "temple.webp", "神明离去之后，光依然照进来。"],
  ["藤蔓石壁", "vine.webp", "时间终于长出了枝叶。"],
  ["沉默的巨像", "statue.webp", "他们曾经相信自己永恒。"],
  ["时间之海", "sea.jpg", "每一朵浪花，都比我年轻。"],
  ["文明的墓碑", "city.webp", "没有人记得最后一盏灯何时熄灭。"],
  ["世界的尽头", "desert.webp", "风从没有名字的地方吹来。"],
  ["遗忘的图书馆", "library.webp", "这里收藏着无人记得的昨日。"],
  ["万物之初", "forest.webp", "在一切拥有名字以前。"],
  ["群星的彼岸", "space.webp", "有些光，抵达时故乡已不复存在。"],
  ["永恒的冰封", "ice.webp", "连时间也在这里停下了脚步。"],
  ["沉睡的鲸落", "whale.webp", "它沉入海底，万物在它身上醒来。"],
  ["天穹之下", "salt.webp", "我低下头，又看见了天空。"],
  ["最后的钟楼", "clock.webp", "钟停了，余音还在楼梯间盘旋。"],
  ["太阳的葬礼", "sun.webp", "最后一缕光，在山脊上停了很久。"],
  ["诸神的黄昏", "gods.webp", "云从断柱之间穿过。"],
  ["归途", "home.webp", "风吹过麦田。我认得这声音。"],
];
export const scenes = landscapes.map(([name, file, line], i) => {
  const image = new Image();
  const src = "./scenes/" + file;
  return {
    name,
    image,
    src,
    line,
    loaded: false,
    thumb: "./scenes/thumb-" + String(i + 1).padStart(2, "0") + ".webp",
  };
});
