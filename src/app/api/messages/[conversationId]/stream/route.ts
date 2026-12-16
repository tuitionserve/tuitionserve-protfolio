import { NextRequest } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getCurrentSession } from "@/server/auth/session";
import { loadConversationForParticipant } from "@/server/actions/messaging";
import { messagesCollection } from "@/server/domain/collections";
import { toMessageView } from "@/server/domain/messaging-views";
import { createManagedSseResponse } from "@/server/domain/sse";
import { parseSafeTimestampMillis } from "@/server/domain/timestamp";

export const dynamic = "force-dynamic";

/**
 * Server-Sent Events stream of new messages in one conversation, for
 * MessageThread — replaces the old 8-second poll. Attaches a Firestore
 * Admin SDK `.onSnapshot()` listener server-side (see the module doc in
 * server/actions/messaging.ts for why this, not the client Firestore
 * SDK) and forwards each newly-added message as it's written.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;

  const session = await getCurrentSession();
  if (
    !session ||
    session.mustChangePassword ||
    (session.role === "TUTOR" && session.tutor?.verificationStatus === "SUSPENDED")
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await loadConversationForParticipant(conversationId);
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const sinceParam = request.nextUrl.searchParams.get("since");
  let sinceMillis = 0;
  if (sinceParam !== null && sinceParam !== "") {
    const parsedSince = parseSafeTimestampMillis(sinceParam);
    if (parsedSince === null || parsedSince < 0) {
      return Response.json({ error: "INVALID_SINCE" }, { status: 400 });
    }
    sinceMillis = parsedSince;
  }
  const query = messagesCollection()
    .where("conversationId", "==", conversationId)
    .where("sentAt", ">", Timestamp.fromMillis(sinceMillis))
    .orderBy("sentAt", "asc");

  return createManagedSseResponse(request.signal, ({ send, isClosed }) =>
    query.onSnapshot(
      (snapshot) => {
        if (isClosed()) return;
        for (const change of snapshot.docChanges()) {
          if (change.type !== "added") continue;
          const view = toMessageView(change.doc.data());
          send(`data: ${JSON.stringify(view)}\n\n`);
        }
      },
      () => {
        send("event: error\ndata: {}\n\n");
      },
    ),
  );
}
