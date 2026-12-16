import { execFileSync } from "node:child_process";
const scenes = [
  ["CONHEÇA O SETE", "Uma área de membros para aprender e praticar."],
  ["SIGA A TRILHA", "Assista às aulas e acompanhe o seu progresso."],
  [
    "COLOQUE EM PRÁTICA",
    "Baixe os materiais e use as ferramentas no navegador.",
  ],
  ["ENTRE NA COMUNIDADE", "Compartilhe dúvidas e projetos com outros membros."],
];
let filters = ["drawgrid=w=64:h=64:t=1:c=white@0.04"];
for (const [i, [title, description]] of scenes.entries()) {
  for (const [text, size, y, color] of [
    ["SETE    /    0" + (i + 1) + "    —    04", 24, 205, "0xff3434"],
    [title, 98, 290, "white"],
    [description, 29, 440, "0xdadade"],
  ]) {
    filters.push(
      "drawtext=fontfile='C\\:/Windows/Fonts/" +
        (size === 98 ? "impact" : "arial") +
        ".ttf':text='" +
        text +
        "':fontsize=" +
        size +
        ":fontcolor=" +
        color +
        ":x=(w-tw)/2:y=" +
        y +
        ":enable='gte(t," +
        4 * i +
        ")*lt(t," +
        (4 * i + 4) +
        ")'",
    );
  }
}
filters.push("drawbox=x=0:y=711:w=1280:h=9:c=0xff2727:t=fill");
execFileSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "lavfi",
    "-i",
    "color=c=0x09090b:s=1280x720:r=24:d=16",
    "-vf",
    filters.join(","),
    "-threads",
    "2",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "public/intro.mp4",
  ],
  { stdio: "inherit" },
);
