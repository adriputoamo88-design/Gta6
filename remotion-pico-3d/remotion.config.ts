import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec("h264");
Config.setCrf(18);
// El mundo es 3D (three.js): "angle" usa la tarjeta gráfica si la hay.
Config.setChromiumOpenGlRenderer("angle");
