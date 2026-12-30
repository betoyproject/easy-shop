import { imageUrl, uploadImage } from "./groupImage";
import { Camera } from "lucide-react";
import { useState, useRef } from "react";
import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import { profile, roomsRef, type Room } from "./useChat";

type Props = {
  room: Room;
  me: string;
  friends: string[];
  label: (id: string) => string;
  close: () => void;
};

export default function GroupSettings({
  room,
  me,
  friends,
  label,
  close,
}: Props) {
  const filePicker = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const owner = room.owner === me;
  const manager = owner || room.admins?.includes(me);
  const [name, rename] = useState(room.name);
  const [candidate, choose] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const ref = doc(roomsRef, room.id);
  async function save(action: () => Promise<void>, success: string) {
    if (pending) return;
    setPending(true);
    setNotice("");
    try {
      await action();
      setNotice(success);
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Could not update the group.",
      );
    } finally {
      setPending(false);
    }
  }
  function add() {
    const id = candidate.trim();
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(id))
      return setNotice("Enter a valid SnehaChat ID.");
    if (room.members.includes(id)) return setNotice("Already a member.");
    void save(async () => {
      const person = await getDoc(profile(id));
      if (!person.exists() || person.data().deleted)
        throw Error("No account found for that ID.");
      await updateDoc(ref, { members: arrayUnion(id) });
      choose("");
    }, "Member added.");
  }
  function remove(id: string) {
    const leaving = id === me;
    if (
      !window.confirm(
        leaving
          ? "Leave this group and lose access to its messages?"
          : "Remove " + label(id) + " from this group?",
      )
    )
      return;
    void save(async () => {
      await updateDoc(ref, {
        members: arrayRemove(id),
        admins: arrayRemove(id),
      });
      if (leaving) close();
    }, "Member removed.");
  }
  return (
    <div className="groupControls">
      <div className="groupPhoto">
        <span className="tile">
          {room.imageVersion ? (
            <img src={imageUrl(room)} alt="Group photo" />
          ) : (
            <Camera />
          )}
        </span>
        {manager && (
          <div>
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp"
              ref={filePicker}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setUploading(true);
                void save(async () => {
                  const imageVersion = await uploadImage(room, file);
                  await updateDoc(ref, { imageVersion });
                }, "Group image updated.").finally(() => setUploading(false));
              }}
            />
            <button
              className="primary"
              disabled={pending}
              onClick={() => filePicker.current?.click()}
            >
              {uploading ? "Uploading?" : "Change image"}
            </button>
            <small>JPG, PNG or WebP ? 5 MB max</small>
          </div>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      <p>
        {owner
          ? "You can assign admins and manage all members."
          : manager
            ? "You can rename the group, pin messages, and add or remove regular members."
            : "Only the owner and admins can manage this group."}
      </p>
      {manager && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save(
                () => updateDoc(ref, { name: name.trim() }),
                "Group renamed.",
              );
            }}
          >
            <label htmlFor="groupName">Group name</label>
            <div>
              <input
                id="groupName"
                required
                maxLength={80}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
              <button
                className="primary"
                disabled={pending || !name.trim() || name.trim() === room.name}
              >
                Save
              </button>
            </div>
          </form>
          {room.members.length >= 50 ? (
            <p>Group full (50 members)</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                add();
              }}
            >
              <label htmlFor="newMember">Add a member</label>
              <div>
                <input
                  id="newMember"
                  placeholder="Friend or SnehaChat ID"
                  list="availableFriends"
                  value={candidate}
                  onChange={(e) => choose(e.target.value)}
                  required
                />
                <datalist id="availableFriends">
                  {friends
                    .filter((id) => !room.members.includes(id))
                    .map((id) => (
                      <option key={id} value={id}>
                        {label(id)}
                      </option>
                    ))}
                </datalist>
                <button
                  className="primary"
                  disabled={pending || !candidate.trim()}
                >
                  Add
                </button>
              </div>
              <small>New members can read past messages.</small>
            </form>
          )}
        </>
      )}
      <h4>Members · {room.members.length}</h4>
      {room.members.map((id) => {
        const admin = room.admins?.includes(id);
        const editable =
          manager && id !== room.owner && id !== me && (owner || !admin);
        return (
          <div className="person" key={id}>
            <strong title={id}>
              {label(id)}
              {id === me ? " (you)" : ""}
              <small>
                {id === room.owner ? "Owner" : admin ? "Admin" : "Member"}
              </small>
            </strong>
            {editable && owner && (
              <button
                disabled={pending}
                onClick={() => {
                  if (
                    !admin &&
                    !window.confirm(
                      "Allow " +
                        label(id) +
                        " to manage members, rename the group and pin messages?",
                    )
                  )
                    return;
                  void save(
                    () =>
                      updateDoc(ref, {
                        admins: admin ? arrayRemove(id) : arrayUnion(id),
                      }),
                    "Role updated.",
                  );
                }}
              >
                {admin ? "Demote" : "Make admin"}
              </button>
            )}
            {editable && (
              <button
                className="pink"
                disabled={pending}
                onClick={() => remove(id)}
              >
                Remove
              </button>
            )}
          </div>
        );
      })}
      {!owner && (
        <button className="pink" disabled={pending} onClick={() => remove(me)}>
          Leave group
        </button>
      )}
    </div>
  );
}
