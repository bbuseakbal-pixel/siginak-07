import React from "react";
import { Lock, LockOpen, Package, Siren, Users, Wind } from "lucide-react";
import { formatClock, lerpRange, valueAt } from "../data/timeline";
import { useScene } from "../lib/SceneContext";
import { blink, ramp } from "../lib/utils";
import { ALERT_COLOR, C, FONT_DISPLAY, FONT_MONO } from "../theme";

const Cell: React.FC<{ label: string; children: React.ReactNode; color?: string; width?: number; icon?: React.ReactNode }> = ({
  label,
  children,
  color = C.green,
  width,
  icon,
}) => (
  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width, padding: "0 18px", borderLeft: `1px solid ${C.panelBorder}` }}>
    <div style={{ fontSize: 15, letterSpacing: 3, color: "#5fae78", display: "flex", alignItems: "center", gap: 8 }}>
      {icon}
      {label}
    </div>
    <div style={{ fontSize: 32, color, fontFamily: FONT_DISPLAY, fontWeight: 700, letterSpacing: 2, lineHeight: 1.1, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);

/** Mini yatay gösterge çubuğu. */
const Bar: React.FC<{ value: number; color: string }> = ({ value, color }) => (
  <div style={{ height: 5, width: 120, background: "rgba(125,255,155,0.12)", marginTop: 4 }}>
    <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, value))}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
  </div>
);

/** LED dizisi: alarm seviyesine göre yanıp söner. */
export const LedRow: React.FC<{ count?: number; size?: number }> = ({ count = 6, size = 12 }) => {
  const { frame, scene } = useScene();
  const level = scene.hudState.alertLevel;
  const color = ALERT_COLOR[level];
  const speed = level === "NOMINAL" ? 60 : level === "CAUTION" ? 30 : 12;
  return (
    <div style={{ display: "flex", gap: 7 }}>
      {Array.from({ length: count }).map((_, i) => {
        const on = level === "NOMINAL" ? i < 2 || blink(frame + i * 7, speed, 0.8) : blink(frame + i * Math.floor(speed / count), speed, 0.5);
        return (
          <div
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: size,
              background: on ? color : "rgba(255,255,255,0.08)",
              boxShadow: on ? `0 0 ${size}px ${color}` : "none",
            }}
          />
        );
      })}
    </div>
  );
};

/** Sahne bazlı kapasite değeri (mühürleme animasyonu ve glitch dahil). */
const useCapacity = () => {
  const { scene, t, fps } = useScene();
  const hud = scene.hudState;
  let value = hud.capacity;
  if (hud.sealStatus === "MUHURLENIYOR") value = t < 3 ? "48/50" : t < 3.7 ? "49/50" : "50/50";
  let glitched = false;
  if (hud.capacityGlitch) {
    const start = hud.capacityGlitch.atSecond;
    if (t >= start && t < start + hud.capacityGlitch.frames / fps) {
      value = hud.capacityGlitch.value;
      glitched = true;
    }
  }
  const pixel = hud.hiddenFlickers?.find((f) => f.label === "KAPASİTE" && t >= f.atSecond && t < f.atSecond + f.frames / fps);
  return { value, glitched, pixel: !!pixel };
};

export const STATUS_BAR_HEIGHT = 96;

