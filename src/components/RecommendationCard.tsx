"use client";
import { useState, useTransition } from "react";
import Image from "next/image";
import { Check, X, Trash2, Pencil, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ImageUpload from "./ImageUpload";

// Card used in both public feed and admin panel with optional moderation actions.
// Note: the recommender's email is never passed to this client component, so it
// can't be scraped from the page. Ownership is decided on the server (isOwner).
interface RecommendationCardProps {
  image_url: string;
  recommendation_id: number;
  recommender_name: string;
  recommendation: string;
  recommender_title: string;
  isOwner?: boolean;
  isApproved?: boolean;
  // Shown to the recommender on their own card while it awaits approval
  awaitingApproval?: boolean;
  isPending?: boolean;
  onApprove?: () => void;
  onDecline?: () => void;
  onDelete?: () => void;
  onRequestPhoto?: () => void;
  // e.g. "Dec 22": when the admin last emailed them asking for a photo
  photoRequestedAt?: string;
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

export default function RecommendationCard({
  image_url,
  recommendation_id,
  recommender_name,
  recommendation,
  recommender_title,
  isOwner,
  isApproved,
  awaitingApproval,
  isPending,
  onApprove,
  onDecline,
  onDelete,
  onRequestPhoto,
  photoRequestedAt,
}: RecommendationCardProps) {
  const isAdminMode = onApprove || onDecline || onDelete;
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState(recommendation);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isEditingPending, startTransitionEdit] = useTransition();
  const router = useRouter();

  return (
    <div
      className={cn(
        "mb-4 break-inside-avoid rounded-xl p-4 shadow-md transition-all duration-200 ease-in-out",
        isAdminMode
          ? isApproved
            ? "bg-emerald-500/30"
            : "bg-red-500/30"
          : "bg-neutral-500/30",
        awaitingApproval && "border border-dashed border-amber-300/60",
      )}
    >
      {awaitingApproval && (
        <p className="mb-2 text-sm text-amber-300">
          Only you can see this: it&apos;s waiting for PY&apos;s approval
          {!image_url && ". Add your photo with the ✏️ below!"}
        </p>
      )}
      <div className="mb-4 flex items-center justify-between">
        <div className="relative h-[75px] w-[75px]">
          {image_url ? (
            <Image
              src={image_url}
              alt={`${recommender_name}'s photo`}
              fill
              sizes="75px"
              style={{ objectFit: "cover" }}
              className="rounded-full shadow-2xl shadow-sky-300/20"
            />
          ) : (
            // Fallback avatar for older recommendations submitted without a photo
            <div className="flex h-full w-full items-center justify-center rounded-full bg-sky-800 text-2xl font-semibold text-white shadow-2xl shadow-sky-300/20">
              {initials(recommender_name)}
            </div>
          )}
        </div>
        <div>
          <p>{recommender_name}</p>
          <p className="text-sm text-neutral-400">{recommender_title}</p>
        </div>
      </div>
      {isAdminMode && !image_url && (
        <p className="mb-2 text-sm text-amber-300">
          No photo uploaded
          {photoRequestedAt
            ? ` · 📧 photo request sent ${photoRequestedAt}`
            : " · not emailed yet"}
        </p>
      )}
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            startTransitionEdit(async () => {
              const res = await fetch(
                `/api/recommendations/${recommendation_id}/edit`,
                {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    recommendation: editedText,
                    image_url: newImageUrl || undefined,
                  }),
                },
              );

              if (res.ok) {
                toast.success("Recommendation updated and sent for approval!");
                setEditing(false);
                router.refresh();
              } else {
                const data = await res.json().catch(() => ({}));
                toast.error(data.error ?? "Update failed");
              }
            });
          }}
          className="mb-2"
        >
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="w-full rounded bg-neutral-700 p-2 text-white"
            rows={4}
          />
          <p className="mt-2 text-sm text-gray-400">
            {image_url ? "Replace your photo (optional)" : "Add your photo"}
          </p>
          <ImageUpload
            onUpload={setNewImageUrl}
            onUploadStart={() => setIsUploading(true)}
            onUploadComplete={() => setIsUploading(false)}
          />
          <div className="flex items-center justify-end space-x-2">
            <button
              type="submit"
              className="mt-2 rounded bg-sky-600 px-4 py-1 text-sm text-white hover:bg-sky-700"
              disabled={isEditingPending || isUploading}
            >
              {isUploading ? "Uploading..." : "Save"}
            </button>
            <button
              type="button"
              className="mt-2 rounded bg-red-600 px-4 py-1 text-sm text-white hover:bg-red-700"
              onClick={() => setEditing(false)}
              disabled={isEditingPending}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p>{recommendation}</p>
      )}
      {isAdminMode ? (
        <div className="flex items-center justify-end gap-2">
          {onRequestPhoto && !image_url && (
            <button
              onClick={onRequestPhoto}
              disabled={isPending}
              title={
                photoRequestedAt
                  ? `Already emailed ${photoRequestedAt}. Click to send again`
                  : "Email them asking for a photo"
              }
              className="rounded p-2 text-amber-300 transition-all hover:bg-amber-300/20 hover:shadow-lg"
            >
              <Camera />
            </button>
          )}
          {onApprove && (
            <button
              onClick={onApprove}
              disabled={isPending}
              title="Approve"
              className="rounded p-2 text-green-500 transition-all hover:bg-green-500/20 hover:shadow-lg"
            >
              <Check />
            </button>
          )}
          {onDecline && (
            <button
              onClick={onDecline}
              disabled={isPending}
              title="Decline"
              className="rounded p-2 text-red-500 transition-all hover:bg-red-500/20 hover:shadow-lg"
            >
              <X />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              disabled={isPending}
              title="Delete"
              className="rounded p-2 text-red-500 transition-all hover:bg-red-500/20 hover:shadow-lg"
            >
              <Trash2 />
            </button>
          )}
        </div>
      ) : isOwner && !editing ? (
        <button
          onClick={() => setEditing(true)}
          title="Edit Recommendation"
          className="rounded p-2 text-sky-400 transition-all hover:bg-sky-500/20 hover:shadow-md"
        >
          <Pencil />
        </button>
      ) : null}
    </div>
  );
}
