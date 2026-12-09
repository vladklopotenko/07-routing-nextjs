import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { noteQuery } from "@/lib/queries";
import NoteDetailsClient from "../NoteDetails.client";
export const dynamic = "force-dynamic";
export default async function NoteDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = new QueryClient();
  await client.prefetchQuery(noteQuery(id));
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}
