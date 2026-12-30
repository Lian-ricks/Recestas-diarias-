import { Composition } from "remotion";
import { Video } from "./Video";
import { FormatoB } from "./FormatoB";
import { Sticker } from "./Sticker";
import { FPS, H, TOTAL, W } from "./kit/tiempo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episodio" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {/* formato B: sin presentador, un objeto por paso y fondo de color (src/FormatoB.tsx) */}
    <Composition id="Formato" component={FormatoB} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {/* pegatinas PNG transparentes para el panel (node motor/stickers.mjs) */}
    <Composition id="Sticker" component={Sticker} durationInFrames={1} fps={FPS} width={700} height={700} defaultProps={{ cual: "limon" }} />
  </>
);