export const StatusBar: React.FC = () => {
  const { scene, progress, frame, t } = useScene();
  const hud = scene.hudState;
  const cap = useCapacity();
  const alertColor = ALERT_COLOR[hud.alertLevel];
  const o2 = valueAt(hud.oxygen, progress, t);
  const co2 = valueAt(hud.co2Ppm, progress, t);
  const supply = valueAt(hud.supplyDays, progress, t);
  const capColor = cap.glitched ? C.red : hud.capacityAlert ? (blink(frame, 50, 0.7) ? C.red : "#ff8080") : C.green;

  let timerLabel = "MÜHÜRLEME";
  let timerValue = "--:--";
  let timerColor: string = C.amber;
  if (hud.countdown) {
    const secs = hud.countdownFrozen ? hud.countdown.from : lerpRange(hud.countdown, progress);
    timerValue = formatClock(secs);
    if (hud.countdownFrozen) {
      timerLabel = "SÜRE DONDURULDU";
      timerColor = C.violet;
    } else if (secs <= 60) {
      timerColor = blink(frame, 30, 0.6) ? C.red : "#ff9a9a";
    }
    if (hud.sealStatus === "MUHURLENIYOR" && secs <= 0) {
      timerLabel = "DURUM";
      timerValue = "MÜHÜRLENDİ";
      timerColor = C.green;
    }
  } else if (hud.daysUntilOpen != null) {
    timerLabel = "KAPI AÇILIŞINA";
    timerValue = `${hud.daysUntilOpen} GÜN`;
    timerColor = hud.alertLevel === "BREACH" ? C.red : C.amber;
  }

  const supplyColor = supply < 120 ? C.red : C.green;
  const sealIcon = hud.sealStatus === "ACIK" ? <LockOpen size={15} /> : <Lock size={15} />;
  const appear = (i: number) => (scene.id === "S02_status" ? ramp(t, 0.4 + i * 0.6, 0.2) : 1);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: STATUS_BAR_HEIGHT,
        display: "flex",
        alignItems: "stretch",
        fontFamily: FONT_MONO,
        background: "linear-gradient(to bottom, rgba(8,24,15,0.95), rgba(3,10,6,0.9))",
        borderBottom: `2px solid ${alertColor}55`,
        boxShadow: `0 2px 30px ${alertColor}22`,
        paddingLeft: 30,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 330, opacity: appear(0) }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.white }}>SIĞINAK-07</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 14, color: C.greenDim, letterSpacing: 2 }}>
          <span>ANA KAPI · -40 M</span>
          <LedRow count={5} size={10} />
        </div>
      </div>

      <div style={{ opacity: appear(1), position: "relative" }}>
        <Cell label="KAPASİTE" color={capColor} width={230} icon={<Users size={15} />}>
          <span style={{ textShadow: `0 0 14px ${capColor}`, filter: cap.glitched ? "blur(0.6px)" : undefined }}>{cap.value}</span>
        </Cell>
        {cap.pixel ? <div style={{ position: "absolute", left: 120, bottom: 10, width: 6, height: 6, background: C.red }} /> : null}
      </div>

      <div style={{ opacity: appear(2) }}>
        <Cell label="OKSİJEN" color={o2 < 85 ? C.red : C.green} width={200} icon={<Wind size={15} />}>
          %{o2.toFixed(1)}
          <Bar value={o2} color={o2 < 85 ? C.red : C.green} />
        </Cell>
      </div>

      <div style={{ opacity: appear(3) }}>
        <Cell label="CO2 PPM" color={co2 > 1500 ? C.red : co2 > 1000 ? C.amber : C.green} width={180}>
          {Math.round(co2)}
          <Bar value={(co2 / 2500) * 100} color={co2 > 1500 ? C.red : C.amber} />
        </Cell>
      </div>

      <div style={{ opacity: appear(4) }}>
        <Cell label="ERZAK" color={supplyColor} width={200} icon={<Package size={15} />}>
          {Math.round(supply)} GÜN
        </Cell>
      </div>

      <div style={{ flex: 1 }} />

      {hud.dayLabel ? (
        <div style={{ display: "flex", alignItems: "center", padding: "0 22px", fontFamily: FONT_DISPLAY, fontSize: 26, color: C.white, letterSpacing: 3, whiteSpace: "nowrap" }}>
          {hud.dayLabel}
        </div>
      ) : null}

      <div style={{ opacity: appear(5) }}>
        <Cell label={timerLabel} color={timerColor} width={300} icon={sealIcon}>
          <span style={{ fontSize: 44, textShadow: `0 0 18px ${timerColor}` }}>{timerValue}</span>
        </Cell>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 26px",
          minWidth: 200,
          background: hud.alertLevel === "NOMINAL" ? "transparent" : `${alertColor}${blink(frame, 40, 0.5) ? "33" : "14"}`,
          color: alertColor,
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: 3,
          opacity: appear(5),
        }}
      >
        <Siren size={24} />
        {hud.alertLevel === "SIMULATION" ? "SİMÜLASYON" : hud.alertLevel === "BREACH" ? "İHLAL" : hud.alertLevel === "CRITICAL" ? "KRİTİK" : hud.alertLevel === "CAUTION" ? "DİKKAT" : "NORMAL"}
      </div>
    </div>
  );
};
