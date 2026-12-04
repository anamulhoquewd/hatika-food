import { OrderTracker } from "@/components/order-tracker"

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ trackingId?: string | string[] }>
}) {
  const params = await searchParams
  const trackingId = Array.isArray(params.trackingId)
    ? params.trackingId[0]
    : params.trackingId

  return <OrderTracker key={trackingId} initialTrackingId={trackingId} />
}
