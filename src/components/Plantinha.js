import Svg, {
  G,
  Path,
  Ellipse,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";

// COMPONENTE DA PLANTINHA
export default function Plantinha({
  progresso = 0,
  tamanho = 220,
}) {

  return (
    <Svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 220 220"
    >

      <Defs>
        <LinearGradient id="vaso" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#A5BEC9" />
          <Stop offset="50%" stopColor="#F0F8FA" />
          <Stop offset="100%" stopColor="#819AA7" />
        </LinearGradient>

        <LinearGradient id="folha" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#A6E35D" />
          <Stop offset="100%" stopColor="#307D35" />
        </LinearGradient>
      </Defs>

      {/* SOMBRA DO VASO */}
      <Ellipse
        cx="110"
        cy="195"
        rx="70"
        ry="10"
        fill="#00B4F0"
        opacity={0.2}
      />

      {/* CAULE E PRIMEIRAS FOLHAS */}
      {progresso > 0 && (
        <G>
          <Path
            d="M110 145 Q100 100 112 65"
            stroke="#49933E"
            strokeWidth="5"
            fill="none"
          />

          <Ellipse
            cx="94" cy="116"
            rx="25" ry="12"
            rotation={30}
            origin="94, 116"
            fill="url(#folha)"
          />

          <Ellipse
            cx="127" cy="103"
            rx="25" ry="12"
            rotation={-30}
            origin="127, 103"
            fill="url(#folha)"
          />
        </G>
      )}

      {/* CRESCIMENTO: 25% */}
      {progresso >= 25 && (
        <Ellipse
          cx="78" cy="85"
          rx="35" ry="15"
          rotation={30}
          origin="78, 85"
          fill="url(#folha)"
        />
      )}

      {/* CRESCIMENTO: 50% */}
      {progresso >= 50 && (
        <Ellipse
          cx="142" cy="70"
          rx="35" ry="15"
          rotation={-35}
          origin="142, 70"
          fill="url(#folha)"
        />
      )}

      {/* CRESCIMENTO: 75% */}
      {progresso >= 75 && (
        <G>
          <Ellipse
            cx="110" cy="47"
            rx="15" ry="29"
            fill="url(#folha)"
          />

          <Ellipse
            cx="145" cy="125"
            rx="28" ry="13"
            rotation={-20}
            origin="145, 125"
            fill="url(#folha)"
          />
        </G>
      )}

      {/* FLOR: META ATINGIDA */}
      {progresso >= 100 && (
        <G>
          {[0, 72, 144, 216, 288].map((angulo) => (
            <Ellipse
              key={angulo}
              cx="110"
              cy="15"
              rx="8"
              ry="13"
              rotation={angulo}
              origin="110, 28"
              fill="#E5FAFF"
            />
          ))}

          <Circle
            cx="110"
            cy="28"
            r="8"
            fill="#FFC95E"
          />
        </G>
      )}

      {/* VASO */}
      <Path
        d="M60 145 L160 145 L148 190 Q110 205 72 190 Z"
        fill="url(#vaso)"
      />

      <Ellipse
        cx="110" cy="145"
        rx="50" ry="11"
        fill="#CEDDE4"
      />

      {/* TERRA */}
      <Ellipse
        cx="110" cy="145"
        rx="43" ry="7"
        fill="#55432D"
      />

      {/* SEMENTE */}
      {progresso === 0 && (
        <Ellipse
          cx="110" cy="143"
          rx="8" ry="4"
          fill="#C19560"
        />
      )}

      {/* GOTA DE ÁGUA */}
      <Path
        d="M110 157 C104 168 94 174 99 182 C104 193 118 193 123 182 C128 174 116 168 110 157 Z"
        fill="#00B4F0"
      />

    </Svg>
  );
}
