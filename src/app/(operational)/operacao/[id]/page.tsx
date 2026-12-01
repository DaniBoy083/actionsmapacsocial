import { OperationalAction } from "@/features/clinical/operational-action";

export const metadata = { title: "Atendimentos da ação" };


export default async function ActionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperationalAction id={id} />;
}
