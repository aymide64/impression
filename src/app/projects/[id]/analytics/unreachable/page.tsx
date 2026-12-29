import { ProjectAnalyticsPageView } from "@/components/pages/project-analytics-page-view";

export default function UnreachableAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <ProjectAnalyticsPageView params={params} initialState="unreachable" />
  );
}
