/**
 * Hotels that show UI still under evaluation (see
 * supabase/migrations/202610130002_ui_preview_hotel.sql). Other hotels —
 * including the sales demo hotel — keep the current UI.
 *
 * To ship a previewed change, make it the default and drop the branch on
 * isUiPreviewHotel().
 */
const UI_PREVIEW_HOTEL_IDS = new Set(["ui-preview"]);

export function isUiPreviewHotel(hotelId: string) {
  return UI_PREVIEW_HOTEL_IDS.has(hotelId);
}

/** Hotels that show coupons (ribbon and coupon button) without the rest of
 * the preview UI, and the only restaurants whose coupons they show. */
const COUPON_RESTAURANTS_BY_HOTEL: Record<string, Set<string>> = {
  // Sapporo Hotel: 奥芝商店 奥’clock only.
  "hotel-d76a4d81": new Set(["79a5d839-2736-44fc-b804-aaf16f2b0d0c"]),
};

export function showsCoupons(hotelId: string) {
  return isUiPreviewHotel(hotelId) || hotelId in COUPON_RESTAURANTS_BY_HOTEL;
}

/** Whether a restaurant's coupon is shown at this hotel. The UI preview hotel
 * shows every coupon. */
export function showsCouponFor(hotelId: string, restaurantId: string) {
  if (isUiPreviewHotel(hotelId)) return true;
  return COUPON_RESTAURANTS_BY_HOTEL[hotelId]?.has(restaurantId) ?? false;
}
