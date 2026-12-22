import { getRecommendationsForViewer } from "@/lib/dbCalls";
import { getSessionEmail } from "@/lib/auth";
import RecommendationCard from "./RecommendationCard";
import AddRecommendationButton from "./AddRecommendationButton";
import AdminPanelButton from "./AdminPanelButton";

// Public recommendations feed with shortcut for admins to moderate
export default async function RecommendationsSection() {
  const sessionEmail = await getSessionEmail();
  const recommendations = await getRecommendationsForViewer(sessionEmail);
  return (
    <div className="my-10 px-2 md:mx-2">
      <div
        id="recommendations"
        className="my-10 flex w-full items-center justify-between border-b-2 border-b-sky-300 pb-2"
      >
        <h2 className="text-xl font-semibold drop-shadow-2xl md:text-3xl md:font-normal">
          Recommendations
        </h2>
        <div className="flex gap-4">
          <AdminPanelButton />
          <AddRecommendationButton />
        </div>
      </div>
      <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation_id={recommendation.id}
            image_url={recommendation.image_url ?? ""}
            recommender_name={recommendation.recommender_name ?? ""}
            recommender_title={recommendation.recommender_title ?? ""}
            recommendation={recommendation.recommendation ?? ""}
            // Ownership is computed here on the server; the email itself never
            // reaches the browser.
            isOwner={
              !!sessionEmail &&
              recommendation.recommender_email === sessionEmail
            }
            awaitingApproval={!recommendation.isApproved}
          />
        ))}
      </div>
    </div>
  );
}
