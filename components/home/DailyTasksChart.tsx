import { buildDailyCompletionsForCouple } from "@/lib/home/dailyCompletions";
import { cardShadow } from "@/lib/ui/shadows";
import type { Task } from "@/store/tasksStore";
import { Flame, Sparkles } from "lucide-react-native";
import { useMemo } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

type DailyTasksChartProps = {
  tasks: Task[] | undefined;
  userId: string;
  partnerId: string | null;
  myPoints: number;
  partnerPoints: number;
  myName: string;
  partnerName: string;
};

const BAR_MAX_HEIGHT = 82;
const YOU_COLOR = "#FF4D82";
const PARTNER_COLOR = "#6366F1";
const TRACK_ZERO = "#EFE8EC";
const FIRE_ROSE = "#E94A7C";
const FIRE_DEEP = "#B83A5C";

export function DailyTasksChart({
  tasks,
  userId,
  partnerId,
  myPoints,
  partnerPoints,
  myName,
  partnerName,
}: DailyTasksChartProps) {
  const { width: windowWidth } = useWindowDimensions();
  const data = useMemo(
    () => buildDailyCompletionsForCouple(tasks ?? [], userId, partnerId),
    [tasks, userId, partnerId]
  );
  const maxVal = useMemo(() => {
    let m = 1;
    for (const d of data) {
      m = Math.max(m, d.you, d.partner);
    }
    return m;
  }, [data]);

  const hasPartner = Boolean(partnerId);

  const colGap = 6;
  const chartInnerW = Math.max(240, windowWidth - 56);
  const daySlotW = (chartInnerW - colGap * (data.length - 1)) / data.length;
  const barPairGap = 3;
  const barWYou = hasPartner
    ? Math.max(7, (daySlotW - barPairGap) / 2)
    : Math.min(32, Math.max(10, daySlotW * 0.72));
  const barWPartner = hasPartner
    ? Math.max(7, (daySlotW - barPairGap) / 2)
    : 0;

  const chartAreaH = BAR_MAX_HEIGHT + 2;

  return (
    <View
      className="rounded-2xl overflow-hidden mb-4 bg-white border border-love-border/80"
      style={cardShadow}
    >
      <View className="overflow-hidden" style={{ minHeight: 132 }}>
        <Svg
          width={windowWidth}
          height={180}
          style={{ position: "absolute", top: 0, left: 0 }}
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FF6B9D" stopOpacity="1" />
              <Stop offset="55%" stopColor="#FF4D82" stopOpacity="1" />
              <Stop offset="100%" stopColor="#E63D72" stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect width={windowWidth} height={180} fill="url(#headerGrad)" />
        </Svg>

        <View className="px-4 pb-4 pt-4 gap-3">
          <View className="flex-row items-center gap-2">
            <Sparkles size={16} color="rgba(255,255,255,0.95)" />
            <Text
              className="text-white/95 text-[13px] leading-snug flex-1"
              style={{ fontFamily: "Nunito_700Bold" }}
              numberOfLines={1}
            >
              Hey, {myName}
            </Text>
          </View>

          <View className="flex-row gap-2.5">
            <View className="flex-1 flex-row items-center gap-2.5 rounded-2xl bg-white/18 px-3 py-2.5 border border-white/25">
              <View className="bg-white rounded-full p-1.5 shadow-sm">
                <Flame size={18} color={FIRE_DEEP} fill={FIRE_ROSE} />
              </View>
              <View className="flex-1 min-w-0">
                <Text
                  className="text-white/90 text-[11px] mb-0.5"
                  style={{ fontFamily: "Nunito_600SemiBold" }}
                  numberOfLines={1}
                >
                  {myName}
                </Text>
                <Text
                  className="text-white text-2xl leading-7"
                  style={{ fontFamily: "Nunito_700Bold" }}
                >
                  {myPoints}
                </Text>
                <View className="flex-row items-center gap-0.5 mt-px">
                  <Flame size={10} color="rgba(255,255,255,0.85)" fill="#E94A7C" />
                  <Text
                    className="text-white/75 text-[10px]"
                    style={{ fontFamily: "Nunito_600SemiBold" }}
                  >
                    points left
                  </Text>
                </View>
              </View>
            </View>

            {hasPartner ? (
              <View className="flex-1 flex-row items-center gap-2.5 rounded-2xl bg-white/18 px-3 py-2.5 border border-white/25">
                <View className="bg-white rounded-full p-1.5 shadow-sm">
                  <Flame size={18} color={FIRE_DEEP} fill={FIRE_ROSE} />
                </View>
                <View className="flex-1 min-w-0">
                  <Text
                    className="text-white/90 text-[11px] mb-0.5"
                    style={{ fontFamily: "Nunito_600SemiBold" }}
                    numberOfLines={1}
                  >
                    {partnerName}
                  </Text>
                  <Text
                    className="text-white text-2xl leading-7"
                    style={{ fontFamily: "Nunito_700Bold" }}
                  >
                    {partnerPoints}
                  </Text>
                  <View className="flex-row items-center gap-0.5 mt-px">
                    <Flame size={10} color="rgba(255,255,255,0.85)" fill="#E94A7C" />
                    <Text
                      className="text-white/75 text-[10px]"
                      style={{ fontFamily: "Nunito_600SemiBold" }}
                    >
                      points left
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="flex-1 justify-center rounded-2xl border border-white/35 bg-white/10 px-3 py-2">
                <Text
                  className="text-white/95 text-[11px] text-center leading-4"
                  style={{ fontFamily: "Nunito_600SemiBold" }}
                >
                  Partner joins to see their points & chart
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View className="bg-love-surface px-3.5 pt-3.5 pb-3.5 border-t border-love-border/60">
        <View className="flex-row items-baseline justify-between mb-1 px-0.5">
          <Text
            className="text-love-dark text-[15px]"
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            Tasks this week
          </Text>
          <Text
            className="text-love-text/55 text-[11px]"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Last 7 days
          </Text>
        </View>
        <Text
          className="text-love-text/65 text-xs mb-3 px-0.5"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          {hasPartner ? "Completions by day — you vs partner" : "Your completions each day"}
        </Text>

        {hasPartner && (
          <View className="flex-row flex-wrap gap-2 mb-3">
            <View className="flex-row items-center gap-1.5 rounded-full bg-white px-2.5 py-1 border border-love-border">
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: YOU_COLOR,
                }}
              />
              <Text
                className="text-love-text/85 text-[11px] max-w-[120px]"
                style={{ fontFamily: "Nunito_600SemiBold" }}
                numberOfLines={1}
              >
                {myName}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5 rounded-full bg-white px-2.5 py-1 border border-love-border">
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: PARTNER_COLOR,
                }}
              />
              <Text
                className="text-love-text/85 text-[11px] max-w-[120px]"
                style={{ fontFamily: "Nunito_600SemiBold" }}
                numberOfLines={1}
              >
                {partnerName}
              </Text>
            </View>
          </View>
        )}

        <View style={{ width: chartInnerW, alignSelf: "center" }}>
          <View
            style={{
              height: chartAreaH,
              position: "relative",
              borderBottomWidth: 1,
              borderBottomColor: "rgba(74, 32, 48, 0.12)",
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 6,
                bottom: 1,
                justifyContent: "space-between",
              }}
            >
              {[0, 1, 2].map((i) => (
                <View
                  key={`grid-${i}`}
                  style={{
                    height: 1,
                    backgroundColor: "rgba(74, 32, 48, 0.06)",
                  }}
                />
              ))}
            </View>

            <View
              className="flex-row items-end"
              style={{ height: BAR_MAX_HEIGHT, gap: colGap }}
            >
              {data.map((d, i) => {
                const youH = Math.max(
                  Math.round((d.you / maxVal) * BAR_MAX_HEIGHT),
                  d.you > 0 ? 6 : 3
                );
                const partnerH = Math.max(
                  Math.round((d.partner / maxVal) * BAR_MAX_HEIGHT),
                  d.partner > 0 ? 6 : 3
                );
                return (
                  <View
                    key={`${d.label}-${i}`}
                    style={{
                      width: daySlotW,
                      flexDirection: "row",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      gap: barPairGap,
                    }}
                  >
                    <View
                      style={{
                        alignItems: "center",
                        justifyContent: "flex-end",
                        height: BAR_MAX_HEIGHT,
                      }}
                    >
                      <View
                        style={{
                          width: barWYou,
                          height: youH,
                          borderTopLeftRadius: 6,
                          borderTopRightRadius: 6,
                          borderBottomLeftRadius: 2,
                          borderBottomRightRadius: 2,
                          backgroundColor:
                            d.you === 0 ? TRACK_ZERO : YOU_COLOR,
                        }}
                      />
                    </View>
                    {hasPartner ? (
                      <View
                        style={{
                          alignItems: "center",
                          justifyContent: "flex-end",
                          height: BAR_MAX_HEIGHT,
                        }}
                      >
                        <View
                          style={{
                            width: barWPartner,
                            height: partnerH,
                            borderTopLeftRadius: 6,
                            borderTopRightRadius: 6,
                            borderBottomLeftRadius: 2,
                            borderBottomRightRadius: 2,
                            backgroundColor:
                              d.partner === 0 ? TRACK_ZERO : PARTNER_COLOR,
                          }}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          <View
            className="flex-row"
            style={{ marginTop: 8, gap: colGap, width: chartInnerW }}
          >
            {data.map((d, i) => {
              const isToday = i === data.length - 1;
              return (
                <View
                  key={`lab-${d.label}-${i}`}
                  style={{ width: daySlotW, alignItems: "center" }}
                >
                  <Text
                    className={`text-[10px] ${isToday ? "text-love-primary" : "text-love-text/55"}`}
                    style={{
                      fontFamily: isToday ? "Nunito_700Bold" : "Nunito_600SemiBold",
                    }}
                    numberOfLines={1}
                  >
                    {isToday ? "Today" : d.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
