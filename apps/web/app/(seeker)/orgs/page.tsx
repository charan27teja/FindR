import { db } from "@/lib/db/client";
import { requireUser } from "@/lib/auth";
import OrgListClient from "./OrgListClient";
import { eventWhen } from "./[orgId]/when";

type EventRow = {
  id: string;
  org_id: string;
  name: string;
  event_date: string;
  end_date: string | null;
  starts_at: string;
  ends_at: string;
};

type OrgRow = {
  id: string;
  name: string;
  slug: string;
  type: string;
};

export default async function OrgsPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; q?: string; error?: string }>;
}) {
  // Called for the side effect: it redirects a signed-out visitor to /login.
  await requireUser();
  const { intent = "search", q: term = "", error } = await searchParams;
  const q = term.trim();

  const supabase = await db();
  const orgColumns = "id,name,slug,type";

  // Matching an event name has to pull in its organisation too — you may know
  // the fest by name without knowing which campus runs it.
  const [{ data: orgsByName }, { data: matchedEvents }] = await Promise.all([
    supabase.from("orgs").select(orgColumns).ilike("name", `%${q}%`).order("name").limit(20),
    q
      ? supabase.from("events").select("id,org_id").ilike("name", `%${q}%`).limit(50)
      : Promise.resolve({ data: [] as { id: string; org_id: string }[] }),
  ]);

  // The Supabase client is untyped here, so pin the shape once.
  const found = new Map<string, OrgRow>();
  for (const o of (orgsByName ?? []) as OrgRow[]) found.set(o.id, o);

  // Two queries and a merge rather than one .or() filter: `q` is user input,
  // and PostgREST's or() takes a comma-separated string a query could break
  // out of. .ilike() and .in() send it as a parameter instead.
  const matchedOrgIds = ((matchedEvents ?? []) as { org_id: string }[]).map((e) => e.org_id);
  const extraOrgIds = [...new Set(matchedOrgIds)].filter((id) => !found.has(id));
  if (extraOrgIds.length) {
    const { data: orgsByEvent } = await supabase.from("orgs").select(orgColumns).in("id", extraOrgIds);
    for (const o of (orgsByEvent ?? []) as OrgRow[]) found.set(o.id, o);
  }
  const orgs = [...found.values()].sort((a, b) => a.name.localeCompare(b.name));

  // Every event of every org that surfaced, not just the ones that matched.
  const { data: shownEvents } = orgs.length
    ? await supabase
        .from("events")
        .select("id,org_id,name,event_date,end_date,starts_at,ends_at")
        .in("org_id", orgs.map((o) => o.id))
        .order("event_date")
    : { data: [] as EventRow[] };
  const allEvents = (shownEvents ?? []) as EventRow[];

  const orgList = orgs.map((o) => ({
    id: o.id,
    name: o.name,
    slug: o.slug,
    type: o.type,
    events: allEvents
      .filter((e) => e.org_id === o.id)
      .map((e) => ({ id: e.id, name: e.name, when: eventWhen(e) })),
  }));

  return (
    <OrgListClient
      key={q}
      orgs={orgList}
      intent={intent}
      initialQuery={q}
      error={error}
    />
  );
}
