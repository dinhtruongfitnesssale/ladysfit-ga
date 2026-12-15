"use client";

import { useState } from "react";
import Image from "next/image";
import type { SharePlan, SlimMeal } from "@/lib/share";
import { getCookingTip } from "@/lib/cooking-tips";

// Trang công khai khách xem thực đơn — dùng cùng ngôn ngữ thiết kế với app chính
// (DietForm): nền trắng, header có logo, thẻ trắng bo 2xl viền mảnh, ô số liệu
// hồng phấn, DER nổi bật nền coral.

const GOAL_LABEL: Record<string, string> = {
  lose: "Giảm cân", maintain: "Tăng cơ, giảm mỡ",
};

const CARD = "bg-white rounded-2xl shadow-sm";
const CARD_BORDER = { border: "1px solid rgba(0,0,0,0.1)" } as const;
const PINK = "rgba(253,226,220,0.55)";

function sumMeals(meals: SlimMeal[]) {
  return meals.reduce(
    (a, m) => ({ cal: a.cal + m.calories, p: a.p + m.protein, f: a.f + m.fat, c: a.c + m.carbs }),
    { cal: 0, p: 0, f: 0, c: 0 }
  );
}

function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3 gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "rgba(0,0,0,0.35)" }}>
        {children}
      </p>
      {right}
    </div>
  );
}

function MacroBox({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-xl p-3 text-center" style={{ background: PINK }}>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(0,0,0,0.45)" }}>
        {label}
      </p>
      <p className="text-xl font-bold mt-1 leading-none" style={{ color: "#000000" }}>
        {Math.round(value).toLocaleString("vi-VN")}
        <span className="text-xs font-semibold ml-0.5" style={{ color: "rgba(0,0,0,0.5)" }}>{unit}</span>
      </p>
    </div>
  );
}

