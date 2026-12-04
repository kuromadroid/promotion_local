"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { CouponButton } from "@/components/detail/CouponButton";
import { trackEvent } from "@/lib/analytics";
import { RestaurantView } from "@/lib/types";
import { resolveReservationUrl } from "@/lib/reservationUrl";
import { walkMinutes, walkSubtitle, isStationDistance } from "@/lib/distanceDisplay";
import { openingHoursLines, formatClosedDays, formatHoursAsOf } from "@/lib/hoursDisplay";
import styles from "./restaurant-detail-v3.module.css";
import { splitRecommendedDishes } from "@/lib/recommendedDish";

export function RestaurantDetailV3({
  hotelId,
  restaurant,
}: {
  hotelId: string;
  restaurant: RestaurantView;
}) {
  const { t, locale } = useLocale();
  const [activePhoto, setActivePhoto] = useState(0);

  const photos = restaurant.photos;
  const cuisineTags = restaurant.tags.filter((tag) => tag.type === "cuisine");
  const paymentTags = restaurant.tags.filter((tag) => tag.type === "payment");
  const reservationUrl = resolveReservationUrl(restaurant, locale);
  const hoursLines = openingHoursLines(restaurant.openingHours, locale);
  // The summary line under the name only has room for plain hours
  // ("午後5:00〜午後11:00 / …"); day-by-day schedules live in the info section.
  const summaryHours = hoursLines.some((line) => line.label)
    ? undefined
    : hoursLines.map((line) => line.hours).join(" / ") || undefined;
  const closedDays = formatClosedDays(restaurant.closedDays, locale);
  // Shown once, under whichever of hours / closed days comes last.
  const hoursAsOf = <div className={styles.hoursAsOf}>{t("hoursAsOf", { date: formatHoursAsOf(locale) })}</div>;

  const handleMap = () => {
    trackEvent({ eventName: "map_click", hotelId, restaurantId: restaurant.id });
    if (restaurant.googleMapsUrl) window.open(restaurant.googleMapsUrl, "_blank", "noopener,noreferrer");
  };

  const handleReserve = () => {
    trackEvent({ eventName: "reservation_click", hotelId, restaurantId: restaurant.id });
    if (reservationUrl) window.open(reservationUrl, "_blank", "noopener,noreferrer");
  };

  const handleInstagram = () => {
    trackEvent({ eventName: "instagram_click", hotelId, restaurantId: restaurant.id });
    if (restaurant.instagramUrl) window.open(restaurant.instagramUrl, "_blank", "noopener,noreferrer");
  };

  const handlePhone = () => {
    trackEvent({ eventName: "phone_click", hotelId, restaurantId: restaurant.id });
  };

  const handleOfficialSite = () => {
    trackEvent({ eventName: "official_site_click", hotelId, restaurantId: restaurant.id });
    if (restaurant.officialUrl) window.open(restaurant.officialUrl, "_blank", "noopener,noreferrer");
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: restaurant.name, url });
      } catch {
        // user cancelled the share sheet — nothing to do
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // clipboard unavailable — silently ignore
    }
  };

  const showBottomCta = Boolean(restaurant.googleMapsUrl || reservationUrl);
  const bottomCtaSingle = Boolean(restaurant.googleMapsUrl) !== Boolean(reservationUrl);
  const showSecondary = Boolean(restaurant.instagramUrl || restaurant.phone);
  const secondarySingle = Boolean(restaurant.instagramUrl) !== Boolean(restaurant.phone);
  const showInfo = Boolean(restaurant.openingHours || restaurant.closedDays || paymentTags.length > 0);

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href={`/h/${hotelId}`} className={styles.iconBtn} aria-label={t("back")}>
          ←
        </Link>
        <div className={styles.topTitle}>SAPPORO BITES</div>
        <LanguageSwitcher wrapperClassName="" selectClassName={styles.topLang} />
        <button type="button" className={styles.iconBtn} aria-label={t("share")} onClick={handleShare}>
          ↗
        </button>
      </header>

      {photos.length > 0 && (
        <section className={styles.gallery}>
          <div className={styles.mainPhoto}>
            <Image
              src={photos[activePhoto]}
              alt={restaurant.name}
              fill
              sizes="(max-width: 760px) 100vw, 760px"
              quality={85}
              preload={activePhoto === 0}
            />
          </div>
          {photos.length > 1 && (
            <div className={styles.photoCount}>
              {activePhoto + 1} / {photos.length}
            </div>
          )}
        </section>
      )}

      {photos.length > 1 && (
        <div className={styles.thumbs}>
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              className={`${styles.thumb} ${i === activePhoto ? styles.active : ""}`}
              onClick={() => setActivePhoto(i)}
            >
              <Image src={photo} alt="" fill sizes="70px" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <div className={styles.content}>
        <section className={styles.summary}>
          {cuisineTags.length > 0 && (
            <div className={styles.genre}>{cuisineTags.map((tag) => tag.name).join("・")}</div>
          )}
          <h1>{restaurant.name}</h1>

          <div className={styles.metaRow}>
            <span>
              ¥{restaurant.priceMin.toLocaleString()}〜{restaurant.priceMax.toLocaleString()}
            </span>
            {summaryHours && <span>{summaryHours}</span>}
          </div>

          {restaurant.tags.length > 0 && (
            <div className={styles.tags}>
              {restaurant.tags.map((tag) => (
                <span className={styles.tag} key={tag.id}>
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          {restaurant.coupon && (
            <CouponButton
              hotelId={hotelId}
              restaurantId={restaurant.id}
              restaurantName={restaurant.name}
              coupon={restaurant.coupon}
            />
          )}

          <div className={styles.distanceCard}>
            <div className={styles.distanceTop}>
              <div>
                <div className={styles.distanceMain}>
                  {t("walkMinutesShort", { minutes: walkMinutes(restaurant) })}
                </div>
                <div className={styles.distanceSub}>{walkSubtitle(restaurant, t)}</div>
              </div>
              {restaurant.googleMapsUrl && (
                <button type="button" className={styles.route} onClick={handleMap}>
                  {t("viewOnMap")}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("aboutSectionTitle")}</h2>
          <p className={styles.description}>{restaurant.description}</p>
        </section>

        {restaurant.recommendedDish && (
          <section className={styles.section}>
            <h2>{t("recommendSectionTitle")}</h2>
            <div className={styles.recommendBox}>
              <div className={styles.recommendMark}>PICK</div>
              <div>
                <div className={styles.recommendLabel}>{t("recommendedDish")}</div>
                <ul className={styles.recommendList}>
                  {splitRecommendedDishes(restaurant.recommendedDish).map((dish, i) => (
                    <li key={i} className={styles.recommendName}>
                      {dish}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {showInfo && (
          <section className={styles.section}>
            <h2>{t("infoSectionTitle")}</h2>
            <div className={styles.infoList}>
              {hoursLines.length > 0 && (
                <div className={styles.infoRow}>
                  <div className={styles.infoLabel}>{t("openingHours")}</div>
                  <div className={`${styles.infoValue} ${styles.hoursList}`}>
                    {hoursLines.map((line, i) => (
                      <div key={i}>
                        {line.label && <div className={styles.hoursDays}>{line.label}</div>}
                        <div>{line.hours}</div>
                        {line.note && <div className={styles.hoursNote}>{line.note}</div>}
                      </div>
                    ))}
                    {!closedDays && hoursAsOf}
                  </div>
                </div>
              )}
              {closedDays && (
                <div className={styles.infoRow}>
                  <div className={styles.infoLabel}>{t("closedDays")}</div>
                  <div className={styles.infoValue}>
                    {closedDays}
                    {hoursAsOf}
                  </div>
                </div>
              )}
              <div className={styles.infoRow}>
                <div className={styles.infoLabel}>{t("priceRange")}</div>
                <div className={styles.infoValue}>
                  ¥{restaurant.priceMin.toLocaleString()}〜{restaurant.priceMax.toLocaleString()}
                </div>
              </div>
              {paymentTags.length > 0 && (
                <div className={styles.infoRow}>
                  <div className={styles.infoLabel}>{t("paymentMethod")}</div>
                  <div className={styles.infoValue}>{paymentTags.map((tag) => tag.name).join(" / ")}</div>
                </div>
              )}
            </div>
          </section>
        )}

        {restaurant.officialUrl && (
          <section className={styles.section}>
            <button type="button" className={styles.officialButton} onClick={handleOfficialSite}>
              {t("viewOfficialSite")}
            </button>
          </section>
        )}

        {restaurant.googleMapsUrl && (
          <section className={styles.section}>
            <h2>{isStationDistance(restaurant) ? t("stationSectionTitle") : t("hotelSectionTitle")}</h2>
            <div className={styles.distanceCard}>
              <div className={styles.distanceTop}>
                <div>
                  <div className={styles.distanceMain}>
                    {t("walkMinutesShort", { minutes: walkMinutes(restaurant) })}
                  </div>
                  <div className={styles.distanceSub}>{walkSubtitle(restaurant, t)}</div>
                </div>
                <button type="button" className={styles.route} onClick={handleMap}>
                  {t("viewOnMap")}
                </button>
              </div>
            </div>
          </section>
        )}

        {showSecondary && (
          <section className={styles.section}>
            <div className={`${styles.secondaryActions} ${secondarySingle ? styles.single : ""}`}>
              {restaurant.instagramUrl && (
                <button type="button" className={styles.secondaryBtn} onClick={handleInstagram}>
                  {t("viewInstagram")}
                </button>
              )}
              {restaurant.phone && (
                <a href={`tel:${restaurant.phone}`} className={styles.secondaryBtn} onClick={handlePhone}>
                  {t("callRestaurant")}
                </a>
              )}
            </div>
          </section>
        )}
      </div>

      {showBottomCta && (
        <div className={styles.bottomCta}>
          <div className={`${styles.bottomInner} ${bottomCtaSingle ? styles.single : ""}`}>
            {restaurant.googleMapsUrl && (
              <button type="button" className={`${styles.cta} ${styles.secondary}`} onClick={handleMap}>
                {t("viewOnMap")}
              </button>
            )}
            {reservationUrl && (
              <button type="button" className={`${styles.cta} ${styles.primary}`} onClick={handleReserve}>
                {t("makeReservation")}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
