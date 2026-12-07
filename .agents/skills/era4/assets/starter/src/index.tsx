import React from "react";
import {
  Composition,
  registerRoot,
  staticFile,
  delayRender,
  continueRender,
  cancelRender,
} from "remotion";
import { MotionFilm, Plan } from "./MotionFilm";
import films from "./films.json";
const gate = delayRender("Load brand typography");
Promise.all(
  [
    ["Space Grotesk", "SpaceGrotesk-700.ttf", "700"],
    ["Space Grotesk", "SpaceGrotesk-500.ttf", "500"],
    ["JetBrains Mono", "JetBrainsMono-400.ttf", "400"],
  ].map(async ([family, file, weight]) => {
    const face = new FontFace(
      family,
      'url("' + staticFile("fonts/" + file) + '")',
      { weight },
    );
    document.fonts.add(await face.load());
  }),
)
  .then(() => continueRender(gate))
  .catch(cancelRender);
function Root() {
  return (
    <>
      {films.map((plan) => (
        <Composition
          key={plan.id}
          id={plan.id}
          component={MotionFilm}
          defaultProps={{ plan: plan as Plan }}
          width={plan.width}
          height={plan.height}
          fps={plan.fps}
          durationInFrames={plan.totalFrames}
          calculateMetadata={({ props }) => ({
            width: props.plan.width,
            height: props.plan.height,
            fps: props.plan.fps,
            durationInFrames: props.plan.totalFrames,
          })}
        />
      ))}
    </>
  );
}
registerRoot(Root);