export default function SharedPlanView({ plan }: { plan: SharePlan }) {
  const [activeDay, setActiveDay] = useState(0);
  const [tab, setTab] = useState<"meal" | "workout">("meal");
  const { client, days } = plan;
  const day = days[Math.min(activeDay, days.length - 1)];
  // Link cũ (tạo trước khi có tính năng lịch tập) không kèm field này
  const workout = plan.workout ?? null;
  const dayMeals = [...day.aiMeals, ...day.manualFoods];

  return (
    <div className="min-h-screen bg-white py-6 md:py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* ── Header (giống header app) ── */}
        <header
          className="flex items-center gap-3 pb-6"
          style={{ borderBottom: "1px solid rgba(0,0,0,0.08)" }}
        >
          <Image
            src="/logo.png"
            alt="Ladysfit"
            width={150}
            height={150}
            priority
            className="h-11 w-11 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight" style={{ color: "#000000" }}>
              {workout ? "Thực đơn & lịch tập" : "Thực đơn"}{" "}
              <span style={{ color: "#B02F30" }}>của {client.name}</span>
            </h1>
            <p className="mt-1 text-sm" style={{ color: "rgba(0,0,0,0.5)" }}>
              Ladysfit Plan · Máy tính dinh dưỡng chuyên sâu
            </p>
          </div>
        </header>

        {/* ── Thông tin & mục tiêu ── */}
        <section className={`${CARD} p-5 sm:p-6`} style={CARD_BORDER}>
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "#000000" }}>{client.name}</h2>
              <p className="text-xs mt-0.5" style={{ color: "rgba(0,0,0,0.45)" }}>
                Nữ · {client.age} tuổi · {client.height} cm · {client.weight} kg
              </p>
            </div>
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full shrink-0"
              style={{ background: "rgba(241,91,92,0.08)", color: "#B02F30" }}
            >
              {GOAL_LABEL[client.weightGoal] ?? client.weightGoal}
            </span>
          </div>

          <div className="rounded-xl p-4 mb-3" style={{ background: "#F15B5C", color: "#FFFFFF" }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.7)" }}>
              Calo mục tiêu mỗi ngày
            </p>
            <p className="text-2xl font-bold mt-1 leading-none">
              {client.der.toLocaleString("vi-VN")} kcal
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <MacroBox label="Protein" value={client.protein} unit="g" />
            <MacroBox label="Fat" value={client.fat} unit="g" />
            <MacroBox label="Carbs" value={client.carbs} unit="g" />
          </div>

          <p className="text-xs mt-4" style={{ color: "rgba(0,0,0,0.4)" }}>
            Ngày tạo: <span className="font-semibold" style={{ color: "rgba(0,0,0,0.6)" }}>{client.date}</span>
          </p>
        </section>

        {/* ── Chuyển giữa Thực đơn và Lịch tập (chỉ khi có gửi kèm lịch tập) ── */}
        {workout && (
          <div
            className={`${CARD} grid grid-cols-2 gap-1 p-1.5`}
            style={CARD_BORDER}
            role="tablist"
          >
            {([
              { key: "meal" as const, label: "🍽️ Thực đơn" },
              { key: "workout" as const, label: "🏋️ Lịch tập" },
            ]).map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.key)}
                  className="py-2.5 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
                  style={{
                    background: active ? "#F15B5C" : "transparent",
                    color: active ? "#FFFFFF" : "rgba(0,0,0,0.55)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}

        {tab === "meal" && (
          <section className={`${CARD} p-4 sm:p-5 space-y-4`} style={CARD_BORDER}>
            <SectionTitle
              right={
                <span className="text-xs font-semibold" style={{ color: "#B02F30" }}>
                  {day.label}
                </span>
              }
            >
              Thực đơn theo ngày
            </SectionTitle>

            {/* ── Chọn ngày ── */}
            {days.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {days.map((d, i) => {
                  const active = i === activeDay;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveDay(i)}
                      className="py-2.5 rounded-xl text-sm font-bold transition-all active:scale-[0.97]"
                      style={{
                        border: active ? "1px solid #F15B5C" : "1px solid rgba(0,0,0,0.15)",
                        background: active ? "#F15B5C" : "#FFFFFF",
                        color: active ? "#FFFFFF" : "#000000",
                      }}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            )}

            {dayMeals.length === 0 && (
              <p className="text-sm py-6 text-center" style={{ color: "rgba(0,0,0,0.5)" }}>
                Ngày này chưa có thực đơn.
              </p>
            )}

            {/* Từng bữa (AI) */}
            {day.aiMeals.map((meal, i) => {
              const tip = getCookingTip(meal.name);
              return (
                <div key={`ai-${i}`} className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(0,0,0,0.1)" }}>
                  <div className="px-4 py-2 flex items-center justify-between gap-3" style={{ background: "rgba(241,91,92,0.05)" }}>
                    <span className="text-sm font-bold" style={{ color: "#B02F30" }}>{meal.mealName ?? `Bữa ${i + 1}`}</span>
                    <span className="text-sm font-bold shrink-0" style={{ color: "#000000" }}>{meal.calories} kcal</span>
                  </div>
                  <div className="px-4 py-3 flex items-start justify-between gap-3">
                    <p className="text-sm flex-1" style={{ color: "#000000", lineHeight: 1.55 }}>{meal.name}</p>
                    <p className="shrink-0 text-right text-xs" style={{ color: "rgba(0,0,0,0.45)", lineHeight: 1.8 }}>
                      P: {Math.round(meal.protein)}g<br />F: {Math.round(meal.fat)}g<br />C: {Math.round(meal.carbs)}g
                    </p>
                  </div>
                  {tip && (
                    <div className="px-4 py-2.5 flex items-start gap-2" style={{ borderTop: "1px dashed rgba(0,0,0,0.12)", background: "rgba(0,0,0,0.015)" }}>
                      <span className="text-xs" style={{ lineHeight: 1.5 }} aria-hidden="true">👨‍🍳</span>
                      <p className="text-xs" style={{ color: "rgba(0,0,0,0.55)", lineHeight: 1.5 }}>
                        <span className="font-bold" style={{ color: "#B02F30" }}>Gợi ý chế biến: </span>{tip}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Món tự nhập */}
            {day.manualFoods.map((food, i) => (
              <div key={`m-${i}`} className="rounded-xl px-4 py-3" style={{ border: "1px solid rgba(0,0,0,0.1)" }}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold flex-1" style={{ color: "#000000", lineHeight: 1.5 }}>{food.name}</p>
                  <span className="text-sm font-bold shrink-0" style={{ color: "#B02F30" }}>{food.calories} kcal</span>
                </div>
                <p className="mt-1 text-xs" style={{ color: "rgba(0,0,0,0.45)" }}>
                  P: {Math.round(food.protein)}g · F: {Math.round(food.fat)}g · C: {Math.round(food.carbs)}g
                </p>
              </div>
            ))}

            {/* Tổng cả ngày */}
            {dayMeals.length > 0 && (() => {
              const t = sumMeals(dayMeals);
              return (
                <div className="pt-1">
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.35)" }}>
                    Tổng cả ngày
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="rounded-xl p-3 text-center" style={{ background: "#F15B5C", color: "#FFFFFF" }}>
                      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.7)" }}>Calo</p>
                      <p className="text-lg font-bold mt-1 leading-none">{Math.round(t.cal).toLocaleString("vi-VN")}</p>
                    </div>
                    <MacroBox label="P" value={t.p} unit="g" />
                    <MacroBox label="F" value={t.f} unit="g" />
                    <MacroBox label="C" value={t.c} unit="g" />
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {/* ── Chương trình tập gửi kèm ── */}
        {tab === "workout" && workout && (
          <div className="space-y-4">
            <section className={`${CARD} p-5 sm:p-6`} style={CARD_BORDER}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#B02F30" }}>
                {workout.brandLine}
              </p>
              <h2 className="text-lg font-bold mt-1.5 leading-snug" style={{ color: "#000000" }}>
                {workout.title}
              </h2>
              <p className="text-sm mt-1" style={{ color: "rgba(0,0,0,0.5)", lineHeight: 1.5 }}>
                {workout.subtitle}
              </p>

              {/* Lưu ý khi tập */}
              <div
                className="rounded-xl px-4 py-3 mt-4 text-sm"
                style={{ background: "rgba(241,91,92,0.04)", border: "1px solid rgba(241,91,92,0.15)", color: "rgba(0,0,0,0.75)", lineHeight: 1.6 }}
              >
                <span className="font-semibold" style={{ color: "#B02F30" }}>Lưu ý: </span>
                {workout.note}
              </div>
            </section>

            {/* Bảng bài tập từng buổi */}
            {workout.sessions.map((s, i) => (
              <section key={i} className={`${CARD} overflow-hidden`} style={CARD_BORDER}>
                <div className="px-4 py-3 flex items-center justify-between gap-2" style={{ background: PINK }}>
                  <span
                    className="text-xs font-extrabold px-3.5 py-1 rounded-full"
                    style={{ background: "#F15B5C", color: "#FFFFFF" }}
                  >
                    💪 {s.label}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: "rgba(0,0,0,0.5)" }}>
                    {s.exercises.length} bài · {s.exercises[0]?.mainSets} set chính
                  </span>
                </div>

                {s.exercises.map((ex, j) => (
                  <div
                    key={ex.code}
                    className="px-4 py-3"
                    style={{ borderTop: j === 0 ? "none" : "1px solid rgba(0,0,0,0.06)" }}
                  >
                    <p className="text-sm font-semibold" style={{ color: "#000000", lineHeight: 1.45 }}>
                      <span className="font-extrabold" style={{ color: "#B02F30" }}>{ex.code}. </span>
                      {ex.name}
                    </p>
                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {[
                        { k: "Khởi động", v: ex.warmupSets, hl: false },
                        { k: "Set chính", v: ex.mainSets, hl: false },
                        { k: "Reps", v: ex.reps, hl: true },
                        { k: "Nghỉ", v: ex.rest, hl: false },
                      ].map((it) => (
                        <div key={it.k} className="rounded-lg px-1.5 py-1.5 text-center" style={{ background: "rgba(0,0,0,0.03)" }}>
                          <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: "rgba(0,0,0,0.4)" }}>{it.k}</p>
                          <p className="text-xs font-bold mt-0.5" style={{ color: it.hl ? "#B02F30" : "#000000" }}>{it.v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ))}

            {/* Hướng dẫn khởi động */}
            <section className={`${CARD} p-5`} style={CARD_BORDER}>
              <SectionTitle>{workout.warmupGuide.title}</SectionTitle>
              {workout.warmupGuide.paragraphs.map((p, i) => (
                <p key={i} className="text-sm mb-2 last:mb-0" style={{ color: "rgba(0,0,0,0.7)", lineHeight: 1.6 }}>
                  {p}
                </p>
              ))}
            </section>

            {/* Thuật ngữ cần nắm */}
            <section className={`${CARD} p-5`} style={CARD_BORDER}>
              <SectionTitle>Thuật ngữ cần nắm</SectionTitle>
              <ul className="space-y-2">
                {workout.glossary.map((g, i) => (
                  <li key={i} className="text-sm" style={{ color: "rgba(0,0,0,0.7)", lineHeight: 1.55 }}>
                    <span className="font-bold" style={{ color: "#B02F30" }}>{g.term}: </span>
                    {g.meaning}
                  </li>
                ))}
              </ul>
            </section>

            {workout.contact && (
              <p className="text-center text-sm" style={{ color: "rgba(0,0,0,0.5)" }}>
                Cần hỗ trợ trong quá trình tập? Liên hệ huấn luyện viên:{" "}
                <a href={`tel:${workout.contact}`} className="font-bold" style={{ color: "#B02F30" }}>
                  {workout.contact}
                </a>
              </p>
            )}
          </div>
        )}

        {/* ── Footer ── */}
        <footer
          className="pt-5 pb-4 flex items-center justify-center gap-2"
          style={{ borderTop: "1px solid rgba(0,0,0,0.08)" }}
        >
          <Image src="/logo.png" alt="" width={40} height={40} className="h-5 w-5 object-contain" />
          <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>
            Được tạo bởi <span className="font-semibold" style={{ color: "rgba(0,0,0,0.6)" }}>Ladysfit Plan</span>
          </p>
        </footer>
      </div>
    </div>
  );
}
