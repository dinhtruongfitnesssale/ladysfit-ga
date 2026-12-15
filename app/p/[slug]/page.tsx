import type { Metadata } from "next";
import Image from "next/image";
import prisma from "@/lib/prisma";
import type { SharePlan } from "@/lib/share";
import SharedPlanView from "../_components/SharedPlanView";

export const dynamic = "force-dynamic";

async function getPlan(slug: string): Promise<SharePlan | null> {
  const row = await prisma.sharedPlan.findUnique({ where: { id: slug } });
  if (!row) return null;
  return row.data as unknown as SharePlan;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const plan = await getPlan(slug);
  if (!plan) {
    return { title: "Thực đơn không tồn tại", description: "Thực đơn dinh dưỡng cá nhân hoá" };
  }
  const withWorkout = !!plan.workout;
  return {
    title: withWorkout
      ? `Thực đơn & lịch tập của ${plan.client.name}`
      : `Thực đơn của ${plan.client.name}`,
    description: withWorkout
      ? "Thực đơn dinh dưỡng cá nhân hoá kèm chương trình tập"
      : "Thực đơn dinh dưỡng cá nhân hoá",
  };
}

export default async function SharedPlanPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const plan = await getPlan(slug);

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-6">
        <div
          className="text-center max-w-sm w-full bg-white rounded-2xl shadow-sm p-7"
          style={{ border: "1px solid rgba(0,0,0,0.1)" }}
        >
          <Image
            src="/logo.png"
            alt="Ladysfit"
            width={150}
            height={150}
            priority
            className="mx-auto mb-5 h-14 w-14 object-contain"
          />
          <h1 className="text-lg font-bold mb-1.5" style={{ color: "#000000" }}>
            Không tìm thấy thực đơn
          </h1>
          <p className="text-sm" style={{ color: "rgba(0,0,0,0.55)" }}>
            Link có thể đã hết hạn hoặc sai. Vui lòng nhờ huấn luyện viên gửi lại đường link mới.
          </p>
        </div>
      </div>
    );
  }

  return <SharedPlanView plan={plan} />;
}
