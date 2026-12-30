import { deleteUser, type User } from "firebase/auth";
import {
  collection,
  doc,
  getDocsFromServer,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { profile, roomsRef, type Room } from "./useChat";

export function successor(room: Room) {
  return room.admins?.[0] || room.members.find((id) => id !== room.owner) || "";
}

export async function eraseAccount(
  user: User,
  reviewed: Room[],
  hasPhoto: boolean,
) {
  const uid = user.uid;
  const snapshot = await getDocsFromServer(
    query(collection(db, "scRooms"), where("members", "array-contains", uid)),
  );
  const markers = collection(profile(uid), "reads");
  const positions = await getDocsFromServer(markers);
  const refs = snapshot.docs.map((d) => doc(roomsRef, d.id));
  const token = await user.getIdTokenResult(true);
  if (Date.now() - Date.parse(token.authTime) > 240000)
    throw Error("Verification expired. Return to settings and verify again.");
  for (const item of snapshot.docs) {
    const room = item.data() as Room;
    if (
      room.kind === "group" &&
      room.owner === uid &&
      !reviewed.some(
        (r) =>
          r.id === item.id &&
          r.owner === uid &&
          successor(r) === successor(room),
      )
    )
      throw Error(
        "Your groups changed. Review the new owners before continuing.",
      );
  }
  if (hasPhoto) {
    const response = await fetch("/api/group-image?profile=self", {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token.token },
    });
    if (!response.ok || !(await response.json()).removed)
      throw Error("Could not remove your photo. Please retry.");
  }
  await runTransaction(db, async (tx) => {
    const live = await Promise.all(refs.map((ref) => tx.get(ref)));
    for (const item of live) {
      if (!item.exists()) continue;
      const room = item.data() as Room;
      if (room.kind === "request") tx.delete(item.ref);
      if (room.kind === "dm" && !room.closed)
        tx.update(item.ref, { closed: true });
      if (room.kind !== "group") continue;
      const members = room.members.filter((id) => id !== uid);
      const owner = room.owner === uid ? successor(room) : room.owner;
      if (
        room.owner === uid &&
        !reviewed.some(
          (r) => r.id === item.id && r.owner === uid && successor(r) === owner,
        )
      )
        throw Error(
          "Your groups changed. Review the new owners before continuing.",
        );
      tx.update(item.ref, {
        members,
        owner,
        admins: (room.admins || []).filter((id) => id !== uid && id !== owner),
      });
    }
    positions.forEach((position) => tx.delete(position.ref));
    tx.set(profile(uid), { name: "Deleted user", deleted: true });
  });
  try {
    await deleteUser(user);
  } catch {
    throw Error(
      "Profile removed. Sign in again and retry deletion to finish removing the login.",
    );
  }
}
