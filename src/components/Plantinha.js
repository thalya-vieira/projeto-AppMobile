import Svg, {
  G,
  Path,
  Ellipse,
  Circle,
  Rect,
} from "react-native-svg";

const CONTORNO = "#101827";

// FOLHAS
function Folha({ desenho, nervura, cor = "#42BC43" }) {
  return (
    <G>
      <Path
        d={desenho}
        fill={cor}
        stroke={CONTORNO}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />

      <Path
        d={nervura}
        stroke="#16832D"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

export default function Plantinha({
  progresso = 0,
  tamanho = 220,
}) {

  const fase =
    progresso >= 100 ? 5 :
    progresso >= 75 ? 4 :
    progresso >= 50 ? 3 :
    progresso >= 25 ? 2 :
    progresso > 0 ? 1 : 0;

  return (
    <Svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 220 220"
    >

      {/* SOMBRA */}
      <Ellipse
        cx={110}
        cy={207}
        rx={66}
        ry={8}
        fill="#00B4F0"
        opacity={0.15}
      />

      {/* VASO */}
      <Path
        d="M58 150 L162 150 L151 194
           Q149 204 138 205
           H82 Q71 204 69 194 Z"
        fill="#FFB629"
        stroke={CONTORNO}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* SOMBRA DO VASO */}
      <Path
        d="M146 158 L136 190
           Q133 197 117 198
           H76 Q80 203 91 203
           H138 Q148 202 150 192
           L159 158 Z"
        fill="#EB8A13"
      />

      {/* BRILHO DO VASO */}
      <Path
        d="M75 162 L82 190"
        stroke="#FFE18A"
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* BORDA DO VASO */}
      <Rect
        x={51}
        y={137}
        width={118}
        height={22}
        rx={5}
        fill="#C95C46"
        stroke={CONTORNO}
        strokeWidth={3.5}
      />

      <Path
        d="M58 143 H161"
        stroke="#F48F70"
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* TERRA */}
      <Ellipse
        cx={110}
        cy={137}
        rx={52}
        ry={9}
        fill="#82452E"
        stroke={CONTORNO}
        strokeWidth={3}
      />

      {/* SEMENTE */}
      {fase === 0 && (
        <Ellipse
          cx={110}
          cy={126}
          rx={12}
          ry={8}
          rotation={-30}
          originX={110}
          originY={126}
          fill="#C98442"
          stroke={CONTORNO}
          strokeWidth={3}
        />
      )}

      {/* CAULE */}
      {fase > 0 && (
        <Path
          d={`M110 137 Q106 108 110 ${
            fase === 1 ? 101 :
            fase === 2 ? 75 : 43
          }`}
          stroke="#278C30"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* FOLHAS TRASEIRAS */}
      {fase >= 3 && (
        <G>
          <Folha
            desenho="M109 108 Q55 96 57 47
                     Q105 48 109 108 Z"
            nervura="M109 108 Q79 75 63 55"
            cor="#8BDB37"
          />

          <Folha
            desenho="M111 108 Q165 96 163 47
                     Q115 48 111 108 Z"
            nervura="M111 108 Q141 75 157 55"
            cor="#8BDB37"
          />
        </G>
      )}

      {/* FOLHA CENTRAL */}
      {fase >= 2 && fase < 5 && (
        <G transform={
          fase === 2
            ? "translate(0 37)"
            : fase === 3
              ? "translate(0 18)"
              : "translate(0 0)"
        }>
          <Folha
            desenho="M110 119
                     C70 91 78 49 110 16
                     C142 49 150 91 110 119 Z"
            nervura="M110 111 V29
                     M110 69 Q94 61 88 47
                     M110 69 Q126 61 132 47"
            cor="#A9E53D"
          />
        </G>
      )}

      {/* FOLHAS PRINCIPAIS */}
      {fase > 0 && (
        <G transform={
          fase === 1
            ? "translate(55 68) scale(0.5)"
            : "translate(0 0)"
        }>
          <Folha
            desenho="M110 137
                     Q45 136 34 79
                     Q86 69 110 137 Z"
            nervura="M110 137 Q73 100 42 84"
            cor="#35B947"
          />

          <Folha
            desenho="M110 137
                     Q175 136 186 79
                     Q134 69 110 137 Z"
            nervura="M110 137 Q147 100 178 84"
            cor="#35B947"
          />
        </G>
      )}

      {/* FLOR FINAL */}
      {fase === 5 && (
        <G>
          {[0, 72, 144, 216, 288].map(angulo => (
            <Ellipse
              key={angulo}
              cx={110}
              cy={20}
              rx={12}
              ry={18}
              rotation={angulo}
              originX={110}
              originY={36}
              fill="#FFFDF3"
              stroke={CONTORNO}
              strokeWidth={3}
            />
          ))}

          <Circle
            cx={110}
            cy={36}
            r={12}
            fill="#FFC52C"
            stroke="#ED8B16"
            strokeWidth={3}
          />

          <Circle
            cx={106}
            cy={32}
            r={4}
            fill="#FFE98A"
          />

          {/* ESTRELAS */}
          <Path
            d="M47 24 L51 34 L61 38
               L51 42 L47 52 L43 42
               L33 38 L43 34 Z"
            fill="#FFD340"
          />

          <Path
            d="M173 22 L177 32 L187 36
               L177 40 L173 50 L169 40
               L159 36 L169 32 Z"
            fill="#FFD340"
          />
        </G>
      )}

      {/* OLHOS */}
      {[89, 131].map(x => (
        <G key={x}>
          <Circle
            cx={x}
            cy={177}
            r={9}
            fill={CONTORNO}
          />

          <Circle
            cx={x - 2}
            cy={174}
            r={3.5}
            fill="#FFFFFF"
          />

          <Circle
            cx={x + 3}
            cy={181}
            r={1.6}
            fill="#FFFFFF"
          />
        </G>
      ))}

      {/* BOCA */}
      <Path
        d="M102 181 H118
           Q110 197 102 181 Z"
        fill="#592132"
        stroke={CONTORNO}
        strokeWidth={2}
      />

      <Ellipse
        cx={110}
        cy={187}
        rx={4.5}
        ry={2.5}
        fill="#F48498"
      />

    </Svg>
  );
}
