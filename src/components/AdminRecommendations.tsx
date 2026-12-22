"use client";
import RecommendationCard from "@/components/RecommendationCard";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import toast from "react-hot-toast";

interface AdminRecommendation {
  id: number;
  image_url: string | null;
  recommender_name: string | null;
  recommender_title: string | null;
  recommendation: string | null;
  isApproved: boolean;
}

// Admin-only view for approving, declining, or deleting recommendations.
// The approval/decline emails are sent by the server routes, not from here.
export default function AdminRecommendations({
  recommendations,
}: {
  recommendations: AdminRecommendation[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const runAction = async (
    url: string,
    method: "PATCH" | "DELETE" | "POST",
    labels: { loading: string; success: string; error: string },
  ) => {
    const toastId = toast.loading(labels.loading);
    const res = await fetch(url, { method });
    if (res.ok) {
      toast.success(labels.success, { id: toastId });
      startTransition(() => router.refresh());
    } else {
      toast.error(labels.error, { id: toastId });
    }
  };

  const missingPhoto = recommendations.filter((r) => !r.image_url).length;

  const requestAllPhotos = async () => {
    if (
      !window.confirm(
        `Email everyone without a photo (${missingPhoto} recommendation${missingPhoto === 1 ? "" : "s"}) asking them to add one?`,
      )
    ) {
      return;
    }
    const toastId = toast.loading("Sending photo requests...");
    const res = await fetch("/api/recommendations/request-photos", {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      toast.success(`Sent ${data.sent} photo request email(s) 📸`, {
        id: toastId,
      });
    } else {
      toast.error("Couldn't send photo requests", { id: toastId });
    }
  };

  return (
    <>
      {missingPhoto > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl bg-amber-300/10 p-4">
          <p className="text-amber-200">
            {missingPhoto} recommendation
            {missingPhoto === 1 ? " has" : "s have"} no photo.
          </p>
          <button
            onClick={requestAllPhotos}
            className="rounded bg-amber-400 px-4 py-2 text-sm font-medium text-black transition hover:bg-amber-500"
          >
            📸 Email them all asking for a photo
          </button>
        </div>
      )}
      <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            image_url={recommendation.image_url ?? ""}
            recommendation_id={recommendation.id}
            recommender_name={recommendation.recommender_name ?? ""}
            recommender_title={recommendation.recommender_title ?? ""}
            recommendation={recommendation.recommendation ?? ""}
            isApproved={recommendation.isApproved}
            isPending={isPending}
            onApprove={() =>
              runAction(
                `/api/recommendations/${recommendation.id}/approve`,
                "PATCH",
                {
                  loading: "Approving recommendation...",
                  success: "Recommendation approved",
                  error: "Recommendation approval failed",
                },
              )
            }
            onDecline={() =>
              runAction(
                `/api/recommendations/${recommendation.id}/decline`,
                "PATCH",
                {
                  loading: "Declining recommendation...",
                  success: "Recommendation declined",
                  error: "Recommendation decline failed",
                },
              )
            }
            onRequestPhoto={() =>
              runAction(
                `/api/recommendations/${recommendation.id}/request-photo`,
                "POST",
                {
                  loading: "Sending photo request...",
                  success: "Photo request sent 📸",
                  error: "Couldn't send photo request",
                },
              )
            }
            onDelete={() =>
              runAction(
                `/api/recommendations/${recommendation.id}/delete`,
                "DELETE",
                {
                  loading: "Deleting recommendation...",
                  success: "Recommendation deleted",
                  error: "Recommendation delete failed",
                },
              )
            }
          />
        ))}
      </div>
    </>
  );
}
