const bg = new Image(),
  vineBg = new Image(),
  statueBg = new Image(),
  seaBg = new Image(),
  cityBg = new Image(),
  desertBg = new Image(),
  libraryBg = new Image(),
  forestBg = new Image(),
  spaceBg = new Image(),
  iceBg = new Image();
iceBg.src = "./scenes/ice.webp";
forestBg.src = "./scenes/forest.webp";
libraryBg.src = "./scenes/library.webp";
desertBg.src = "./scenes/desert.webp";
cityBg.src = "./scenes/city.webp";
seaBg.src = "./scenes/sea.jpg";
statueBg.src = "./scenes/statue.webp";
vineBg.src = "./scenes/vine.webp";
bg.src = "./scenes/temple.webp";
spaceBg.src = "./scenes/space.webp";
export const scenes = [
  { name: "古殿", image: bg },
  { name: "藤蔓石壁", image: vineBg },
  { name: "沉默的巨像", image: statueBg },
  { name: "时间之海", image: seaBg },
  { name: "文明的墓碑", image: cityBg },
  { name: "世界的尽头", image: desertBg },
  { name: "遗忘的图书馆", image: libraryBg },
  { name: "万物之初", image: forestBg },
  { name: "群星的彼岸", image: spaceBg },
  { name: "永恒的冰封", image: iceBg },
];
export const sceneThumbs = [
  "./scenes/thumb-01.webp",
  "./scenes/thumb-02.webp",
  "./scenes/thumb-03.webp",
  "./scenes/thumb-04.webp",
  "./scenes/thumb-05.webp",
  "./scenes/thumb-06.webp",
  "./scenes/thumb-07.webp",
  "./scenes/thumb-08.webp",
  "./scenes/thumb-09.webp",
  "./scenes/thumb-10.webp",
];
