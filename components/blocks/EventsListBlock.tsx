import type { EventsListBlockData } from "@/lib/wordpress";
import { getEvents } from "@/lib/wordpress";
import { EventsList } from "./EventsList";

type EventsListBlockProps = {
  block: EventsListBlockData;
};

const EVENTS_PAGE_SIZE = 10;

export async function EventsListBlock({ block: _block }: EventsListBlockProps) {
  void _block;

  const initialEvents = await getEvents({
    first: EVENTS_PAGE_SIZE,
    order: "DESC",
    page: 1,
  });

  return (
    <EventsList initialEvents={initialEvents} pageSize={EVENTS_PAGE_SIZE} />
  );
}
