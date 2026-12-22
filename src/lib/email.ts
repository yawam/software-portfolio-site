import { Resend } from "resend";
import prisma from "./prisma";

// Server-only email helper. There is deliberately NO public API route for
// sending email: the old /api/email endpoint let anyone send any message from
// our domain to any address, which is how the site was abused.

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "PY's Software-Portfolio <assistant@pyfolio.dev>";
const SITE_URL = "https://pyfolio.dev";

// Escape anything user-supplied before it goes into an HTML email body.
export function escapeHtml(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendEmail(to: string | string[], subject: string, html: string) {
  try {
    await resend.emails.send({ from: FROM, to, subject, html });
  } catch (error) {
    // Email failures should never break the user-facing action.
    console.error("Email send error:", error);
  }
}

async function adminEmails(): Promise<string[]> {
  const admins = await prisma.admin.findMany({ select: { email: true } });
  return admins.map((a) => a.email);
}

const signOff = `<p>Best regards,</p><h3>Admin's AI Assistant</h3>`;

export async function sendRecommendationSubmittedEmails(
  recommenderEmail: string,
  recommenderName: string,
) {
  const name = escapeHtml(recommenderName);
  await sendEmail(
    recommenderEmail,
    "Your recommendation has been sent.",
    `<h2>Hi ${name},</h2>
     <p>Thank you for your recommendation. It has been sent to the admin (Master PY) for approval.</p>
     <p>We will get back to you as soon as the recommendation is approved.</p>${signOff}`,
  );

  const admins = await adminEmails();
  if (admins.length) {
    await sendEmail(
      admins,
      "📬 New Recommendation Submitted",
      `<h2>Hey Master PY,</h2>
       <p><strong>${name}</strong> just submitted a new recommendation.</p>
       <p>Head to the admin panel to approve or review it when you're ready.</p>
       <p><a href="${SITE_URL}/admin" target="_blank">Go to Admin Panel</a></p>
       <p>🚀 Your AI Assistant is always on duty.</p>`,
    );
  }
}

export async function sendRecommendationEditedEmail(
  recommenderEmail: string,
  recommenderName: string,
  addedPhoto: boolean,
) {
  const name = escapeHtml(recommenderName);
  if (addedPhoto) {
    await sendEmail(
      recommenderEmail,
      "Got your photo! 📸 My site thanks you",
      `<h2>Hey ${name}!</h2>
       <p>PY here. Your photo just landed and honestly, the site is already looking better. 😄</p>
       <p>Your recommendation is back in my queue for a quick look, and it'll be live again as soon as I approve it.
       I'll send you a note when it is.</p>
       <p>Thank you for helping me beautify the place!</p>
       <p>— PY</p>`,
    );
  } else {
    await sendEmail(
      recommenderEmail,
      "Your recommendation has been edited.",
      `<h2>Hi ${name},</h2>
       <p>Your recommendation has been edited successfully and has been sent to the admin (Master PY) for approval.
       You should receive an email once it has been approved.</p>${signOff}`,
    );
  }

  // Edits send a recommendation back to the queue, so let the admins know.
  const admins = await adminEmails();
  if (admins.length) {
    await sendEmail(
      admins,
      addedPhoto
        ? "📸 A recommender added their photo"
        : "✏️ A recommendation was edited",
      `<h2>Hey Master PY,</h2>
       <p><strong>${name}</strong> ${addedPhoto ? "added a photo to" : "edited"} their recommendation. It needs your approval to go live again.</p>
       <p><a href="${SITE_URL}/admin" target="_blank">Go to Admin Panel</a></p>`,
    );
  }
}

// Sent from the admin panel to people whose recommendation has no photo.
export async function sendPhotoRequestEmail(
  recommenderEmail: string,
  recommenderName: string,
  isApproved: boolean,
) {
  const firstName = escapeHtml(
    recommenderName.trim().split(/\s+/)[0] || "there",
  );
  await sendEmail(
    recommenderEmail,
    "Your recommendation is missing one thing: your face 📸",
    `<h2>Hey ${firstName}!</h2>
     <p>PY here (the actual human this time, not my AI assistant 😅).</p>
     <p>First off, thank you again for the recommendation. It genuinely means a lot.</p>
     <p>Small favor though: ${
       isApproved
         ? "your recommendation is live on my site, but"
         : "your recommendation is waiting in my queue, and"
     } there's a lonely little circle where your photo should be. A picture makes your words hit harder and
     makes the whole page look way better, so my site would be forever grateful.</p>
     <p><strong>It takes about 30 seconds:</strong></p>
     <ol>
       <li>Go to <a href="${SITE_URL}/#recommendations" target="_blank">pyfolio.dev/#recommendations</a></li>
       <li>Click <strong>Sign in</strong> and use the same Google account you used before</li>
       <li>Hit the ✏️ on your recommendation, upload your finest portrait, and click Save</li>
     </ol>
     <p>Any decent photo where you look like a professional human works. No photoshoot required. 📷</p>
     <p>Thanks for helping me beautify my site!</p>
     <p>— PY</p>`,
  );
}

export async function sendRecommendationApprovedEmail(
  recommenderEmail: string,
  recommenderName: string,
) {
  await sendEmail(
    recommenderEmail,
    "Your recommendation has been approved.",
    `<h2>Hi ${escapeHtml(recommenderName)},</h2>
     <p>Thank you for your recommendation once again. It has been approved by the admin (Master PY) and he is grateful
     for your contribution to his professional success. You can now view your recommendation on the portfolio website
     <a href="${SITE_URL}/#recommendations" target="_blank">here</a>.</p><p>Cheers!</p><h3>Admin's AI Assistant</h3>`,
  );
}

export async function sendRecommendationDeclinedEmail(
  recommenderEmail: string,
  recommenderName: string,
) {
  await sendEmail(
    recommenderEmail,
    "Your recommendation has been declined.",
    `<h2>Hi ${escapeHtml(recommenderName)},</h2>
     <p>Thank you for your recommendation. Unfortunately, it has been declined by the admin (Master PY).
     There's probably an error in your recommendation. Master PY will reach out to you so we can get things fixed up.</p>${signOff}`,
  );
}
